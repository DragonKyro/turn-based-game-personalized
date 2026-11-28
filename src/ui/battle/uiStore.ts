// Battle UI state (React-facing). The canvas renderer reads overlays directly
// and is not driven by React renders.

import { create } from 'zustand';
import type { ActionId, AttackResult, ExpGain } from '@/game/battle';
import type { Forecast } from '@/game/combat';
import type { BUnit, Team } from '@/game/types';

export type Mode = 'idle' | 'selected' | 'menu' | 'target' | 'staff' | 'pick' | 'arts' | 'items' | 'trade' | 'canto' | 'busy';

/** Generic "pick a unit" step (talk, song, steal, trade partner, staff target). */
export interface PickState {
  action: 'talk' | 'song' | 'steal' | 'trade' | 'staff';
  uids: string[];
  idx: number;
  staffIndex?: number;
}

export type Overlay =
  | { kind: 'scene'; script: string; resolve: () => void }
  | { kind: 'quote'; cast?: string; name: string; text: string; resolve: () => void }
  | { kind: 'levelup'; gain: ExpGain; resolve: () => void }
  | { kind: 'combat'; result: AttackResult; attacker: BUnit; defender: BUnit; hpBefore: [number, number]; resolve: () => void };

export interface BattleUi {
  mode: Mode;
  sel: string | null;
  origin: [number, number] | null;
  hover: [number, number] | null;
  menu: ActionId[];
  targets: string[];
  targetIdx: number;
  weaponIndex: number;
  artId: string | null;
  forecast: Forecast | null;
  pick: PickState | null;
  inspect: string | null;
  danger: boolean;
  banner: { team: Team; turn: number; key: number } | null;
  toasts: { id: number; text: string }[];
  overlay: Overlay | null;
  exp: { name: string; from: number; to: number; key: number } | null;
  /** Bumped whenever the canvas moves so menus re-anchor. */
  camKey: number;
  paused: boolean;
}

export const initialUi = (): BattleUi => ({
  mode: 'idle',
  sel: null,
  origin: null,
  hover: null,
  menu: [],
  targets: [],
  targetIdx: 0,
  weaponIndex: 0,
  artId: null,
  forecast: null,
  pick: null,
  inspect: null,
  danger: false,
  banner: null,
  toasts: [],
  overlay: null,
  exp: null,
  camKey: 0,
  paused: false,
});

export const useBattleUi = create<BattleUi>(() => initialUi());

export const setUi = (p: Partial<BattleUi>) => useBattleUi.setState(p);

let toastId = 0;
export function toast(text: string): void {
  const id = ++toastId;
  useBattleUi.setState((s) => ({ toasts: [...s.toasts, { id, text }] }));
  setTimeout(() => useBattleUi.setState((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 2600);
}

type DistOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export function showOverlay(o: DistOmit<Overlay, 'resolve'>): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      useBattleUi.setState({ overlay: null });
      resolve();
    };
    useBattleUi.setState({ overlay: { ...o, resolve: done } as unknown as Overlay });
  });
}
