// audio.js — tiny synthesized WebAudio sounds. No files, no network:
// splash, bite plip, reel clicks, snap, and a little catch fanfare.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.12, freq = 900, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  unlock() { ensure(); },
  cast() { noise(0.28, 0.07, 1600); tone(520, 0.22, 'sine', 0.05, 980); },
  splash() { noise(0.35, 0.16, 700); tone(240, 0.18, 'sine', 0.08, 110); },
  plip() { tone(880, 0.12, 'sine', 0.2, 1320); tone(1320, 0.16, 'sine', 0.16, null, 0.09); },
  fake() { tone(660, 0.1, 'sine', 0.08, 840); },
  hook() { tone(300, 0.14, 'triangle', 0.2, 620); noise(0.2, 0.12, 1000); },
  reel() { tone(1900, 0.03, 'square', 0.03); },
  snap() { noise(0.12, 0.22, 2400); tone(1400, 0.25, 'sawtooth', 0.08, 300); },
  coin() { tone(1568, 0.1, 'square', 0.07); tone(2093, 0.18, 'square', 0.07, null, 0.08); },
  fanfare(big = false) {
    const notes = big ? [523, 659, 784, 1047, 1319] : [523, 659, 784, 1047];
    notes.forEach((f, i) => tone(f, 0.32, 'triangle', 0.16, null, i * 0.11));
  },
  buy() { tone(988, 0.1, 'square', 0.08); tone(1319, 0.16, 'square', 0.08, null, 0.09); },
  denied() { tone(220, 0.18, 'square', 0.08, 180); },
};
