// Letter Loom — sound with no files at all. A few oscillator notes through
// the Web Audio API: a pluck when a tile is picked, a little rising chime
// when a word weaves, a low buzz when it does not. Nothing is fetched.
let ctx = null;
let muted = false;

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function note(freq, at, dur, type = 'sine', gain = 0.08) {
  const ac = audio();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export const sound = {
  pick() {
    note(520, 0, 0.09, 'triangle', 0.05);
  },
  unpick() {
    note(340, 0, 0.07, 'triangle', 0.04);
  },
  weave() {
    note(523, 0, 0.12);
    note(659, 0.09, 0.12);
    note(784, 0.18, 0.2);
  },
  golden() {
    note(784, 0, 0.12);
    note(988, 0.09, 0.12);
    note(1175, 0.18, 0.25);
  },
  miss() {
    note(160, 0, 0.18, 'sawtooth', 0.04);
  },
  tick() {
    note(880, 0, 0.05, 'square', 0.02);
  },
  over() {
    note(392, 0, 0.15);
    note(523, 0.14, 0.15);
    note(659, 0.28, 0.3);
  },
  isMuted() {
    return muted;
  },
  setMuted(value) {
    muted = !!value;
  },
};
