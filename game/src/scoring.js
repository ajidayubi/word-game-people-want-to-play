// Letter Loom — what a woven word is worth. A word pays its letters, a
// length bonus for reaching further, a combo multiplier for weaving word
// after word without a miss, and double when the golden tile is in it.
import { MAX_COMBO } from './config.js';
import { letterPoints } from './letters.js';

export function basePoints(word) {
  return [...word].reduce((sum, ch) => sum + letterPoints(ch), 0);
}

// A longer thread pays a length bonus: each letter past the third adds a
// quarter of the base again, so an 8-letter weave is worth reaching for.
export function lengthBonus(word, base) {
  const extra = Math.max(0, word.length - 3);
  return Math.round(base * (1 + 0.25 * extra));
}

// The combo is the count of valid words in a row; it multiplies the word
// up to MAX_COMBO, then holds there.
export function comboMultiplier(combo) {
  return Math.min(Math.max(1, combo), MAX_COMBO);
}

export function scoreWord(word, combo, golden) {
  const base = basePoints(word);
  const withLength = lengthBonus(word, base);
  let points = withLength * comboMultiplier(combo);
  if (golden) points *= 2;
  return points;
}

// The rank a final score earns, from the tiers in config.js.
export function rankFor(score, tiers) {
  for (const tier of tiers) {
    if (score >= tier.at) return tier.label;
  }
  return tiers[tiers.length - 1].label;
}
