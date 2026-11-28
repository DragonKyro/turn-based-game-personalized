// The synced save: three campaign slots. A battle in progress is device-only
// (see battleStore). Bump SAVE_VERSION and extend normalize() when the shape changes.

import { create } from 'zustand';
import type { Campaign } from '@/game/types';
import { readJson, writeJson } from './storage';

export const SAVE_VERSION = 1;
export const SLOT_COUNT = 3;

export interface SaveDoc {
  version: number;
  updatedAt: number;
  slots: (Campaign | null)[];
  /** Endings seen on any slot (for the title screen). */
  endings: string[];
}

const KEY = 'save';

function blank(): SaveDoc {
  return { version: SAVE_VERSION, updatedAt: 0, slots: Array(SLOT_COUNT).fill(null), endings: [] };
}

function normalizeCampaign(c: Campaign): Campaign {
  return {
    ...c,
    flags: c.flags ?? {},
    trust: Object.assign({ crown: 0, thorn: 0, clans: 0 }, c.trust),
    fallen: c.fallen ?? [],
    departed: c.departed ?? [],
    convoy: c.convoy ?? [],
    supports: c.supports ?? {},
    talesDone: c.talesDone ?? [],
    journal: c.journal ?? [],
    completed: c.completed ?? [],
  };
}

export function normalize(raw: unknown): SaveDoc {
  const d = (raw ?? {}) as Partial<SaveDoc>;
  const slots = Array.from({ length: SLOT_COUNT }, (_, i) => {
    const s = d.slots?.[i];
    return s ? normalizeCampaign(s) : null;
  });
  return { version: SAVE_VERSION, updatedAt: d.updatedAt ?? 0, slots, endings: d.endings ?? [] };
}

interface SaveState {
  doc: SaveDoc;
  /** Slot currently being played. */
  active: number | null;
}

export const useSave = create<SaveState>(() => ({ doc: normalize(readJson(KEY, blank())), active: null }));

type Listener = (doc: SaveDoc, touched: boolean) => void;
const listeners: Listener[] = [];
export function onSaveChange(fn: Listener): void {
  listeners.push(fn);
}

function commit(doc: SaveDoc, touched = true): void {
  writeJson(KEY, doc);
  useSave.setState({ doc });
  for (const l of listeners) l(doc, touched);
}

export function getSaveDoc(): SaveDoc {
  return useSave.getState().doc;
}

export function importSaveDoc(raw: unknown): void {
  commit(normalize(raw), false);
}

export function hasProgress(doc: SaveDoc): boolean {
  return doc.slots.some((s) => s && (s.completed.length > 0 || s.playMs > 60000));
}

export function summarize(doc: SaveDoc) {
  const live = doc.slots.filter(Boolean) as Campaign[];
  return {
    slots: live.length,
    chapters: Math.max(0, ...live.map((c) => c.completed.length)),
    updatedAt: doc.updatedAt,
  };
}

export function setActiveSlot(i: number | null): void {
  useSave.setState({ active: i });
}

export function activeCampaign(): Campaign | null {
  const { doc, active } = useSave.getState();
  return active === null ? null : doc.slots[active];
}

/** Replace the active campaign (always pass a fresh object). */
export function saveCampaign(c: Campaign): void {
  const { doc, active } = useSave.getState();
  if (active === null) return;
  const slots = doc.slots.slice();
  slots[active] = { ...c, updatedAt: Date.now() };
  commit({ ...doc, slots, updatedAt: Date.now() });
}

/** Mutate a copy of the active campaign and save it. */
export function updateCampaign(fn: (c: Campaign) => void): Campaign | null {
  const cur = activeCampaign();
  if (!cur) return null;
  const copy = JSON.parse(JSON.stringify(cur)) as Campaign;
  fn(copy);
  saveCampaign(copy);
  return copy;
}

export function writeSlot(i: number, c: Campaign | null): void {
  const doc = getSaveDoc();
  const slots = doc.slots.slice();
  slots[i] = c;
  commit({ ...doc, slots, updatedAt: Date.now() });
}

export function markEnding(id: string): void {
  const doc = getSaveDoc();
  if (doc.endings.includes(id)) return;
  commit({ ...doc, endings: [...doc.endings, id], updatedAt: Date.now() });
}
