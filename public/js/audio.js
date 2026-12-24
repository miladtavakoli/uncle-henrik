/* All sound is synthesised: short effects and one original 6/8 loop. */
import { G, S } from './state.js';

let ctx;
let bus;
let musicAt = 0;
let musicStep = 0;

export function unlockAudio() {
  if (!ctx) {
    try {
      ctx = new AudioContext();
    } catch {
      return;
    }
    bus = ctx.createGain();
    bus.connect(ctx.destination);
    syncVolume();
    setInterval(music, 200);
  }
  ctx.resume().catch(() => {});
}
export function syncVolume() {
  if (bus) bus.gain.value = S.snd ? 0.5 : 0;
}

function tone(freq, at, length, volume, type = 'triangle', slideTo) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(bus);
  osc.start(at);
  osc.stop(at + length + 0.02);
}
const chord = (freqs, gap, length, volume, type) => freqs.forEach((f, i) => tone(f, ctx.currentTime + i * gap, length, volume, type));

const SFX = {
  clink: () => chord([1900, 2600], 0.05, 0.18, 0.12, 'sine'),
  coin: () => chord([990, 1480], 0.08, 0.25, 0.12, 'square'),
  fire: () => tone(120, ctx.currentTime, 0.3, 0.3, 'sawtooth', 60),
  no: () => tone(180, ctx.currentTime, 0.18, 0.18, 'square', 110),
  ring: () => chord([1000, 1250, 1000, 1250, 1000, 1250, 1000, 1250], 0.05, 0.06, 0.1, 'square'),
  gold: () => chord([784, 988, 1319], 0.07, 0.3, 0.14),
  hen: () => chord([330, 440, 554, 659, 880], 0.09, 0.35, 0.2, 'sawtooth'),
};
export const play = (name) => {
  if (ctx && S.snd) SFX[name]();
};

/* A harmonic minor: plucked lead over a drone, MIDI notes, 0 is a rest. */
const LEAD = [
  69, 0, 72, 71, 69, 68, 69, 0, 64, 0, 0, 0, 72, 0, 74, 76, 74, 72, 71, 0, 68, 0, 0, 0, 76, 0, 77, 76, 74, 72, 74, 0, 71, 0, 0, 0, 72, 71, 69, 68, 71, 69, 69,
  0, 0, 0, 64, 0,
];
const BASS = [45, 40, 45, 40, 41, 43, 40, 45];
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
function music() {
  if (!G.run || !S.snd) return;
  const step = S.hen.on > 0 ? 0.13 : 0.21;
  if (musicAt < ctx.currentTime) musicAt = ctx.currentTime + 0.05;
  while (musicAt < ctx.currentTime + 0.45) {
    const m = LEAD[musicStep % LEAD.length];
    if (m) tone(hz(m), musicAt, 0.5, 0.07);
    if (musicStep % 6 === 0) tone(hz(BASS[(musicStep / 6) % BASS.length]), musicAt, 0.7, 0.13);
    if (musicStep % 6 === 3) tone(hz(57), musicAt, 0.2, 0.04);
    musicStep++;
    musicAt += step;
  }
}
