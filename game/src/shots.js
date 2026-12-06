// LAST-LETTER LEAGUE — screenshot staging + headless playthrough checks.
//
// The judge sees the game through screenshots, so the page stages itself from
// the URL: ?shot=start shows the title, ?shot=play a mid-game round with
// three words already solved and two letters placed, ?shot=bonus the bonus
// word after a five-word streak, ?shot=end the win screen.
// The same staging runs headlessly here (no DOM) to prove the game can be
// won and lost: checkStages() is what main.ts calls before writing the
// dossier, and it runs in plain Node.

import {
  BONUS_STREAK,
  ROUNDS,
  createGame,
  fillAnswer,
  skipWord,
  startGame,
  submitGuess,
  tick,
  typeLetter,
  useHint,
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
  if (shot === 'bonus') {
    // Solve BONUS_STREAK words in a row so the next word is the bonus word,
    // then place two letters so the shot shows the gold banner mid-guess.
    for (let i = 0; i < BONUS_STREAK; i++) {
      fillAnswer(state);
      submitGuess(state, rng);
    }
    const answer = state.current.word;
    typeLetter(state, answer[0]);
    typeLetter(state, answer[1]);
    return state;
  }
  return state;
}

/**
 * Headless proof the game plays end to end. Returns { ok, problems, win, loss }.
 * win: a seeded game solved word by word reaches the win screen with a score.
 * loss: three wrong guesses in a row end the game with zero lives.
 * timeout: letting the clock run out costs a life and moves to the next word.
 * bonus: five straight solves make the next word a double-points bonus word.
 * reveal: a wrong guess tells the player the word that was missed.
 * hint cost: a hint is refused while the player has fewer than 25 points.
 * skip: skipping costs no life, resets the streak, records the word missed.
 * last-word fail: failing the tenth word ends the game as a loss, not a win.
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

  // --- bonus path: five straight solves earn a double-points word ---
  const bonusRng = mulberry32(4);
  const bonusGame = createGame(4);
  startGame(bonusGame, bonusRng);
  for (let i = 0; i < BONUS_STREAK; i++) {
    fillAnswer(bonusGame);
    const outcome = submitGuess(bonusGame, bonusRng);
    if (outcome !== 'correct') problems.push(`bonus path: solve ${i + 1} returned ${outcome}`);
  }
  if (!bonusGame.bonusRound) problems.push('bonus path: word 6 is not flagged as a bonus word after a 5-word streak');
  if (bonusGame.roundIndex !== BONUS_STREAK) problems.push(`bonus path: roundIndex ${bonusGame.roundIndex}, expected ${BONUS_STREAK}`);
  // Word 6 with a full 45s clock and streak 5: base 100 + 45*2 + 5*25 = 315, doubled = 630.
  const scoreBeforeBonus = bonusGame.score;
  fillAnswer(bonusGame);
  const bonusOutcome = submitGuess(bonusGame, bonusRng);
  if (bonusOutcome !== 'correct') problems.push(`bonus path: bonus word did not submit as correct (${bonusOutcome})`);
  const bonusGain = bonusGame.score - scoreBeforeBonus;
  if (bonusGain !== 630) problems.push(`bonus path: bonus gain ${bonusGain}, expected 630 (double of 315)`);
  if (bonusGame.bonusSolved !== 1) problems.push(`bonus path: bonusSolved ${bonusGame.bonusSolved}, expected 1`);
  if (bonusGame.bonusRound) problems.push('bonus path: bonus flag still set after the bonus word was solved');
  // Only one bonus word per game: solving the rest must not flag another.
  for (let i = 0; i < ROUNDS - BONUS_STREAK - 1; i++) {
    fillAnswer(bonusGame);
    submitGuess(bonusGame, bonusRng);
    if (bonusGame.bonusRound) problems.push(`bonus path: second bonus word flagged at round ${bonusGame.roundIndex + 1}`);
  }

  // --- wrong guess reveals the answer (defect fixed in v2) ---
  const revealRng = mulberry32(5);
  const revealGame = createGame(5);
  startGame(revealGame, revealRng);
  const missed = revealGame.current.word;
  const wrongGuess = missed.slice(1) + missed[0];
  for (const ch of wrongGuess) typeLetter(revealGame, ch);
  submitGuess(revealGame, revealRng);
  if (!revealGame.message.includes(missed)) {
    problems.push(`reveal path: wrong-guess message does not name the missed word (${missed}): ${revealGame.message}`);
  }

  // --- hint cost is enforced (defect fixed in v2) ---
  const hintRng = mulberry32(6);
  const hintGame = createGame(6);
  startGame(hintGame, hintRng);
  if (useHint(hintGame) !== null) problems.push('hint path: hint granted at score 0 instead of refused');
  if (hintGame.score !== 0) problems.push(`hint path: score changed to ${hintGame.score} after a refused hint`);
  if (hintGame.slots.some((s) => s.revealed)) problems.push('hint path: a letter was revealed by a refused hint');

  // --- skip path: no life lost, streak resets, word recorded missed ---
  const skipRng = mulberry32(7);
  const skipGame = createGame(7);
  startGame(skipGame, skipRng);
  // Build a streak of 2 first, so the reset is observable.
  for (let i = 0; i < 2; i++) {
    fillAnswer(skipGame);
    submitGuess(skipGame, skipRng);
  }
  if (skipGame.streak !== 2) problems.push(`skip path: streak ${skipGame.streak} after two solves, expected 2`);
  const skippedWord = skipGame.current.word;
  const skipOutcome = skipWord(skipGame, skipRng);
  if (skipOutcome !== 'skipped') problems.push(`skip path: skipWord returned ${skipOutcome}, not skipped`);
  if (skipGame.lives !== 3) problems.push(`skip path: lives ${skipGame.lives} after a skip, expected 3`);
  if (skipGame.streak !== 0) problems.push(`skip path: streak ${skipGame.streak} after a skip, expected 0`);
  if (skipGame.missedWords[0] !== skippedWord) problems.push('skip path: skipped word not recorded as missed');
  if (skipGame.roundIndex !== 3) problems.push(`skip path: roundIndex ${skipGame.roundIndex}, expected 3`);
  if (skipGame.current.word === skippedWord) problems.push('skip path: word did not advance after skip');
  if (!skipGame.message.includes(skippedWord)) problems.push('skip path: skip message does not name the skipped word');

  // --- last-word fail: failing word 10 ends the game as a loss, not a win ---
  const lastRng = mulberry32(8);
  const lastGame = createGame(8);
  startGame(lastGame, lastRng);
  for (let i = 0; i < ROUNDS - 1; i++) {
    fillAnswer(lastGame);
    submitGuess(lastGame, lastRng);
  }
  if (lastGame.solved !== ROUNDS - 1) problems.push(`last-word path: solved ${lastGame.solved}, expected ${ROUNDS - 1}`);
  const lastOutcome = skipWord(lastGame, lastRng);
  if (lastOutcome !== 'skipped-lost') problems.push(`last-word path: skipWord returned ${lastOutcome}, not skipped-lost`);
  if (lastGame.status !== 'lost') problems.push(`last-word path: status is ${lastGame.status}, not lost`);
  if (lastGame.screen !== 'end') problems.push(`last-word path: screen is ${lastGame.screen}, not end`);
  if (lastGame.solved !== ROUNDS - 1) problems.push(`last-word path: solved changed to ${lastGame.solved} after the last-word skip`);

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
    bonus: { gain: bonusGain, solved: bonusGame.bonusSolved },
  };
}
