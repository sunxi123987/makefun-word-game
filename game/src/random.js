// SPELLFALL: deterministic randomness. A small seeded generator (mulberry32)
// and a seeded shuffle, so the same seed always deals the same game.
// No Math.random anywhere in the game: a screenshot scene can be replayed
// exactly, and a live game takes its seed from the clock at START.

export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A copy of `list` shuffled by the seeded generator; the input is untouched. */
export function seededShuffle(list, seed) {
  const out = list.slice();
  const next = mulberry32(seed);
  for (let index = out.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(next() * (index + 1));
    const held = out[index];
    out[index] = out[swap];
    out[swap] = held;
  }
  return out;
}

/** The seed every screenshot scene shares. */
export const GAME_SEED = 20261205;
