import { getClass } from './data/classes';
import { CHARACTERS } from './data/characters';
import { getItem } from './data/items';
import { nextRandom, type RngHolder } from './rng';
import { STAT_KEYS, type Route, type Stats, type UnitData } from './types';

export const LEVEL_CAP = 20;
export const PROMOTE_LEVEL = 10;

export interface LevelUp {
  uid: string;
  name: string;
  classId: string;
  level: number;
  before: Stats;
  gains: Partial<Stats>;
}

export function growthsOf(u: UnitData): Stats {
  const c = getClass(u.classId);
  const out = { ...u.growths };
  for (const k of STAT_KEYS) out[k] = Math.max(0, u.growths[k] + c.growth[k]);
  return out;
}

/** Roll one level. Each stat rises with its growth chance (over 100% can give +2). Never an empty level. */
export function rollLevel(rng: RngHolder, u: UnitData): LevelUp {
  const c = getClass(u.classId);
  const g = growthsOf(u);
  const before = { ...u.stats };
  const gains: Partial<Stats> = {};
  for (const k of STAT_KEYS) {
    if (u.stats[k] >= c.caps[k]) continue;
    let n = Math.floor(g[k] / 100);
    if (nextRandom(rng) * 100 < g[k] % 100) n++;
    n = Math.min(n, c.caps[k] - u.stats[k]);
    if (n > 0) gains[k] = n;
  }
  if (Object.keys(gains).length === 0) {
    // Pity: the highest-growth stat that isn't capped.
    const best = [...STAT_KEYS].filter((k) => u.stats[k] < c.caps[k]).sort((a, b) => g[b] - g[a])[0];
    if (best) gains[best] = 1;
  }
  for (const k of STAT_KEYS) u.stats[k] += gains[k] ?? 0;
  u.level++;
  return { uid: u.uid, name: u.name, classId: u.classId, level: u.level, before, gains };
}

/** Add EXP; returns level-ups (at most one per 100 EXP). */
export function gainExp(rng: RngHolder, u: UnitData, amount: number): LevelUp[] {
  const ups: LevelUp[] = [];
  if (u.level >= LEVEL_CAP) {
    u.exp = 0;
    return ups;
  }
  u.exp += amount;
  while (u.exp >= 100 && u.level < LEVEL_CAP) {
    u.exp -= 100;
    ups.push(rollLevel(rng, u));
  }
  if (u.level >= LEVEL_CAP) u.exp = 0;
  return ups;
}

export function promotionOptions(u: UnitData, route: Route): string[] {
  const c = getClass(u.classId);
  if (c.tier !== 1 || u.level < PROMOTE_LEVEL) return [];
  return (c.promotes ?? []).filter((id) => {
    const p = getClass(id);
    return !p.route || p.route === route || route === 'common';
  }).filter((id) => {
    // On the common route Rowan can't promote yet: his promotion is the route choice.
    const p = getClass(id);
    return !(p.route && route === 'common');
  });
}

/** Promote: new class, level 1, stats raised to at least the new class base (min +1 HP, +1 to three key stats). */
export function promote(u: UnitData, classId: string): Partial<Stats> {
  const from = getClass(u.classId);
  const to = getClass(classId);
  const gains: Partial<Stats> = {};
  for (const k of STAT_KEYS) {
    const d = Math.max(to.base[k] - from.base[k], k === 'hp' ? 2 : 0);
    const n = Math.min(d, to.caps[k] - u.stats[k]);
    if (n > 0) {
      u.stats[k] += n;
      gains[k] = n;
    }
  }
  u.classId = classId;
  u.level = 1;
  u.exp = 0;
  return gains;
}

let uidCounter = 0;
export function newUid(prefix: string): string {
  uidCounter = (uidCounter + 1) % 1e6;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter.toString(36)}`;
}

/** A fresh roster entry for a character, at their join level. */
export function unitFromCharacter(charId: string): UnitData {
  const c = CHARACTERS[charId];
  if (!c) throw new Error(`Unknown character ${charId}`);
  return {
    uid: `c-${charId}`,
    charId,
    name: c.name,
    classId: c.classId,
    level: c.level,
    exp: 0,
    stats: { ...c.stats },
    growths: { ...c.growths },
    items: c.items.map((id) => ({ id })).map((s) => withUses(s)),
    accessory: c.accessory ?? null,
    skills: [...c.skills, ...(c.arts ?? []).map((a) => `art:${a}`)],
    kills: 0,
    battles: 0,
  };
}

export function withUses(s: { id: string; uses?: number }) {
  const it = getItem(s.id);
  return it.uses && s.uses === undefined ? { id: s.id, uses: it.uses } : s;
}
