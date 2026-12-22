// Tiny synth: engine hum, item chime, boost whoosh, spin whistle, flip alarm.
let ctx = null, engine = null;
export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  engine = ctx.createOscillator(); const g = ctx.createGain();
  engine.type = 'sawtooth'; engine.frequency.value = 55; g.gain.value = 0.0;
  engine.connect(g).connect(ctx.destination); engine.start(); engine._gain = g;
}
export function engineSound(speedRatio, boosting) {
  if (!ctx || !engine) return;
  engine.frequency.value = 55 + speedRatio * 165 + (boosting ? 40 : 0);
  engine._gain.gain.value = 0.015 + speedRatio * 0.03;
}
function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0) {
  if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
}
export const sfx = {
  pickup: () => { tone(880, 0.12, 'square', 0.08); setTimeout(() => tone(1320, 0.16, 'square', 0.08), 70); },
  boost: () => tone(220, 0.5, 'sawtooth', 0.1, 660),
  hit: () => tone(160, 0.35, 'square', 0.14, -90),
  spin: () => tone(900, 0.6, 'sine', 0.12, -720),
  flip: () => { tone(523, 0.18, 'triangle', 0.14); setTimeout(() => tone(392, 0.18, 'triangle', 0.14), 140);
    setTimeout(() => tone(659, 0.3, 'triangle', 0.14), 280); },
  count: final => tone(final ? 1046 : 523, final ? 0.5 : 0.18, 'square', 0.12),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.14), i * 150)),
};
