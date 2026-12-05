// Letter Loom — a small seeded random source, so a screenshot seed replays
// the same thread every time and a demo never surprises the camera.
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

// Pick one item from a weighted table {letter: weight, ...}.
export function pickWeighted(rng, weights) {
  const entries = Object.entries(weights);
  let total = 0;
  for (const [, w] of entries) total += w;
  let roll = rng() * total;
  for (const [letter, w] of entries) {
    roll -= w;
    if (roll <= 0) return letter;
  }
  return entries[entries.length - 1][0];
}

// Fisher-Yates shuffle that takes the game's rng, so a seeded run shuffles
// the same way every time.
export function shuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
