// Letter Loom — the thread itself: the row of letter tiles a player weaves
// from. Tiles are dealt from a weighted bag, the thread always keeps enough
// vowels to weave with, and woven tiles are replaced by fresh letters
// sliding in from the right end.
import { GOLDEN_EVERY, LETTER_POINTS, LETTER_WEIGHTS, TILE_COUNT } from './config.js';
import { pickWeighted, shuffle } from './random.js';
import { isWord } from './words.js';

// Short everyday words the loom can plant when a deal holds no word at
// all, so the thread is never unplayable.
const PLANT_WORDS = [
  'CAT', 'DOG', 'SUN', 'STAR', 'GOLD', 'LOOM', 'WEAVE', 'WORD', 'PLAY',
  'GAME', 'FIRE', 'WIND', 'RAIN', 'SNOW', 'BOOK', 'SONG', 'KING', 'FISH',
  'BIRD', 'TREE', 'LEAF', 'ROCK', 'SAND', 'ROAD', 'TOWN', 'FARM', 'SHOP',
  'BELL', 'RING', 'JUMP', 'WALK', 'TALK', 'SING', 'READ', 'COOK', 'BAKE',
  'SWIM', 'LOVE', 'HOPE', 'LUCK', 'MOON', 'QUEEN',
];

// A word on the thread is one unbroken run of neighbouring tiles.
export function findWordRun(tiles, minLen = 3, maxLen = 8) {
  for (let len = minLen; len <= Math.min(maxLen, tiles.length); len++) {
    for (let start = 0; start + len <= tiles.length; start++) {
      const word = tiles.slice(start, start + len).map((t) => t.letter).join('');
      if (isWord(word)) return { start, len, word };
    }
  }
  return null;
}

// Guarantee the thread holds at least one word: if the deal has none, a
// short word is planted into a random run of tiles.
export function ensurePlayableWord(tiles, rng) {
  if (findWordRun(tiles)) return tiles;
  const word = PLANT_WORDS[Math.floor(rng() * PLANT_WORDS.length)];
  const start = Math.floor(rng() * (tiles.length - word.length + 1));
  const out = tiles.slice();
  [...word].forEach((ch, i) => {
    out[start + i] = { ...out[start + i], letter: ch };
  });
  return out;
}

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

// One tile on the thread: its letter, a stable id, and whether it is the
// golden tile (worth double when woven into a word).
export function makeTile(rng, id, golden = false) {
  return { id, letter: pickWeighted(rng, LETTER_WEIGHTS), golden };
}

export function vowelCount(tiles) {
  return tiles.filter((t) => VOWELS.has(t.letter)).length;
}

// Deal a fresh thread of TILE_COUNT tiles with at least four vowels, so the
// opening board always has a word in it.
export function dealThread(rng, nextId) {
  let tiles = [];
  for (let i = 0; i < TILE_COUNT; i++) tiles.push(makeTile(rng, nextId()));
  let guard = 0;
  while (vowelCount(tiles) < 4 && guard < 40) {
    const i = Math.floor(rng() * tiles.length);
    if (!VOWELS.has(tiles[i].letter)) {
      tiles[i] = { ...tiles[i], letter: ['A', 'E', 'I', 'O', 'U'][Math.floor(rng() * 5)] };
    }
    guard++;
  }
  return ensurePlayableWord(tiles, rng);
}

// After a word is woven, its tiles leave the thread and fresh ones slide in
// from the right. The thread keeps its length, and a golden tile is planted
// every GOLDEN_EVERY words so a patient weaver gets a payday.
export function refillThread(tiles, usedIds, rng, nextId, wordsWoven) {
  const kept = tiles.filter((t) => !usedIds.has(t.id));
  const fresh = [];
  const need = TILE_COUNT - kept.length;
  for (let i = 0; i < need; i++) fresh.push(makeTile(rng, nextId()));
  let out = shuffle(rng, [...kept, ...fresh]);
  if (vowelCount(out) < 3) {
    out[0] = { ...out[0], letter: 'E' };
  }
  out = ensurePlayableWord(out, rng);
  if (wordsWoven > 0 && wordsWoven % GOLDEN_EVERY === 0) {
    const plain = out.findIndex((t) => !t.golden);
    if (plain >= 0) out[plain] = { ...out[plain], golden: true };
  }
  return out;
}

export function letterPoints(letter) {
  return LETTER_POINTS[letter] ?? 1;
}
