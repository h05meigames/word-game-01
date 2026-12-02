// Tiny synthesized sound for LAST-LETTER LEAGUE (WebAudio, no files).
//
// Every effect is a short oscillator blip built at call time, so the game
// ships no audio assets and stays silent in environments without audio
// (headless screenshots, muted browsers) instead of crashing.

let ctx = null;
let muted = false;

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function blip(freq, at, dur, type, vol) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ac.currentTime + at);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + at);
    osc.stop(ac.currentTime + at + dur + 0.02);
  } catch {
    // Sound is garnish; a failed blip never stops the game.
  }
}

export const sound = {
  get muted() {
    return muted;
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  click() {
    blip(660, 0, 0.07, 'triangle', 0.08);
  },
  place() {
    blip(520, 0, 0.06, 'sine', 0.1);
  },
  correct() {
    blip(523, 0, 0.12, 'triangle', 0.12);
    blip(659, 0.09, 0.12, 'triangle', 0.12);
    blip(784, 0.18, 0.2, 'triangle', 0.12);
  },
  wrong() {
    blip(180, 0, 0.22, 'sawtooth', 0.08);
    blip(140, 0.12, 0.28, 'sawtooth', 0.08);
  },
  hint() {
    blip(880, 0, 0.09, 'sine', 0.09);
    blip(1174, 0.08, 0.12, 'sine', 0.09);
  },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => blip(f, i * 0.12, 0.22, 'triangle', 0.12));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => blip(f, i * 0.14, 0.24, 'triangle', 0.1));
  },
  tick() {
    blip(980, 0, 0.05, 'square', 0.04);
  },
};
