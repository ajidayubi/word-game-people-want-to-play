// Letter Loom — the numbers that tune a round. One place, so a tweak never
// means hunting through the game. A round is 120 seconds on one thread of
// 14 letter tiles; a word needs at least 3 letters.
export const TILE_COUNT = 14;
export const ROUND_SECONDS = 120;
export const MIN_WORD_LEN = 3;
export const MAX_WORD_LEN = 8;
export const MAX_COMBO = 5;
export const GOLDEN_EVERY = 7;
export const SCORE_TIERS = [
  { at: 260, label: 'Master Weaver' },
  { at: 180, label: 'Journeyman Weaver' },
  { at: 110, label: 'Apprentice Weaver' },
  { at: 0, label: 'First Thread' },
];

// Scrabble-style letter points: rare letters pay more, so a word with a
// J or a Z woven in is worth reaching for.
export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5,
  L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4,
  W: 4, X: 8, Y: 4, Z: 10,
};

// How often each letter shows up in the thread, by weight. Vowels are
// heavy on purpose: a thread with no vowel in it is a thread nobody can
// weave with.
export const LETTER_WEIGHTS = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1,
  L: 4, M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2,
  W: 2, X: 1, Y: 2, Z: 1,
};
