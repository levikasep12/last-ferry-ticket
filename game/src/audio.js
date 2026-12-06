// Synthesised harbour sounds with WebAudio: no audio files, so the
// game stays self-contained and plays offline.

let context = null;
let soundOn = true;

function ensureContext() {
  if (!context) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) context = new Ctor();
  }
  if (context && context.state === "suspended") context.resume();
  return context;
}

export function setSoundOn(on) {
  soundOn = on;
}

export function isSoundOn() {
  return soundOn;
}

function tone(freq, start, length, type = "sine", gain = 0.12) {
  const ctx = ensureContext();
  if (!ctx || !soundOn) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  amp.gain.setValueAtTime(gain, ctx.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + length + 0.05);
}

export function playClick() {
  tone(620, 0, 0.07, "triangle", 0.08);
}

export function playPickup() {
  tone(523, 0, 0.1, "triangle", 0.1);
  tone(784, 0.08, 0.14, "triangle", 0.1);
}

export function playUnlock() {
  tone(392, 0, 0.09, "square", 0.05);
  tone(587, 0.09, 0.12, "square", 0.05);
  tone(880, 0.18, 0.2, "triangle", 0.1);
}

export function playFail() {
  tone(196, 0, 0.18, "sawtooth", 0.05);
  tone(165, 0.12, 0.22, "sawtooth", 0.05);
}

export function playBell() {
  for (let i = 0; i < 3; i++) {
    tone(1046, i * 0.45, 0.6, "sine", 0.14);
    tone(1568, i * 0.45, 0.4, "sine", 0.06);
  }
}

export function playWin() {
  const notes = [523, 659, 784, 1046, 784, 1046];
  notes.forEach((n, i) => tone(n, i * 0.16, 0.3, "triangle", 0.11));
}

export function playWaves() {
  const ctx = ensureContext();
  if (!ctx || !soundOn) return;
  const length = ctx.sampleRate * 1.6;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length) * 0.5;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const amp = ctx.createGain();
  amp.gain.value = 0.05;
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start();
}
