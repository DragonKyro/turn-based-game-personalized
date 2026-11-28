// Tiny WebAudio synth: every sound effect is a few oscillator / noise blips,
// so there are no audio files to download. The context is created on the
// first user gesture (browsers block audio before that).

import { usePrefs } from '@/store/prefsStore';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;

export function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function masterOut(): GainNode | null {
  audio();
  return master;
}

function noise(c: AudioContext): AudioBuffer {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

interface Tone {
  f: number;
  to?: number;
  t?: number;
  d: number;
  type?: OscillatorType;
  v?: number;
}

function tone(c: AudioContext, out: AudioNode, { f, to, t = 0, d, type = 'square', v = 0.2 }: Tone) {
  const o = c.createOscillator();
  const g = c.createGain();
  const at = c.currentTime + t;
  o.type = type;
  o.frequency.setValueAtTime(f, at);
  if (to) o.frequency.exponentialRampToValueAtTime(to, at + d);
  g.gain.setValueAtTime(v, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + d);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + d + 0.02);
}

function hiss(c: AudioContext, out: AudioNode, t: number, d: number, v: number, freq = 1200) {
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  const g = c.createGain();
  const at = c.currentTime + t;
  g.gain.setValueAtTime(v, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + d);
  src.connect(f).connect(g).connect(out);
  src.start(at);
  src.stop(at + d + 0.02);
}

export type Sfx =
  | 'tick'
  | 'select'
  | 'back'
  | 'step'
  | 'hit'
  | 'crit'
  | 'miss'
  | 'death'
  | 'heal'
  | 'exp'
  | 'levelup'
  | 'phase'
  | 'phase_enemy'
  | 'victory'
  | 'chest'
  | 'rally'
  | 'burn'
  | 'text'
  | 'magic';

export function sfx(name: Sfx): void {
  const vol = usePrefs.getState().sfx;
  if (vol <= 0) return;
  const c = audio();
  if (!c || !master) return;
  const out = c.createGain();
  out.gain.value = vol * 0.6;
  out.connect(master);
  switch (name) {
    case 'tick':
      tone(c, out, { f: 880, d: 0.04, v: 0.08 });
      break;
    case 'text':
      tone(c, out, { f: 660, d: 0.02, v: 0.03, type: 'triangle' });
      break;
    case 'select':
      tone(c, out, { f: 660, d: 0.05, v: 0.1 });
      tone(c, out, { f: 990, t: 0.05, d: 0.06, v: 0.1 });
      break;
    case 'back':
      tone(c, out, { f: 520, to: 330, d: 0.08, v: 0.08 });
      break;
    case 'step':
      hiss(c, out, 0, 0.05, 0.12, 500);
      break;
    case 'hit':
      hiss(c, out, 0, 0.12, 0.5, 900);
      tone(c, out, { f: 180, to: 60, d: 0.14, v: 0.3, type: 'square' });
      break;
    case 'crit':
      hiss(c, out, 0, 0.25, 0.6, 1400);
      tone(c, out, { f: 1200, to: 200, d: 0.25, v: 0.25, type: 'sawtooth' });
      tone(c, out, { f: 120, to: 40, d: 0.3, v: 0.35 });
      break;
    case 'miss':
      hiss(c, out, 0, 0.16, 0.18, 3000);
      break;
    case 'death':
      tone(c, out, { f: 400, to: 60, d: 0.5, v: 0.2, type: 'triangle' });
      break;
    case 'heal':
      [523, 659, 784, 1046].forEach((f, i) => tone(c, out, { f, t: i * 0.06, d: 0.2, v: 0.08, type: 'triangle' }));
      break;
    case 'magic':
      tone(c, out, { f: 300, to: 1200, d: 0.3, v: 0.12, type: 'sine' });
      hiss(c, out, 0.1, 0.25, 0.2, 2400);
      break;
    case 'exp':
      tone(c, out, { f: 440, to: 880, d: 0.6, v: 0.05, type: 'triangle' });
      break;
    case 'levelup':
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(c, out, { f, t: i * 0.09, d: 0.25, v: 0.12 }));
      break;
    case 'phase':
      tone(c, out, { f: 392, d: 0.15, v: 0.1 });
      tone(c, out, { f: 523, t: 0.15, d: 0.25, v: 0.1 });
      break;
    case 'phase_enemy':
      tone(c, out, { f: 330, d: 0.15, v: 0.1 });
      tone(c, out, { f: 247, t: 0.15, d: 0.3, v: 0.1 });
      break;
    case 'victory':
      [392, 523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(c, out, { f, t: i * 0.12, d: 0.3, v: 0.11 }));
      break;
    case 'chest':
      tone(c, out, { f: 784, d: 0.08, v: 0.1 });
      tone(c, out, { f: 1175, t: 0.08, d: 0.2, v: 0.1 });
      break;
    case 'rally':
      [262, 330, 392, 523].forEach((f, i) => tone(c, out, { f, t: i * 0.05, d: 0.35, v: 0.08, type: 'sawtooth' }));
      break;
    case 'burn':
      hiss(c, out, 0, 0.6, 0.3, 600);
      break;
  }
}
