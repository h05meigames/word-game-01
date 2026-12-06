// LAST-LETTER LEAGUE — the game engine (pure logic, no DOM, no sound).
//
// The twist: you guess each word from its absurd definition, and the last
// letter of the word you just solved is the first letter of the next word.
// Ten words make a game. Three wrong guesses (or a timed-out word) cost a
// life; lose all three and the game is over. Solve all ten and you win.
//
// Scoring: a correct word pays 100 points, plus 2 per second left on the
// clock, plus 25 per word in your current streak. Solve five in a row and
// the next word is a BONUS word that pays double. A hint reveals one letter
// and costs 25 points — and only when the player has 25 to spend. Every
// number lives here so the headless playthrough in shots.js can prove a win
// and a loss without a browser.

import { WORDS, byFirstLetter } from './words.js';
import { mulberry32, pickInt, shuffled } from './random.js';

export const ROUNDS = 10;
export const TIME_PER_WORD = 45;
export const LIVES = 3;
export const HINT_COST = 25;
export const BASE_POINTS = 100;
export const TIME_BONUS_PER_SECOND = 2;
export const STREAK_BONUS = 25;
export const BONUS_STREAK = 5; // solve this many in a row and the next word is a BONUS word
export const BONUS_MULTIPLIER = 2; // a bonus word pays double points

/**
 * Build the chain of words for one game: the first word is random, every
 * next word starts with the previous word's last letter. When no unused word
 * starts with the needed letter (rare: the Q/X/Z corners), any unused word is
 * taken and the link is marked broken so the screen can say so honestly.
 */
export function buildChain(rng) {
  const grouped = byFirstLetter();
  const used = new Set();
  const chain = [];
  const broken = [];
  let previous = null;
  for (let i = 0; i < ROUNDS; i++) {
    let pool;
    if (previous === null) {
      pool = WORDS.filter((w) => !used.has(w.word));
    } else {
      const need = previous.word[previous.word.length - 1];
      pool = (grouped.get(need) || []).filter((w) => !used.has(w.word));
      if (pool.length === 0) {
        pool = WORDS.filter((w) => !used.has(w.word));
        broken.push(i);
      }
    }
    const entry = pool[pickInt(rng, pool.length)];
    used.add(entry.word);
    chain.push(entry);
    previous = entry;
  }
  return { chain, broken };
}

/** A fresh game state. `seed` may be a number (deterministic) or omitted. */
export function createGame(seed) {
  const rng = mulberry32(typeof seed === 'number' ? seed : (Date.now() % 2147483647));
  const { chain, broken } = buildChain(rng);
  const state = {
    screen: 'title', // 'title' | 'play' | 'end'
    roundIndex: 0,
    chain,
    brokenLinks: new Set(broken),
    current: null, // the word entry being guessed
    slots: [], // { bankIndex: number | null, revealed: boolean } per letter
    bank: [], // { ch: string, used: boolean } shuffled answer letters
    lives: LIVES,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    solvedWords: [],
    missedWords: [],
    timeLeft: TIME_PER_WORD,
    status: 'playing', // 'playing' | 'won' | 'lost'
    message: '',
    messageKind: '', // '' | 'good' | 'bad' | 'info'
    lastGain: 0,
    lastAnswer: '',
    chainBrokenNow: false,
    bonusRound: false, // this word pays double (earned by a 5-word streak)
    bonusUsed: false, // at most one bonus word per game
    bonusSolved: 0,
    seed,
  };
  return state;
}

/** Deal the current word's letters into slots + a shuffled bank. */
function dealWord(state, rng) {
  const answer = state.current.word;
  state.slots = answer.split('').map(() => ({ bankIndex: null, revealed: false }));
  const tiles = shuffled(answer.split('').map((ch) => ({ ch, used: false })), rng);
  state.bank = tiles;
  state.timeLeft = TIME_PER_WORD;
}

/** Start playing (from the title screen). */
export function startGame(state, rng) {
  state.screen = 'play';
  state.roundIndex = 0;
  state.current = state.chain[0];
  state.chainBrokenNow = false;
  state.bonusRound = false;
  state.bonusUsed = false;
  state.bonusSolved = 0;
  state.lives = LIVES;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.solved = 0;
  state.solvedWords = [];
  state.missedWords = [];
  state.status = 'playing';
  state.message = 'First word is free — no chain yet. Good luck!';
  state.messageKind = 'info';
  state.lastGain = 0;
  state.lastAnswer = '';
  dealWord(state, rng);
  return state;
}

/** The word the player has assembled so far, '' for empty slots. */
export function assembled(state) {
  return state.slots
    .map((slot) => (slot.bankIndex === null ? '' : state.bank[slot.bankIndex].ch))
    .join('');
}

function firstEmptySlot(state) {
  return state.slots.findIndex((slot) => slot.bankIndex === null);
}

/** Place a letter (from the keyboard) into the first empty slot. */
export function typeLetter(state, ch) {
  if (state.screen !== 'play' || state.status !== 'playing') return false;
  const letter = String(ch).toUpperCase();
  if (!/^[A-Z]$/.test(letter)) return false;
  const slotIndex = firstEmptySlot(state);
  if (slotIndex === -1) return false;
  const tileIndex = state.bank.findIndex((tile) => !tile.used && tile.ch === letter);
  if (tileIndex === -1) return false;
  state.bank[tileIndex].used = true;
  state.slots[slotIndex].bankIndex = tileIndex;
  return true;
}

/** Click a bank tile to place it, or a filled slot to take its letter back. */
export function clickBank(state, tileIndex) {
  if (state.screen !== 'play' || state.status !== 'playing') return false;
  const tile = state.bank[tileIndex];
  if (!tile || tile.used) return false;
  const slotIndex = firstEmptySlot(state);
  if (slotIndex === -1) return false;
  tile.used = true;
  state.slots[slotIndex].bankIndex = tileIndex;
  return true;
}

export function clickSlot(state, slotIndex) {
  if (state.screen !== 'play' || state.status !== 'playing') return false;
  const slot = state.slots[slotIndex];
  if (!slot || slot.bankIndex === null || slot.revealed) return false;
  state.bank[slot.bankIndex].used = false;
  slot.bankIndex = null;
  return true;
}

/** Remove the last filled, unrevealed slot (Backspace). */
export function backspace(state) {
  if (state.screen !== 'play' || state.status !== 'playing') return false;
  for (let i = state.slots.length - 1; i >= 0; i--) {
    const slot = state.slots[i];
    if (slot.bankIndex !== null && !slot.revealed) {
      state.bank[slot.bankIndex].used = false;
      slot.bankIndex = null;
      return true;
    }
  }
  return false;
}

/** Reveal one letter for HINT_COST points. Refuses when the player cannot pay. */
export function useHint(state) {
  if (state.screen !== 'play' || state.status !== 'playing') return null;
  if (state.score < HINT_COST) {
    state.message = `Need ${HINT_COST} pts for a hint — solve a word first.`;
    state.messageKind = 'info';
    return null;
  }
  const answer = state.current.word;
  for (let i = 0; i < state.slots.length; i++) {
    const slot = state.slots[i];
    if (slot.bankIndex === null) {
      const tileIndex = state.bank.findIndex((tile) => !tile.used && tile.ch === answer[i]);
      if (tileIndex === -1) return null;
      state.bank[tileIndex].used = true;
      slot.bankIndex = tileIndex;
      slot.revealed = true;
      state.score = Math.max(0, state.score - HINT_COST);
      state.message = `Hint: a ${answer[i]} sits in slot ${i + 1}. (-${HINT_COST} pts)`;
      state.messageKind = 'info';
      return answer[i];
    }
  }
  return null;
}

function advance(state, rng) {
  state.roundIndex += 1;
  if (state.roundIndex >= ROUNDS) {
    // Out of words: the league is won only when all ten were solved.
    // Failing the last word (timeout, wrong guess, skip) ends the game
    // as a loss, not a win — v3 defect fix.
    state.status = state.solved >= ROUNDS ? 'won' : 'lost';
    state.screen = 'end';
    // Leave the message the caller set (wrong guess / timeout / skip):
    // it already names what happened to the last word.
    return;
  }
  state.current = state.chain[state.roundIndex];
  state.chainBrokenNow = state.brokenLinks.has(state.roundIndex);
  // A 5-word streak earns one BONUS word: the next word pays double.
  state.bonusRound = !state.bonusUsed && state.streak >= BONUS_STREAK;
  if (state.bonusRound) state.bonusUsed = true;
  state.lastAnswer = '';
  dealWord(state, rng);
}

/** Lose one life; end the game when they run out. Returns 'lost' | 'alive'. */
function loseLife(state, rng) {
  state.lives -= 1;
  state.streak = 0;
  if (state.lives <= 0) {
    state.status = 'lost';
    state.screen = 'end';
    return 'lost';
  }
  return 'alive';
}

/** Submit the assembled word. Returns 'correct' | 'wrong' | 'incomplete'. */
export function submitGuess(state, rng) {
  if (state.screen !== 'play' || state.status !== 'playing') return 'idle';
  const guess = assembled(state);
  if (guess.length < state.current.word.length) {
    state.message = 'Fill every slot first — the word is not finished yet.';
    state.messageKind = 'bad';
    return 'incomplete';
  }
  if (guess === state.current.word) {
    const isBonus = state.bonusRound;
    const baseGain = BASE_POINTS + Math.ceil(state.timeLeft) * TIME_BONUS_PER_SECOND + state.streak * STREAK_BONUS;
    const gain = isBonus ? baseGain * BONUS_MULTIPLIER : baseGain;
    state.score += gain;
    state.lastGain = gain;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.solved += 1;
    state.solvedWords.push(state.current.word);
    if (isBonus) state.bonusSolved += 1;
    const nextLetter = state.current.word[state.current.word.length - 1];
    state.lastAnswer = state.current.word;
    if (state.solved >= ROUNDS) {
      state.status = 'won';
      state.screen = 'end';
      state.message = '';
      return 'correct';
    }
    state.message = isBonus
      ? `⭐ BONUS WORD! Double points: +${gain} pts! ${state.current.word} ends in ${nextLetter} — so the next word starts with ${nextLetter}.`
      : `+${gain} pts! ${state.current.word} ends in ${nextLetter} — so the next word starts with ${nextLetter}.`;
    state.messageKind = 'good';
    advance(state, rng);
    return 'correct';
  }
  state.lastGain = 0;
  state.message = `"${guess}" is not it — the word was ${state.current.word}. One life gone.`;
  state.messageKind = 'bad';
  state.lastAnswer = state.current.word;
  state.missedWords.push(state.current.word);
  const fate = loseLife(state, rng);
  if (fate === 'lost') return 'wrong';
  advance(state, rng);
  return 'wrong';
}

/** Advance the clock; a timeout costs a life and moves to the next word. */
export function tick(state, seconds, rng) {
  if (state.screen !== 'play' || state.status !== 'playing') return 'idle';
  state.timeLeft -= seconds;
  if (state.timeLeft > 0) return 'ticking';
  state.timeLeft = 0;
  state.lastGain = 0;
  state.lastAnswer = state.current.word;
  state.missedWords.push(state.current.word);
  state.message = `Time! The word was ${state.current.word}. One life gone.`;
  state.messageKind = 'bad';
  const fate = loseLife(state, rng);
  if (fate === 'lost') return 'timeout-lost';
  advance(state, rng);
  return 'timeout';
}

/**
 * Skip the current word. Costs no life, but the streak resets, the word
 * counts as missed, and a bonus word is forfeited if this was it.
 * Returns 'skipped' | 'skipped-lost' (skipped the last word unsolved) | 'idle'.
 */
export function skipWord(state, rng) {
  if (state.screen !== 'play' || state.status !== 'playing') return 'idle';
  const word = state.current.word;
  state.lastAnswer = word;
  state.missedWords.push(word);
  state.streak = 0;
  state.lastGain = 0;
  state.message = `Skipped — the word was ${word}. No life lost, but the streak resets.`;
  state.messageKind = 'info';
  advance(state, rng);
  return state.status === 'lost' ? 'skipped-lost' : 'skipped';
}

/** Fill every slot with the answer (used by the screenshot stager). */export function fillAnswer(state) {
  const answer = state.current.word;
  for (let i = 0; i < answer.length; i++) {
    if (state.slots[i].bankIndex === null) {
      const tileIndex = state.bank.findIndex((tile) => !tile.used && tile.ch === answer[i]);
      if (tileIndex === -1) return false;
      state.bank[tileIndex].used = true;
      state.slots[i].bankIndex = tileIndex;
    }
  }
  return true;
}

/** The chain link shown above the definition: previous word -> required letter. */
export function chainLine(state) {
  if (state.roundIndex === 0) return 'No chain yet — any word can open the game.';
  const prev = state.chain[state.roundIndex - 1].word;
  const need = state.current.word[0];
  if (state.chainBrokenNow) {
    return `${prev} ends in ${prev[prev.length - 1]}, but no fresh word starts with it — free letter this round!`;
  }
  return `Chain: ${prev} ends in ${prev[prev.length - 1]} → this word starts with ${need}.`;
}
