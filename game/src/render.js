// LAST-LETTER LEAGUE — DOM rendering.
//
// One job: turn the engine state into what the player sees. It never changes
// the state itself; the boot code in main.js owns that. Screens are plain
// sections toggled with .hidden, so the game stays readable even with
// JavaScript paused mid-frame.

import { HINT_COST, ROUNDS, TIME_PER_WORD, assembled, chainLine } from './engine.js';

function el(id) {
  return document.getElementById(id);
}

function hearts(lives) {
  return '♥'.repeat(lives) + '♡'.repeat(Math.max(0, 3 - lives));
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `0:${String(s).padStart(2, '0')}`;
}

/** Show exactly one of the three screens. */
export function showScreen(name) {
  for (const screen of ['title', 'play', 'end']) {
    el(`screen-${screen}`).classList.toggle('hidden', screen !== name);
  }
}

/** Title screen: static text lives in index.html; just show it. */
export function renderTitle() {
  showScreen('title');
}

/** The play screen, from the engine state. */
export function renderPlay(state) {
  showScreen('play');
  el('hud-round').textContent = `Word ${Math.min(state.roundIndex + 1, ROUNDS)} / ${ROUNDS}`;
  el('hud-score').textContent = String(state.score);
  el('hud-lives').textContent = hearts(state.lives);
  el('hud-streak').textContent = state.streak > 1 ? `🔥 x${state.streak}` : '—';
  el('chain-line').textContent = chainLine(state);
  el('bonus-line').textContent = state.bonusRound ? '⭐ BONUS WORD — double points! ⭐' : '';
  el('definition').textContent = state.current ? `“${state.current.definition}”` : '';
  el('timer-text').textContent = fmtTime(state.timeLeft);
  const bar = el('timer-fill');
  bar.style.width = `${Math.max(0, (state.timeLeft / TIME_PER_WORD) * 100)}%`;
  bar.classList.toggle('low', state.timeLeft <= 10);

  // Letter slots: one box per letter, filled from the bank.
  const slots = el('slots');
  slots.innerHTML = '';
  state.slots.forEach((slot, i) => {
    const box = document.createElement('button');
    box.type = 'button';
    box.className = 'slot' + (slot.revealed ? ' revealed' : '');
    box.textContent = slot.bankIndex === null ? '' : state.bank[slot.bankIndex].ch;
    box.setAttribute('aria-label', `slot ${i + 1}`);
    box.dataset.slot = String(i);
    slots.appendChild(box);
  });

  // Letter bank: the answer's letters, shuffled, as clickable tiles.
  const bank = el('bank');
  bank.innerHTML = '';
  state.bank.forEach((tile, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tile' + (tile.used ? ' used' : '');
    btn.textContent = tile.ch;
    btn.disabled = tile.used;
    btn.dataset.tile = String(i);
    bank.appendChild(btn);
  });

  const msg = el('message');
  msg.textContent = state.message;
  msg.className = 'message' + (state.messageKind ? ` ${state.messageKind}` : '');
  // A hint costs HINT_COST points and needs an empty slot to fill.
  el('btn-hint').disabled = state.score < HINT_COST || !state.slots.some((s) => s.bankIndex === null);
  el('btn-check').disabled = assembled(state).length < state.current.word.length;
}

/** The end screen: win or loss, score, and the words you solved / missed. */
export function renderEnd(state) {
  showScreen('end');
  const won = state.status === 'won';
  el('end-title').textContent = won ? '🏆 YOU WIN!' : '💔 GAME OVER';
  el('end-sub').textContent = won
    ? 'Ten words, one unbroken chain of last letters. The league salutes you.'
    : 'Out of lives — but the words will still be here tomorrow.';
  el('end-score').textContent = String(state.score);
  el('end-solved').textContent = `${state.solved} / ${ROUNDS} words`;
  el('end-streak').textContent = `Best streak x${state.bestStreak}`;
  el('end-bonus').textContent = state.bonusSolved > 0 ? `⭐ Bonus words solved: ${state.bonusSolved}` : '';
  const list = el('end-words');
  list.innerHTML = '';
  for (const word of state.solvedWords) {
    const li = document.createElement('li');
    li.className = 'word-ok';
    li.textContent = `✓ ${word}`;
    list.appendChild(li);
  }
  for (const word of state.missedWords) {
    const li = document.createElement('li');
    li.className = 'word-miss';
    li.textContent = `✗ ${word}`;
    list.appendChild(li);
  }
}

/** A one-frame shake on the play card (wrong guess). */
export function shakePlay() {
  const card = el('play-card');
  card.classList.remove('shake');
  void card.offsetWidth;
  card.classList.add('shake');
}
