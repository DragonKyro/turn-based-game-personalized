// Procedural chiptune-ish music: each track is a short chord progression
// with a bass line, an arpeggio and a sparse melody, scheduled a little ahead
// on the audio clock. Cheap: a handful of oscillators per beat.

import { usePrefs } from '@/store/prefsStore';
import { audio, masterOut } from './sfx';

interface Track {
  bpm: number;
  /** Chord roots as semitones from A3 (220 Hz), one per bar. */
  bars: number[][];
  lead?: (number | null)[];
  wave: OscillatorType;
  arp: boolean;
  dark?: boolean;
}

// Chords: arrays of semitone offsets from A3.
const Am = [0, 3, 7];
const F = [-4, 0, 3];
const C = [3, 7, 10];
const G = [-2, 2, 5];
const Dm = [5, 8, 12];
const E = [7, 11, 14];
const Em = [7, 10, 14];

const TRACKS: Record<string, Track> = {
  title: { bpm: 72, bars: [Am, F, C, G, Am, F, E, E], lead: [12, null, 15, 14, 12, null, 10, null, 8, null, 10, 12, 11, null, null, null], wave: 'triangle', arp: true },
  camp: { bpm: 88, bars: [C, G, Am, F, C, G, F, G], lead: [15, 14, 12, 10, 12, null, 10, 7, 8, 10, 12, null, 10, null, null, null], wave: 'triangle', arp: true },
  battle: { bpm: 132, bars: [Am, Am, F, G, Am, Am, Dm, E], lead: [12, 12, 15, 12, 17, 15, 14, 12, 10, 12, 14, 10, 11, null, 14, null], wave: 'square', arp: true },
  tension: { bpm: 96, bars: [Am, Dm, Am, E, Am, Dm, F, E], lead: [null, 12, null, 13, null, 12, null, 11], wave: 'sawtooth', arp: false, dark: true },
  sorrow: { bpm: 64, bars: [Am, F, Dm, E, Am, F, G, Em], lead: [12, null, 10, null, 8, null, 7, null, 8, 10, 12, null, 11, null, null, null], wave: 'sine', arp: true },
  boss: { bpm: 144, bars: [Am, Am, Dm, Dm, F, E, Am, E], lead: [12, 15, 12, 18, 17, 15, 13, 12, 11, 14, 17, 14, 11, null, null, null], wave: 'sawtooth', arp: true, dark: true },
};

let current: string | null = null;
let timer = 0;
let bus: GainNode | null = null;
let nextTime = 0;
let step = 0;

const hz = (semi: number) => 220 * Math.pow(2, semi / 12);

function note(c: AudioContext, out: AudioNode, f: number, at: number, d: number, type: OscillatorType, v: number) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(v, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + d);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + d + 0.05);
}

function schedule(): void {
  const c = audio();
  if (!c || !bus || !current) return;
  const tr = TRACKS[current];
  const eighth = 60 / tr.bpm / 2;
  while (nextTime < c.currentTime + 0.4) {
    const bar = Math.floor(step / 8) % tr.bars.length;
    const chord = tr.bars[bar];
    const inBar = step % 8;
    if (inBar === 0 || inBar === 4) note(c, bus, hz(chord[0] - 12), nextTime, eighth * 3.5, 'triangle', 0.22);
    if (tr.arp) note(c, bus, hz(chord[inBar % 3] + (inBar >= 4 ? 12 : 0)), nextTime, eighth * 0.9, tr.wave, tr.dark ? 0.035 : 0.045);
    else if (inBar === 0) for (const n of chord) note(c, bus, hz(n), nextTime, eighth * 7.5, tr.wave, 0.025);
    if (tr.lead) {
      const ln = tr.lead[step % tr.lead.length];
      if (ln !== null && ln !== undefined && step % 2 === 0) note(c, bus, hz(ln), nextTime, eighth * 1.8, 'square', 0.04);
    }
    nextTime += eighth;
    step++;
  }
}

export function playMusic(id: string | null): void {
  if (id === current) return;
  stopMusic();
  if (!id || !TRACKS[id]) return;
  const vol = usePrefs.getState().music;
  const c = audio();
  const m = masterOut();
  if (!c || !m || vol <= 0) {
    current = id;
    return;
  }
  bus = c.createGain();
  bus.gain.value = vol * 0.5;
  bus.connect(m);
  current = id;
  step = 0;
  nextTime = c.currentTime + 0.05;
  schedule();
  timer = window.setInterval(schedule, 150);
}

export function stopMusic(): void {
  clearInterval(timer);
  if (bus) {
    const b = bus;
    const c = audio();
    if (c) b.gain.linearRampToValueAtTime(0, c.currentTime + 0.3);
    setTimeout(() => b.disconnect(), 400);
  }
  bus = null;
  current = null;
}

export function setMusicVolume(v: number): void {
  if (bus) bus.gain.value = v * 0.5;
  else if (current && v > 0) {
    const id = current;
    current = null;
    playMusic(id);
  }
}

export const currentMusic = () => current;
