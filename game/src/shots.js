// LAST-LETTER LEAGUE — screenshot staging + headless playthrough checks.
//
// The judge sees the game through screenshots, so the page stages itself from
// the URL: ?shot=start shows the title, ?shot=play a mid-game round with
// three words already solved and two letters placed, ?shot=end the win screen.
// The same staging runs headlessly here (no DOM) to prove the game can be
// won and lost: checkStages() is what main.ts calls before writing the
// dossier, and it runs in plain Node.

import {
  ROUNDS,
  createGame,
  fillAnswer,
  startGame,
  submitGuess,
  tick,
  typeLetter,
} from './engine.js';
import { mulberry32 } from './random.js';

/** Stage one of the three screenshot states on a fresh seeded game. */
export function stageShot(shot, seed) {
  const rng = mulberry32(seed);
  const state = createGame(seed);
  if (shot === 'start') return state;
  startGame(state, rng);
  if (shot === 'play') {
    for (let i = 0; i < 3; i++) {
      fillAnswer(state);
      submitGuess(state, rng);
    }
    // Two letters placed in the fourth word, so the play shot shows slots
    // mid-guess instead of empty.
    const answer = state.current.word;
    typeLetter(state, answer[0]);
    typeLetter(state, answer[1]);
    return state;
  }
  if (shot === 'end') {
    for (let i = 0; i < ROUNDS; i++) {
      fillAnswer(state);
      submitGuess(state, rng);
    }
    return state;
  }
  return state;
}

/**
 * Headless proof the game plays end to end. Returns { ok, problems, win, loss }.
 * win: a seeded game solved word by word reaches the win screen with a score.
 * loss: three wrong guesses in a row end the game with zero lives.
 * timeout: letting the clock run out costs a life and moves to the next word.
 * chain: every link of a seeded chain really starts with the previous word's
 * last letter, unless the engine flagged that link broken.
 */
export function checkStages() {
  const problems = [];

  // --- win path: solve all ten words ---
  const winRng = mulberry32(1);
  const winGame = createGame(1);
  startGame(winGame, winRng);
  for (let i = 0; i < ROUNDS; i++) {
    if (!fillAnswer(winGame)) problems.push(`win path: could not fill word ${i + 1}`);
    const outcome = submitGuess(winGame, winRng);
    if (outcome !== 'correct') problems.push(`win path: word ${i + 1} did not submit as correct (${outcome})`);
  }
  if (winGame.status !== 'won') problems.push(`win path: status is ${winGame.status}, not won`);
  if (winGame.screen !== 'end') problems.push(`win path: screen is ${winGame.screen}, not end`);
  if (winGame.score <= 0) problems.push(`win path: score is ${winGame.score}, expected > 0`);
  if (winGame.solved !== ROUNDS) problems.push(`win path: solved ${winGame.solved}, expected ${ROUNDS}`);

  // --- loss path: three wrong guesses ---
  const lossRng = mulberry32(2);
  const lossGame = createGame(2);
  startGame(lossGame, lossRng);
  for (let i = 0; i < 3; i++) {
    const answer = lossGame.current.word;
    // A wrong guess: fill the slots with the answer shifted by one letter.
    const wrong = answer.slice(1) + answer[0];
    for (const ch of wrong) typeLetter(lossGame, ch);
    const outcome = submitGuess(lossGame, lossRng);
    if (outcome !== 'wrong') problems.push(`loss path: guess ${i + 1} did not submit as wrong (${outcome})`);
  }
  if (lossGame.status !== 'lost') problems.push(`loss path: status is ${lossGame.status}, not lost`);
  if (lossGame.lives !== 0) problems.push(`loss path: lives ${lossGame.lives}, expected 0`);

  // --- timeout path: the clock costs a life and advances ---
  const timeRng = mulberry32(3);
  const timeGame = createGame(3);
  startGame(timeGame, timeRng);
  const firstWord = timeGame.current.word;
  const timeout = tick(timeGame, 45, timeRng);
  if (timeout !== 'timeout') problems.push(`timeout path: tick returned ${timeout}, not timeout`);
  if (timeGame.lives !== 2) problems.push(`timeout path: lives ${timeGame.lives}, expected 2`);
  if (timeGame.current.word === firstWord) problems.push('timeout path: word did not advance after timeout');
  if (timeGame.missedWords[0] !== firstWord) problems.push('timeout path: timed-out word not recorded as missed');

  // --- chain integrity over many seeds ---
  for (let seed = 1; seed <= 20; seed++) {
    const rng = mulberry32(seed);
    const game = createGame(seed);
    startGame(game, rng);
    for (let i = 1; i < ROUNDS; i++) {
      const prev = game.chain[i - 1].word;
      const next = game.chain[i].word;
      const linked = next[0] === prev[prev.length - 1];
      const broken = game.brokenLinks.has(i);
      if (linked === broken) {
        problems.push(`chain seed ${seed} link ${i}: ${prev} -> ${next} (linked=${linked}, broken=${broken})`);
      }
    }
    const seen = new Set(game.chain.map((w) => w.word));
    if (seen.size !== ROUNDS) problems.push(`chain seed ${seed}: repeated word in chain`);
  }

  return {
    ok: problems.length === 0,
    problems,
    win: { score: winGame.score, solved: winGame.solved, bestStreak: winGame.bestStreak },
    loss: { lives: lossGame.lives, status: lossGame.status },
  };
}
