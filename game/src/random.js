// Seeded randomness for LAST-LETTER LEAGUE.
//
// mulberry32: a tiny deterministic PRNG. The same seed always deals the same
// chain of words and the same letter-bank shuffle, which is what makes the
// screenshot stages (?shot=...&seed=...) reproducible and the headless
// playthrough checkable. With no seed the game seeds itself from the clock.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher-Yates shuffle of a copy, driven by the given rng. */
export function shuffled(array, rng) {
  const out = array.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

/** A random integer in [0, n). */
export function pickInt(rng, n) {
  return Math.floor(rng() * n);
}
