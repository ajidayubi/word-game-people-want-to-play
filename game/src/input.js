// Letter Loom — mouse and keyboard, both play the same game. A click (or
// tap) picks a tile; a letter key picks the matching tile next to the
// thread's end; Enter weaves; Backspace undoes one step; Escape clears.
import { canPick, clearPick, pickTile, unpickLast } from './state.js';
import { sound } from './sound.js';

export function bindInput(state, hooks) {
  function onTile(tile) {
    if (state.screen !== 'playing') return;
    if (state.picked[state.picked.length - 1] === tile.id) {
      unpickLast(state);
      sound.unpick();
    } else if (pickTile(state, tile)) {
      sound.pick();
    }
    hooks.onChange();
  }

  function onKey(event) {
    if (state.screen === 'howto' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      hooks.onStart();
      return;
    }
    if (state.screen === 'over' && event.key === 'Enter') {
      event.preventDefault();
      hooks.onRestart();
      return;
    }
    if (state.screen !== 'playing') return;
    const key = event.key;
    if (key === 'Enter') {
      event.preventDefault();
      hooks.onWeave();
      return;
    }
    if (key === 'Backspace') {
      event.preventDefault();
      unpickLast(state);
      sound.unpick();
      hooks.onChange();
      return;
    }
    if (key === 'Escape') {
      clearPick(state);
      hooks.onChange();
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) {
      const letter = key.toUpperCase();
      // The nearest playable tile carrying that letter, scanning outward
      // from the thread's end so a typed letter lands where the hand is.
      const last = state.picked[state.picked.length - 1];
      const lastIndex = last === undefined ? -1 : state.tiles.findIndex((t) => t.id === last);
      const order = state.tiles
        .map((t, i) => ({ t, i }))
        .sort((a, b) => {
          const da = lastIndex === -1 ? 0 : Math.abs(a.i - lastIndex);
          const db = lastIndex === -1 ? 0 : Math.abs(b.i - lastIndex);
          return da - db || a.i - b.i;
        });
      for (const { t } of order) {
        if (t.letter === letter && canPick(state, t)) {
          pickTile(state, t);
          sound.pick();
          hooks.onChange();
          return;
        }
      }
    }
  }

  return { onTile, onKey };
}
