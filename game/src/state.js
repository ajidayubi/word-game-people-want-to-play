// Letter Loom — the state of one round: the thread, the word being woven,
// the score, the combo, the clock, and the words already woven. The state
// is plain data; render.js draws it and input.js changes it.
import { MAX_WORD_LEN, MIN_WORD_LEN, ROUND_SECONDS, SCORE_TIERS, TILE_COUNT } from './config.js';
import { dealThread, findWordRun, refillThread } from './letters.js';
import { mulberry32 } from './random.js';
import { isWord } from './words.js';
import { rankFor, scoreWord } from './scoring.js';

export function newGame(seed) {
  const rng = mulberry32(seed);
  let idCounter = 0;
  const nextId = () => ++idCounter;
  return {
    screen: 'howto', // howto | playing | over
    rng,
    nextId,
    tiles: dealThread(rng, nextId),
    picked: [], // tile ids, in the order the player picked them
    word: '',
    score: 0,
    combo: 0,
    bestCombo: 0,
    wordsWoven: [],
    message: '',
    messageKind: '',
    secondsLeft: ROUND_SECONDS,
    goldenUsed: 0,
    startedAt: null,
    timerId: null,
  };
}

export function pickedTiles(state) {
  const byId = new Map(state.tiles.map((t) => [t.id, t]));
  return state.picked.map((id) => byId.get(id)).filter(Boolean);
}

export function currentWord(state) {
  return pickedTiles(state).map((t) => t.letter).join('');
}

// A tile may join the thread only next to the last picked tile — the weave
// is one unbroken thread, never a jump across the loom.
export function canPick(state, tile) {
  if (state.screen !== 'playing') return false;
  if (state.picked.includes(tile.id)) return false;
  if (state.picked.length >= MAX_WORD_LEN) return false;
  if (state.picked.length === 0) return true;
  const last = state.picked[state.picked.length - 1];
  const lastIndex = state.tiles.findIndex((t) => t.id === last);
  const thisIndex = state.tiles.findIndex((t) => t.id === tile.id);
  return Math.abs(thisIndex - lastIndex) === 1;
}

export function pickTile(state, tile) {
  if (!canPick(state, tile)) return false;
  state.picked.push(tile.id);
  state.word = currentWord(state);
  return true;
}

// Tapping the last picked tile undoes one step of the weave.
export function unpickLast(state) {
  state.picked.pop();
  state.word = currentWord(state);
}

export function clearPick(state) {
  state.picked = [];
  state.word = '';
}

export function setMessage(state, text, kind = 'info') {
  state.message = text;
  state.messageKind = kind;
}

// Weave the word on the thread: a real word scores and its tiles leave the
// loom; anything else shakes the loom and breaks the combo.
export function weaveWord(state) {
  const word = state.word;
  if (state.screen !== 'playing') return null;
  if (word.length < MIN_WORD_LEN) {
    setMessage(state, `Too short — weave at least ${MIN_WORD_LEN} letters.`, 'bad');
    state.combo = 0;
    clearPick(state);
    return { ok: false, reason: 'short' };
  }
  if (!isWord(word)) {
    setMessage(state, `"${word}" is not a word in the loom.`, 'bad');
    state.combo = 0;
    clearPick(state);
    return { ok: false, reason: 'not-word' };
  }
  const tiles = pickedTiles(state);
  const golden = tiles.some((t) => t.golden);
  const combo = state.combo + 1;
  const points = scoreWord(word, combo, golden);
  state.score += points;
  state.combo = combo;
  state.bestCombo = Math.max(state.bestCombo, combo);
  if (golden) state.goldenUsed++;
  state.wordsWoven.unshift({ word, points, golden, combo });
  const usedIds = new Set(state.picked);
  state.tiles = refillThread(state.tiles, usedIds, state.rng, state.nextId, state.wordsWoven.length);
  clearPick(state);
  const bits = [`+${points} — "${word}"`];
  if (golden) bits.push('golden thread ×2');
  if (combo >= 2) bits.push(`combo ×${Math.min(combo, 5)}`);
  setMessage(state, bits.join(' · '), 'good');
  return { ok: true, word, points, golden, combo };
}

export function endGame(state) {
  state.screen = 'over';
  state.secondsLeft = 0;
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
  const best = state.wordsWoven.reduce((top, w) => (w.points > (top?.points ?? 0) ? w : top), null);
  const longest = state.wordsWoven.reduce((top, w) => (w.word.length > (top?.word.length ?? 0) ? w : top), null);
  return {
    score: state.score,
    words: state.wordsWoven.length,
    best,
    longest,
    bestCombo: state.bestCombo,
    goldenUsed: state.goldenUsed,
    rank: rankFor(state.score, SCORE_TIERS),
  };
}

// Demo states for the screenshots: the same code paths a player drives,
// seeded so the picture is the same every render.
export function demoPlay(state) {
  state.screen = 'playing';
  state.secondsLeft = 87;
  state.score = 64;
  state.combo = 3;
  state.bestCombo = 3;
  state.wordsWoven = [
    { word: 'WEAVE', points: 21, golden: true, combo: 3 },
    { word: 'LOOM', points: 18, golden: false, combo: 2 },
    { word: 'GOLD', points: 14, golden: false, combo: 1 },
    { word: 'STAR', points: 11, golden: false, combo: 1 },
  ];
  // A real word half-woven on the thread, so the picture shows a weave in
  // progress: pick the first playable run the thread holds.
  const run = findWordRun(state.tiles);
  if (run) {
    state.picked = state.tiles.slice(run.start, run.start + run.len).map((t) => t.id);
  }
  state.word = currentWord(state);
  setMessage(state, 'Keep weaving — the golden tile doubles your next word.', 'info');
  return state;
}

export function demoEnd(state) {
  demoPlay(state);
  state.score = 214;
  state.wordsWoven = [
    { word: 'WEAVER', points: 34, golden: true, combo: 5 },
    { word: 'GOLDEN', points: 28, golden: true, combo: 4 },
    { word: 'THREAD', points: 24, golden: false, combo: 3 },
    { word: 'LETTER', points: 22, golden: false, combo: 3 },
    { word: 'LOOM', points: 18, golden: false, combo: 2 },
    { word: 'STAR', points: 11, golden: false, combo: 1 },
  ];
  state.bestCombo = 5;
  state.combo = 5;
  state.goldenUsed = 2;
  clearPick(state);
  return endGame(state);
}
