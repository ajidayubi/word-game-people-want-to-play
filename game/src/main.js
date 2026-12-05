// Letter Loom — boot and wiring. Reads the URL once: ?seed=N fixes the
// thread, ?shot=start|play|end poses the game for a screenshot. Otherwise
// the player gets the how-to screen and a fresh random round.
import { ROUND_SECONDS } from './config.js';
import { bindInput } from './input.js';
import { renderAll } from './render.js';
import { sound } from './sound.js';
import { clearPick, demoEnd, demoPlay, endGame, newGame, weaveWord } from './state.js';

const root = document.getElementById('app');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || (Date.now() % 2147483647);
const shot = params.get('shot');
const state = newGame(seed);

let lastTickSecond = ROUND_SECONDS;

function rerender() {
  renderAll(root, state, hooks);
}

const hooks = {
  onTile(tile) {
    input.onTile(tile);
  },
  onWeave() {
    if (state.screen !== 'playing') return;
    const result = weaveWord(state);
    if (result?.ok) {
      if (result.golden) sound.golden();
      else sound.weave();
    } else if (result) {
      sound.miss();
    }
    rerender();
  },
  onClear() {
    clearPick(state);
    rerender();
  },
  onHelp() {
    if (state.screen === 'playing') {
      state.screen = 'howto';
      stopTimer();
    } else {
      state.screen = 'playing';
      startTimer();
    }
    rerender();
  },
  onToggleSound() {
    sound.setMuted(!sound.isMuted());
    rerender();
  },
  isMuted() {
    return sound.isMuted();
  },
  onStart() {
    state.screen = 'playing';
    startTimer();
    rerender();
  },
  onRestart() {
    const fresh = newGame((Date.now() % 2147483647) || 1);
    Object.assign(state, fresh);
    state.screen = 'playing';
    startTimer();
    rerender();
  },
  onChange() {
    rerender();
  },
};

const input = bindInput(state, hooks);
document.addEventListener('keydown', input.onKey);

function startTimer() {
  stopTimer();
  // The clock resumes from the seconds left when it was paused, not from
  // a fresh round — opening the how-to mid-game costs no time.
  const resumeLeft = state.secondsLeft;
  state.startedAt = Date.now();
  lastTickSecond = state.secondsLeft;
  state.timerId = window.setInterval(() => {
    if (state.screen !== 'playing') return;
    const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
    state.secondsLeft = Math.max(0, resumeLeft - elapsed);
    if (state.secondsLeft <= 10 && state.secondsLeft < lastTickSecond) sound.tick();
    lastTickSecond = state.secondsLeft;
    if (state.secondsLeft <= 0) {
      endGame(state);
      sound.over();
    }
    rerender();
  }, 250);
}

function stopTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

if (shot === 'play') {
  demoPlay(state);
} else if (shot === 'end') {
  demoEnd(state);
}
rerender();
