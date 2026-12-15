// WebAudio synthesis: find chimes climb the chain, banking rings out.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = audioContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + at);
  amp.gain.setValueAtTime(0, ac.currentTime + at);
  amp.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

export function playFind(link) {
  const scale = [523.25, 587.33, 659.25, 783.99, 1046.5];
  const base = scale[Math.min(link, scale.length - 1)];
  tone(base, 0, 0.28, 'triangle', 0.16);
  tone(base * 1.5, 0.07, 0.32, 'sine', 0.12);
  tone(base * 2, 0.14, 0.4, 'sine', 0.08);
}

export function playMiss() {
  tone(146.83, 0, 0.22, 'sawtooth', 0.06);
  tone(110, 0.05, 0.26, 'sawtooth', 0.05);
}

export function playBank() {
  [659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.09, 0.45, 'triangle', 0.14));
}

export function playFade() {
  [440, 349.23, 261.63, 174.61].forEach((f, i) => tone(f, i * 0.16, 0.5, 'sine', 0.12));
}

export function playHint() {
  tone(1174.66, 0, 0.2, 'sine', 0.08);
  tone(1567.98, 0.12, 0.3, 'sine', 0.07);
}

export function playTick() {
  tone(1567.98, 0, 0.07, 'square', 0.03);
}
