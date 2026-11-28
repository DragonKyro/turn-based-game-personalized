import { getClass } from './data/classes';
import { getItem } from './data/items';
import { TERRAIN } from './data/terrain';
import { pairKey } from './cond';
import { RANK_ORDER, STAT_KEYS, type BattleState, type BUnit, type ItemDef, type Stats, type Team, type UnitData } from './types';

export const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function friendly(a: Team, b: Team): boolean {
  if (a === b) return true;
  return (a === 'player' && b === 'ally') || (a === 'ally' && b === 'player');
}

export const hostile = (a: Team, b: Team) => !friendly(a, b);

export function hasSkill(u: UnitData, id: string): boolean {
  return u.skills.includes(id) || getClass(u.classId).skills.includes(id);
}

export function allSkills(u: UnitData): string[] {
  return [...new Set([...getClass(u.classId).skills, ...u.skills])];
}

/** Arts a unit can use: its class art plus personal arts (stored in skills as "art:<id>"). */
export function unitArts(u: UnitData): string[] {
  const c = getClass(u.classId);
  const personal = u.skills.filter((s) => s.startsWith('art:')).map((s) => s.slice(4));
  return [...new Set([...(c.art ? [c.art] : []), ...personal])];
}

export function canWield(u: UnitData, item: ItemDef): boolean {
  if (item.kind !== 'weapon' && item.kind !== 'staff') return false;
  if (item.personal && item.personal !== u.charId) return false;
  const rank = getClass(u.classId).weapons[item.wtype!];
  if (!rank) return false;
  if (item.personal) return true;
  return RANK_ORDER.indexOf(rank) >= RANK_ORDER.indexOf(item.rank ?? 'E');
}

/** Index of the equipped weapon (first wieldable attack weapon in the list), or -1. */
export function equippedIndex(u: UnitData): number {
  return u.items.findIndex((s) => {
    const it = getItem(s.id);
    return it.kind === 'weapon' && canWield(u, it);
  });
}

export function equippedWeapon(u: UnitData): ItemDef | null {
  const i = equippedIndex(u);
  return i < 0 ? null : getItem(u.items[i].id);
}

export function weaponIndices(u: UnitData): number[] {
  return u.items.map((s, i) => [s, i] as const).filter(([s]) => {
    const it = getItem(s.id);
    return it.kind === 'weapon' && canWield(u, it);
  }).map(([, i]) => i);
}

export function staffIndices(u: UnitData): number[] {
  return u.items.map((s, i) => [s, i] as const).filter(([s]) => {
    const it = getItem(s.id);
    return it.kind === 'staff' && canWield(u, it);
  }).map(([, i]) => i);
}

/** Move a weapon to the front of the list (equip it). */
export function equip(u: UnitData, index: number): void {
  if (index <= 0 || index >= u.items.length) return;
  const [it] = u.items.splice(index, 1);
  u.items.unshift(it);
}

/** Base stats + accessory + buffs (no positional effects). */
export function effStats(u: UnitData | BUnit): Stats {
  const out = { ...u.stats };
  if (u.accessory) {
    const b = getItem(u.accessory).bonus;
    if (b) for (const k of STAT_KEYS) out[k] += b[k] ?? 0;
  }
  const w = equippedWeapon(u);
  if (w?.bonus) for (const k of STAT_KEYS) out[k] += w.bonus[k] ?? 0;
  if ('buffs' in u) for (const b of u.buffs) for (const k of STAT_KEYS) out[k] += b.stats[k] ?? 0;
  return out;
}

export function maxHp(u: UnitData): number {
  return u.stats.hp;
}

export function movOf(u: UnitData): number {
  const c = getClass(u.classId);
  const acc = u.accessory ? getItem(u.accessory).bonus?.mov ?? 0 : 0;
  return c.mov + acc;
}

export function attackSpeed(u: UnitData, w: ItemDef | null, st = effStats(u)): number {
  const con = getClass(u.classId).con;
  return st.spd - Math.max(0, (w?.wt ?? 0) - con);
}

export function terrainAt(s: BattleState, x: number, y: number) {
  return TERRAIN[s.terrain[y][x]];
}

export function unitAt(s: BattleState, x: number, y: number): BUnit | undefined {
  return s.units.find((u) => !u.dead && !u.gone && u.x === x && u.y === y);
}

export function liveUnits(s: BattleState): BUnit[] {
  return s.units.filter((u) => !u.dead && !u.gone);
}

export interface Aura {
  hit: number;
  avo: number;
  crit: number;
  def: number;
  res: number;
  /** Which effects apply, for the unit panel. */
  sources: string[];
}

/** Positional bonuses: command auras, guardians, wards, supports. */
export function auraFor(s: BattleState, u: BUnit, at: { x: number; y: number } = u): Aura {
  const a: Aura = { hit: 0, avo: 0, crit: 0, def: 0, res: 0, sources: [] };
  let commanded = false;
  let ward = false;
  let guard = false;
  let wall = false;
  let adjacentAlly = false;
  for (const o of liveUnits(s)) {
    if (o.uid === u.uid || !friendly(o.team, u.team)) continue;
    const d = dist(o, at);
    if (d === 1) adjacentAlly = true;
    if (!commanded && o.aura && hasSkill(o, 'command') && d <= o.aura) commanded = true;
    if (!ward && hasSkill(o, 'thornward') && d <= 2) ward = true;
    if (!guard && hasSkill(o, 'guardian') && d === 1) guard = true;
    if (!wall && hasSkill(o, 'shieldwall') && d === 1) wall = true;
    if (u.charId && o.charId && d <= 3 && u.team === 'player') {
      const pk = pairKey(u.charId, o.charId);
      const rank = supportRankOf(s, pk);
      if (rank > 0) {
        a.hit += 5 * rank;
        a.avo += 5 * rank;
        a.crit += 2 * rank;
        a.sources.push(`Support ${'CBA'[rank - 1]} with ${o.name}`);
      }
    }
  }
  if (commanded) {
    a.hit += 10;
    a.avo += 10;
    a.sources.push('Command');
  }
  if (ward) {
    a.res += 3;
    a.sources.push('Thornward');
  }
  if (guard) {
    a.def += 2;
    a.sources.push('Guardian');
  }
  if (wall) {
    a.def += 2;
    a.res += 2;
    a.sources.push('Shieldwall');
  }
  if (adjacentAlly && hasSkill(u, 'steadfast')) {
    a.def += 2;
    a.avo += 10;
    a.sources.push('Steadfast');
  }
  if (!adjacentAlly && hasSkill(u, 'duelist')) {
    a.avo += 15;
    a.sources.push('Duelist');
  }
  if (hasSkill(u, 'old_wolf') && u.hp * 2 < maxHp(u)) {
    a.hit += 10;
    a.avo += 10;
    a.sources.push('Old Wolf');
  }
  return a;
}

export function supportRankOf(s: BattleState, pk: string): number {
  return s.supportRanks[pk] ?? 0;
}

/** Generic enemy stats: class base + average growth per level (deterministic). */
export function genericStats(classId: string, level: number): Stats {
  const c = getClass(classId);
  const magical = Object.keys(c.weapons).some((w) => ['tome', 'light', 'hex', 'staff'].includes(w)) && !Object.keys(c.weapons).some((w) => ['sword', 'lance', 'axe', 'bow', 'fang'].includes(w));
  const personal: Stats = { hp: 65, str: magical ? 0 : 40, mag: magical ? 40 : 0, skl: 35, spd: 30, lck: 20, def: 22, res: magical ? 25 : 12 };
  const out = { ...c.base };
  for (const k of STAT_KEYS) {
    const g = Math.max(0, personal[k] + c.growth[k]);
    out[k] = Math.min(c.caps[k], c.base[k] + Math.floor(((level - 1) * g) / 100));
  }
  return out;
}

export function levelLabel(u: UnitData): string {
  return `${getClass(u.classId).name} · Lv ${u.level}`;
}
