// The battle in progress. Mutated in place by game/battle.ts; `version` bumps
// tell React to re-render the HUD. Suspended to localStorage after every
// action so closing the tab never loses a fight (device-only, never synced).

import { create } from 'zustand';
import type { BattleState } from '@/game/types';
import { readJson, removeKey, writeJson } from './storage';

interface BattleStore {
  state: BattleState | null;
  slot: number | null;
  version: number;
}

export const useBattle = create<BattleStore>(() => ({ state: null, slot: null, version: 0 }));

const key = (slot: number) => `battle.${slot}`;

export function setBattle(state: BattleState | null, slot: number | null): void {
  useBattle.setState({ state, slot, version: useBattle.getState().version + 1 });
  if (state && slot !== null) writeJson(key(slot), state);
}

/** Call after mutating the battle state. */
export function touchBattle(persist = true): void {
  const { state, slot, version } = useBattle.getState();
  useBattle.setState({ version: version + 1 });
  if (persist && state && slot !== null) writeJson(key(slot), state);
}

export function loadSuspended(slot: number): BattleState | null {
  return readJson<BattleState | null>(key(slot), null);
}

export function clearSuspended(slot: number): void {
  removeKey(key(slot));
}
