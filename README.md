[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ajidayubi/word-game-people-want-to-play/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ajidayubi/word-game-people-want-to-play/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Letter Loom — weave words from a living thread

An original word game for the [make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

**The twist:** the letters live on a single thread. Tap a tile to start, then tap tiles *next to it* to grow the word — no jumps across the loom. Every word you weave pulls fresh letters onto the thread, and every seventh word plants a **golden tile worth double**. Chain words without a miss and your combo multiplies the score, up to ×5. Two minutes, as many words as you can weave.

## How to play

1. Tap a tile to start your thread.
2. Tap tiles next to it to grow the word, letter by letter.
3. Press **Weave** (or Enter) to score a real word of 3–8 letters.
4. A word using the golden tile scores double. A miss breaks the combo.
5. Beat the 2-minute clock — the loom refills itself as you play.

Keyboard: type a letter to pick it, Enter weaves, Backspace undoes one step, Esc clears.

## Run it

No install, no network — static files only:

```sh
node serve.ts
# open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `index.html`.

## Layout

- `game/index.html` — the page
- `game/styles.css` — the yarn-shop look
- `game/src/config.js` — tuning (timer, tile count, letter points)
- `game/src/random.js` — seeded random, so a seed replays the same thread
- `game/src/letters.js` — dealing and refilling the thread
- `game/src/words.js` — the word list (common English words, 3–8 letters)
- `game/src/scoring.js` — letter points, length bonus, combo, golden double
- `game/src/state.js` — round state and the demo states for screenshots
- `game/src/render.js` — everything the player sees
- `game/src/input.js` — mouse + keyboard
- `game/src/sound.js` — WebAudio bleeps, no sound files
- `game/src/main.js` — boot, timer, `?shot=` screenshot poses
- `main.ts` — the make.fun entry program (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — real renders of the game: how-to, mid-round, round over

## License

MIT — see [LICENSE](LICENSE).
