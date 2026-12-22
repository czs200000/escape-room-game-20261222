// All sound is synthesised with WebAudio — no files, no network. Rain is
// filtered noise, locks are little metallic envelopes, success is a chime
// arpeggio in the room's own key. Everything is best-effort: a browser that
// refuses audio simply stays silent.
let ctx = null;
let master = null;
let rainStarted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startRain();
  } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.16, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, gain = 0.12, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass"; filter.frequency.value = filterFreq; filter.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

function startRain() {
  if (!ctx || rainStarted) return;
  rainStarted = true;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = (last + 0.02 * white) / 1.02; data[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass"; filter.frequency.value = 900;
  const g = ctx.createGain(); g.gain.value = 0.055;
  src.connect(filter).connect(g).connect(master);
  src.start();
}

export const sfx = {
  click() { tone(1400, 0.05, "triangle", 0.05); },
  hover() { tone(2100, 0.03, "sine", 0.015); },
  pickup() { tone(880, 0.14, "triangle", 0.12); tone(1318, 0.2, "triangle", 0.1, null, 0.07); },
  keyTurn() { noiseBurst(0.09, 2600, 0.14); tone(320, 0.12, "square", 0.05, 210, 0.05); noiseBurst(0.12, 1800, 0.16, 0.16); },
  drawer() { noiseBurst(0.35, 500, 0.12); tone(140, 0.3, "sine", 0.06, 90); },
  beep(digit) { tone(660 + Number(digit || 0) * 40, 0.09, "square", 0.05); },
  deny() { tone(196, 0.22, "square", 0.07); tone(185, 0.3, "square", 0.07, null, 0.14); },
  dial() { noiseBurst(0.06, 3200, 0.1); tone(520, 0.07, "triangle", 0.06); },
  crank() { for (let i = 0; i < 5; i++) noiseBurst(0.05, 1400 + i * 160, 0.09, i * 0.11); },
  chime() { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.5, "sine", 0.11, null, i * 0.13)); },
  power() { tone(110, 0.5, "sawtooth", 0.05, 220); tone(880, 0.35, "sine", 0.07, null, 0.25); },
  thunder() { noiseBurst(1.4, 140, 0.2); noiseBurst(0.8, 320, 0.1, 0.15); },
  cat() { tone(620, 0.28, "sine", 0.07, 480); tone(560, 0.34, "sine", 0.06, 430, 0.3); },
  door() { noiseBurst(0.7, 420, 0.16); tone(98, 0.8, "sine", 0.1, 73); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.8, "triangle", 0.12, null, i * 0.16)); },
};
