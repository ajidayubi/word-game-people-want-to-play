// Letter Loom — everything the player sees, drawn from state. The loom is
// plain DOM: one button per tile, so keyboard and mouse both play, and the
// whole game stays readable at a glance when shrunk to a screenshot.
import { MAX_WORD_LEN, MIN_WORD_LEN, SCORE_TIERS, TILE_COUNT } from './config.js';
import { rankFor } from './scoring.js';
import { currentWord } from './state.js';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function fmtTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function renderAll(root, state, hooks) {
  renderHud(root, state, hooks);
  renderThread(root, state, hooks);
  renderWordBar(root, state, hooks);
  renderWoven(root, state);
  renderOverlay(root, state, hooks);
}

function renderHud(root, state, hooks) {
  const hud = root.querySelector('#hud');
  hud.innerHTML = '';
  const score = el('div', 'hud-stat');
  score.append(el('span', 'hud-label', 'SCORE'), el('span', 'hud-value', String(state.score)));
  const time = el('div', 'hud-stat');
  time.append(el('span', 'hud-label', 'TIME'), el('span', 'hud-value', fmtTime(state.secondsLeft)));
  if (state.secondsLeft <= 15 && state.screen === 'playing') time.classList.add('urgent');
  const combo = el('div', 'hud-stat');
  combo.append(
    el('span', 'hud-label', 'COMBO'),
    el('span', 'hud-value', state.combo >= 2 ? `×${Math.min(state.combo, 5)}` : '—'),
  );
  const count = el('div', 'hud-stat');
  count.append(el('span', 'hud-label', 'WOVEN'), el('span', 'hud-value', String(state.wordsWoven.length)));
  hud.append(score, time, combo, count);

  const helpBtn = root.querySelector('#help-btn');
  helpBtn.textContent = '?';
  helpBtn.onclick = () => hooks.onHelp();
  const soundBtn = root.querySelector('#sound-btn');
  soundBtn.textContent = hooks.isMuted() ? '♪✕' : '♪';
  soundBtn.onclick = () => hooks.onToggleSound();
}

function renderThread(root, state, hooks) {
  const thread = root.querySelector('#thread');
  thread.innerHTML = '';
  const picked = new Set(state.picked);
  const lastPicked = state.picked[state.picked.length - 1];
  state.tiles.forEach((tile, index) => {
    const btn = el('button', 'tile', tile.letter);
    btn.type = 'button';
    btn.dataset.id = String(tile.id);
    btn.dataset.index = String(index);
    btn.setAttribute('aria-label', `Tile ${tile.letter}${tile.golden ? ', golden' : ''}`);
    if (tile.golden) btn.classList.add('golden');
    if (picked.has(tile.id)) btn.classList.add('picked');
    if (tile.id === lastPicked) btn.classList.add('last');
    // A tile lights up as playable when it is next to the thread's end.
    if (state.screen === 'playing') {
      const lastIndex = state.picked.length
        ? state.tiles.findIndex((t) => t.id === lastPicked)
        : -1;
      const near = state.picked.length === 0 || Math.abs(index - lastIndex) === 1;
      if (near && !picked.has(tile.id) && state.picked.length < MAX_WORD_LEN) {
        btn.classList.add('near');
      }
    }
    btn.onclick = () => hooks.onTile(tile);
    thread.append(btn);
  });
  thread.setAttribute('aria-label', `Thread of ${TILE_COUNT} letters`);
}

function renderWordBar(root, state, hooks) {
  const wordEl = root.querySelector('#word');
  const word = currentWord(state);
  wordEl.textContent = word || '—';
  wordEl.classList.toggle('empty', word.length === 0);
  const hint = root.querySelector('#word-hint');
  hint.textContent =
    word.length === 0
      ? 'Tap a tile to start your thread, then tap tiles next to it.'
      : word.length < MIN_WORD_LEN
        ? `${word.length} letter${word.length === 1 ? '' : 's'} — weave at least ${MIN_WORD_LEN}.`
        : 'Press Weave or Enter to score it.';
  const weaveBtn = root.querySelector('#weave-btn');
  weaveBtn.disabled = state.screen !== 'playing' || word.length < MIN_WORD_LEN;
  weaveBtn.onclick = () => hooks.onWeave();
  const clearBtn = root.querySelector('#clear-btn');
  clearBtn.disabled = state.screen !== 'playing' || word.length === 0;
  clearBtn.onclick = () => hooks.onClear();
  const msg = root.querySelector('#message');
  msg.textContent = state.message || ' ';
  msg.className = `message ${state.messageKind || ''}`;
}

function renderWoven(root, state) {
  const list = root.querySelector('#woven-list');
  list.innerHTML = '';
  if (state.wordsWoven.length === 0) {
    const li = el('li', 'woven-empty', 'No words woven yet — your first word starts the combo.');
    list.append(li);
    return;
  }
  for (const entry of state.wordsWoven.slice(0, 8)) {
    const li = el('li', 'woven-item');
    li.append(
      el('span', 'woven-word', entry.word),
      el('span', 'woven-meta', `${entry.golden ? '★ ' : ''}+${entry.points}${entry.combo >= 2 ? ` · ×${Math.min(entry.combo, 5)}` : ''}`),
    );
    list.append(li);
  }
}

function renderOverlay(root, state, hooks) {
  const overlay = root.querySelector('#overlay');
  const panel = root.querySelector('#overlay-panel');
  if (state.screen === 'playing') {
    overlay.classList.add('hidden');
    return;
  }
  overlay.classList.remove('hidden');
  panel.innerHTML = '';
  if (state.screen === 'howto') {
    panel.append(
      el('h2', 'overlay-title', 'Letter Loom'),
      el('p', 'overlay-tag', 'Weave words from a living thread of letters.'),
      howtoList(),
      el('p', 'overlay-twist', 'The twist: every word you weave pulls fresh letters onto the thread — and every seventh word plants a golden tile worth double. Chain words without a miss and your combo multiplies the score, up to ×5.'),
      startButton('Start weaving', () => hooks.onStart()),
    );
  } else if (state.screen === 'over') {
    const best = state.wordsWoven.reduce((t, w) => (w.points > (t?.points ?? 0) ? w : t), null);
    const longest = state.wordsWoven.reduce((t, w) => (w.word.length > (t?.word.length ?? 0) ? w : t), null);
    panel.append(
      el('h2', 'overlay-title', 'Round over!'),
      el('p', 'overlay-score', `${state.score} points`),
      el('p', 'overlay-rank', `Rank: ${rankFor(state.score, SCORE_TIERS)}`),
      el('p', 'overlay-tag', `You wove ${state.wordsWoven.length} word${state.wordsWoven.length === 1 ? '' : 's'} — best combo ×${Math.min(state.bestCombo, 5)}.`),
      endStats(best, longest, state),
      startButton('Weave again', () => hooks.onRestart()),
    );
  }
}

function howtoList() {
  const list = el('ol', 'howto');
  const steps = [
    ['Tap a tile', 'to start your thread.'],
    ['Tap tiles next to it', 'to grow the word, letter by letter — no jumps.'],
    ['Press Weave or Enter', 'to score a real word of 3–8 letters.'],
    ['Watch the golden tile', '— a word using it scores double.'],
    ['Chain words without a miss', 'to raise your combo up to ×5.'],
    ['Beat the clock', '— 2 minutes, as many words as you can weave.'],
  ];
  for (const [bold, rest] of steps) {
    const li = el('li');
    li.append(el('strong', null, bold), document.createTextNode(` ${rest}`));
    list.append(li);
  }
  return list;
}

function endStats(best, longest, state) {
  const dl = el('dl', 'end-stats');
  const rows = [
    ['Best word', best ? `${best.word} (+${best.points})` : '—'],
    ['Longest word', longest ? longest.word : '—'],
    ['Golden threads', String(state.goldenUsed)],
  ];
  for (const [term, value] of rows) {
    dl.append(el('dt', null, term), el('dd', null, value));
  }
  return dl;
}

function startButton(label, onClick) {
  const btn = el('button', 'big-btn', label);
  btn.type = 'button';
  btn.onclick = onClick;
  return btn;
}
