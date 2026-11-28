// Device-only settings.

import { create } from 'zustand';
import { readJson, writeJson } from './storage';

export interface Prefs {
  /** Full battle scenes, quick on-map lunges, or no animation. */
  battleAnims: 'full' | 'map' | 'off';
  /** Unit movement / enemy phase speed. */
  speed: 'normal' | 'fast';
  textSpeed: 'slow' | 'normal' | 'fast' | 'instant';
  music: number;
  sfx: number;
  showGrid: boolean;
  hpBars: boolean;
  /** End the player phase automatically when every unit has acted. */
  autoEnd: boolean;
  /** Idle map animation (units breathing, cursor). Off = fully static map. */
  idleAnim: boolean;
}

const DEFAULTS: Prefs = {
  battleAnims: 'full',
  speed: 'normal',
  textSpeed: 'normal',
  music: 0.5,
  sfx: 0.7,
  showGrid: true,
  hpBars: true,
  autoEnd: true,
  idleAnim: true,
};

export const usePrefs = create<Prefs>(() => ({ ...DEFAULTS, ...readJson<Partial<Prefs>>('prefs', {}) }));

export function setPrefs(p: Partial<Prefs>): void {
  usePrefs.setState(p);
  writeJson('prefs', usePrefs.getState());
}
