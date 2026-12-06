// LAST-LETTER LEAGUE — input: keyboard + mouse.
//
// One job: turn key presses and clicks into engine calls, then ask the boot
// code to re-render and play the right sound. It never touches the DOM
// outside the elements it is handed, and it never changes game state itself.
// The state object can be replaced (Play again starts a fresh game), so every
// handler reads it through getState() instead of closing over one object.

import {
  backspace,
  clickBank,
  clickSlot,
  skipWord,
  submitGuess,
  typeLetter,
  useHint,
} from './engine.js';
import { sound } from './sound.js';

/**
 * Wire the controls. `hooks` is what the boot code supplies:
 *   getState() — the current engine state (a fresh object after Play again),
 *   rng, render() — re-render after any change,
 *   afterGuess(outcome) — sounds + shake for the outcome.
 */
export function wireInput(hooks) {
  const { rng } = hooks;
  const getState = hooks.getState;

  document.getElementById('btn-check').addEventListener('click', () => {
    const outcome = submitGuess(getState(), rng);
    hooks.afterGuess(outcome);
  });
  document.getElementById('btn-hint').addEventListener('click', () => {
    const letter = useHint(getState());
    if (letter !== null) {
      sound.hint();
      hooks.render();
    }
  });
  document.getElementById('btn-clear').addEventListener('click', () => {
    const state = getState();
    while (backspace(state)) {
      // Empty every unrevealed slot; a hint letter stays put.
    }
    sound.click();
    hooks.render();
  });
  document.getElementById('btn-skip').addEventListener('click', () => {
    const outcome = skipWord(getState(), rng);
    if (outcome !== 'idle') {
      sound.click();
      if (outcome === 'skipped-lost') sound.lose();
      hooks.render();
    }
  });

  // Clicks on slots and bank tiles (event delegation: render rebuilds them).
  document.getElementById('slots').addEventListener('click', (event) => {
    const slot = event.target.closest('[data-slot]');
    if (!slot) return;
    if (clickSlot(getState(), Number(slot.dataset.slot))) {
      sound.click();
      hooks.render();
    }
  });
  document.getElementById('bank').addEventListener('click', (event) => {
    const tile = event.target.closest('[data-tile]');
    if (!tile) return;
    if (clickBank(getState(), Number(tile.dataset.tile))) {
      sound.place();
      hooks.render();
    }
  });

  document.addEventListener('keydown', (event) => {
    const state = getState();
    if (state.screen !== 'play' || state.status !== 'playing') return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      const outcome = submitGuess(state, rng);
      hooks.afterGuess(outcome);
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      if (backspace(state)) {
        sound.click();
        hooks.render();
      }
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      if (typeLetter(state, event.key)) {
        sound.place();
        hooks.render();
      }
    } else if (event.key === 'h' || event.key === 'H') {
      const letter = useHint(state);
      if (letter !== null) {
        sound.hint();
        hooks.render();
      }
    }
  });
}
