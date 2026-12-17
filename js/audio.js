// Áudio 100% sintetizado (Web Audio). O relógio do jogo é o do AudioContext,
// assim a animação fica sincronizada com a música.

export const ROUND_SECONDS = 10;   // duração da música = tempo para escolher
export const SHAKE_SECONDS = 1.5;  // trecho final: os dois balançam a mão
export const LOSE_SECONDS = 2.5;
export const GAMEOVER_SECONDS = 2.4;

let ctx = null;
let master = null;

export function unlock() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
}

export const now = () => (ctx ? ctx.currentTime : 0);

const hz = (semi) => 220 * Math.pow(2, semi / 12); // 0 = lá (A3)

function tone(freq, start, dur, { type = 'square', vol = 0.07, to = null } = {}) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (to) o.frequency.exponentialRampToValueAtTime(to, start + dur);
  g.gain.setValueAtTime(vol, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(master);
  o.start(start);
  o.stop(start + dur + 0.02);
}

function noise(start, dur, vol = 0.12) {
  const n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  src.buffer = buf;
  g.gain.setValueAtTime(vol, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(g).connect(master);
  src.start(start);
}

// Música original: 40 colcheias a 120 bpm = 10 s.
const LEAD = [0, 3, 7, 12, 7, 3, 5, 8, 12, 15, 12, 8, 7, 3, 0, 3];
const BASS = [-12, -12, -9, -9, -5, -5, -9, -9];
export function playMusic(t0) {
  const step = ROUND_SECONDS / 40;
  for (let i = 0; i < 40; i++) {
    const t = t0 + i * step;
    const n = LEAD[i % LEAD.length] + (i >= 24 && i < 32 ? 2 : 0);
    tone(hz(n + 12), t, step * 0.8, { type: 'square', vol: 0.045 });
    if (i % 2 === 0) tone(hz(BASS[(i / 2) % BASS.length]), t, step * 1.8, { type: 'triangle', vol: 0.11 });
  }
}

// Três batidas (0, 0,5 e 1,0 s) nos 1,5 s finais.
export function playShake(t0) {
  for (let i = 0; i < 3; i++) {
    tone(110, t0 + i * 0.5, 0.18, { type: 'triangle', vol: 0.2, to: 60 });
    noise(t0 + i * 0.5, 0.06, 0.08);
  }
}

export function playReveal(win) {
  const t = ctx.currentTime + 0.02;
  if (win) [0, 4, 7, 12].forEach((s, i) => tone(hz(s + 12), t + i * 0.07, 0.12));
  else [7, 4, 0].forEach((s, i) => tone(hz(s), t + i * 0.1, 0.14, { type: 'sawtooth', vol: 0.06 }));
}

export function playLose() {
  const t = ctx.currentTime + 0.02;
  [12, 10, 8, 5, 3, 0, -4].forEach((s, i) =>
    tone(hz(s), t + i * 0.3, 0.28, { type: 'sawtooth', vol: 0.06 }));
}

export function playGameOver() {
  const t = ctx.currentTime + 0.02;
  [0, -3, -5, -12].forEach((s, i) => tone(hz(s), t + i * 0.55, 0.5, { type: 'triangle', vol: 0.15 }));
}

export function playWin() {
  const t = ctx.currentTime + 0.02;
  [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => tone(hz(s + 12), t + i * 0.12, 0.16));
}

export function playBlip() {
  tone(880, ctx.currentTime, 0.04, { vol: 0.05 });
}
