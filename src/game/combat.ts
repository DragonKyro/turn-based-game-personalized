// Combat math. `forecast` is pure; `resolveCombat` rolls the dice and changes HP.
//
// Damage = (Str or Mag) + Mt (×2 if effective) ± triangle − (Def or Res + terrain Def)
// Hit    = Wpn hit + Skl×2 + Lck/2 ± 15 triangle + command/support − (AS×2 + Lck + terrain Avo)
// Crit   = Wpn crit + Skl/2 + class bonus − foe Lck
// AS     = Spd − max(0, Wt − Con); doubling at AS ≥ foe AS + 4. Two-roll hit (displayed hit is the average of 2 rolls).

import { getClass } from './data/classes';
import { getItem } from './data/items';
import { ARTS, type ArtDef } from './data/skills';
import { rollChance, rollHit, type RngHolder } from './rng';
import { attackSpeed, auraFor, dist, effStats, equippedIndex, hasSkill, maxHp, terrainAt } from './stats';
import { weaponRange } from './pathing';
import type { BattleState, BUnit, ItemDef, Stats, WeaponType } from './types';

export interface Side {
  uid: string;
  name: string;
  weapon: ItemDef | null;
  weaponIndex: number;
  canStrike: boolean;
  dmg: number;
  hit: number;
  crit: number;
  /** Strikes per round: 1, 2 (doubles) — brave doubles this again. */
  count: number;
  brave: boolean;
  effective: boolean;
  /** +1 advantage, -1 disadvantage. */
  triangle: number;
  as: number;
  hp: number;
  maxHp: number;
  magic: boolean;
}

export interface Forecast {
  atk: Side;
  def: Side;
  art?: ArtDef;
  range: number;
}

const TRIANGLE: Partial<Record<WeaponType, WeaponType>> = { sword: 'axe', axe: 'lance', lance: 'sword' };

export function triangleOf(a: ItemDef | null, b: ItemDef | null): number {
  if (!a?.wtype || !b?.wtype) return 0;
  if (TRIANGLE[a.wtype] === b.wtype) return 1;
  if (TRIANGLE[b.wtype] === a.wtype) return -1;
  return 0;
}

interface Pos {
  x: number;
  y: number;
}

function situationalStats(s: BattleState, u: BUnit, pos: Pos, attacking: boolean, range: number): Stats {
  const st = effStats(u);
  if (attacking && hasSkill(u, 'quick_wings')) st.spd += 3;
  if (hasSkill(u, 'unbowed')) st.str += Math.min(8, Math.floor((maxHp(u) - u.hp) / 4));
  if (hasSkill(u, 'wyrdblood')) {
    const t = s.terrain[pos.y][pos.x];
    if (t === 'blight' || t === 'forest') st.mag += 2;
  }
  if (attacking && range >= 2 && hasSkill(u, 'arcane_focus')) st.mag += 2;
  if (hasSkill(u, 'iron_vow') && s.phase !== u.team) st.def += 3;
  return st;
}

function terrainBonus(s: BattleState, u: BUnit, pos: Pos) {
  if (getClass(u.classId).moveType === 'flier') return { def: 0, avo: 0 };
  const t = terrainAt(s, pos.x, pos.y);
  return { def: t.def, avo: t.avo };
}

function isEffective(me: BUnit, w: ItemDef | null, foe: BUnit, art?: ArtDef): boolean {
  const tags = getClass(foe.classId).tags;
  const eff = [...(w?.effective ?? []), ...(art?.effective ?? [])];
  if (hasSkill(me, 'slayer')) eff.push('monster');
  return eff.some((t) => tags.includes(t));
}

function buildSide(
  s: BattleState,
  me: BUnit,
  foe: BUnit,
  mePos: Pos,
  foePos: Pos,
  weaponIndex: number,
  attacking: boolean,
  art: ArtDef | undefined,
): Side {
  const range = dist(mePos, foePos);
  const w = weaponIndex >= 0 ? getItem(me.items[weaponIndex].id) : null;
  const foeW = (() => {
    const i = foe === me ? -1 : equippedIndex(foe);
    return i >= 0 ? getItem(foe.items[i].id) : null;
  })();
  const st = situationalStats(s, me, mePos, attacking, range);
  const fst = situationalStats(s, foe, foePos, !attacking, range);
  const myAura = auraFor(s, me, mePos);
  const foeAura = auraFor(s, foe, foePos);
  const ft = terrainBonus(s, foe, foePos);
  const tri = triangleOf(w, foeW);
  const effective = !!w && isEffective(me, w, foe, attacking ? art : undefined);
  const myArt = attacking ? art : undefined;

  let canStrike = false;
  if (w && w.kind === 'weapon') {
    const [lo, hi] = weaponRange(me, w, myArt?.range ?? 0);
    canStrike = range >= lo && range <= hi;
  }
  const magic = !!w?.magic;
  const mt = (w?.mt ?? 0) * (effective ? 2 : 1) + (myArt?.mt ?? 0);
  let power = (magic ? st.mag : st.str) + mt + tri;
  if (attacking && hasSkill(me, 'charge') && (me.movedDist ?? 0) >= 4) power += 3;
  let defense = (magic ? fst.res + foeAura.res : fst.def + foeAura.def) + ft.def;
  if (myArt?.pierce) defense = Math.floor(defense / 2);
  const dmg = Math.max(0, power - defense);

  let hit = (w?.hit ?? 0) + st.skl * 2 + Math.floor(st.lck / 2) + tri * 15 + myAura.hit + (myArt?.hit ?? 0);
  if (hasSkill(me, 'keen_eye')) hit += 10;
  if (w?.wtype === 'hex' && hasSkill(me, 'wyrd_sight')) hit += 10;
  if (attacking && range >= 2 && hasSkill(me, 'arcane_focus')) hit += 10;
  const foeAS = attackSpeed(foe, foeW, fst);
  const foeAcc = foe.accessory ? getItem(foe.accessory).bonus : undefined;
  const foeWpnAvo = foeW?.bonus?.avo ?? 0;
  const avoid = foeAS * 2 + fst.lck + ft.avo + foeAura.avo + (foeAcc?.avo ?? 0) + foeWpnAvo;

  const myAcc = me.accessory ? getItem(me.accessory).bonus : undefined;
  let crit = (w?.crit ?? 0) + Math.floor(st.skl / 2) + (getClass(me.classId).critBonus ?? 0) + myAura.crit + (myArt?.crit ?? 0) + (myAcc?.crit ?? 0);
  if (hasSkill(me, 'keen_eye')) crit += 5;
  if (hasSkill(me, 'wrath') && me.hp * 2 < maxHp(me)) crit += 20;
  crit -= fst.lck;

  const as = attackSpeed(me, w, st);
  return {
    uid: me.uid,
    name: me.name,
    weapon: w,
    weaponIndex,
    canStrike,
    dmg,
    hit: clamp(hit - avoid),
    crit: w ? clamp(crit) : 0,
    count: as - foeAS >= 4 ? 2 : 1,
    brave: !!w?.brave || !!myArt?.brave,
    effective,
    triangle: tri,
    as,
    hp: me.hp,
    maxHp: maxHp(me),
    magic,
  };
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** Forecast for `a` attacking `d` with the weapon at `weaponIndex`, from `aPos`. */
export function forecast(s: BattleState, a: BUnit, d: BUnit, weaponIndex: number, artId?: string, aPos: Pos = a): Forecast {
  const art = artId ? ARTS[artId] : undefined;
  const atk = buildSide(s, a, d, aPos, d, weaponIndex, true, art);
  const def = buildSide(s, d, a, d, aPos, equippedIndex(d), false, undefined);
  if (art?.noCounter) def.canStrike = false;
  if (def.weapon?.kind !== 'weapon') def.canStrike = false;
  // Opportunist: extra damage when the target can't hit back.
  if (!def.canStrike && hasSkill(a, 'opportunist') && atk.canStrike) atk.dmg += 3;
  if (atk.count === 2 && def.count === 2) def.count = 1;
  return { atk, def, art, range: dist(aPos, d) };
}

export interface Strike {
  by: string;
  target: string;
  hit: boolean;
  crit: boolean;
  dmg: number;
  targetHp: number;
  byHp: number;
  skill?: string;
  kill: boolean;
}

/** Order of strikes: attacker, defender, then follow-ups. Vantage lets the defender go first. */
function order(f: Forecast, defender: BUnit): ('a' | 'd')[] {
  const seq: ('a' | 'd')[] = [];
  const aRound = f.atk.brave ? ['a', 'a'] as const : ['a'] as const;
  const dRound = f.def.brave ? ['d', 'd'] as const : ['d'] as const;
  const vantage = f.def.canStrike && hasSkill(defender, 'vantage') && defender.hp * 2 < maxHp(defender);
  if (vantage) seq.push(...dRound, ...aRound);
  else {
    seq.push(...aRound);
    if (f.def.canStrike) seq.push(...dRound);
  }
  if (f.atk.count === 2) seq.push(...aRound);
  else if (f.def.count === 2 && f.def.canStrike) seq.push(...dRound);
  return seq;
}

export function resolveCombat(s: BattleState, a: BUnit, d: BUnit, weaponIndex: number, artId?: string): { forecast: Forecast; strikes: Strike[] } {
  const f = forecast(s, a, d, weaponIndex, artId);
  const strikes: Strike[] = [];
  if (!f.atk.canStrike) return { forecast: f, strikes };
  const miracleUsed = new Set<string>();
  for (const who of order(f, d)) {
    const me = who === 'a' ? a : d;
    const foe = who === 'a' ? d : a;
    const side = who === 'a' ? f.atk : f.def;
    if (me.hp <= 0 || foe.hp <= 0) break;
    if (who === 'd' && !f.def.canStrike) continue;
    const strike = rollStrike(s, me, foe, side, miracleUsed);
    strikes.push(strike);
    if (strike.kill) break;
  }
  if (artId && ARTS[artId]) a.cooldowns[artId] = ARTS[artId].cooldown;
  return { forecast: f, strikes };
}

function rollStrike(rng: RngHolder & BattleState, me: BUnit, foe: BUnit, side: Side, miracleUsed: Set<string>): Strike {
  const st = effStats(me);
  const hit = rollHit(rng, side.hit);
  let skill: string | undefined;
  let dmg = 0;
  let crit = false;
  if (hit) {
    dmg = side.dmg;
    if (hasSkill(me, 'luna') && rollChance(rng, Math.floor(st.skl / 2))) {
      // Approximate "ignore half defense": add back half of the defense that was subtracted.
      const fst = effStats(foe);
      const half = Math.floor((side.magic ? fst.res : fst.def) / 2);
      dmg += half;
      skill = 'Luna';
    }
    crit = rollChance(rng, side.crit);
    if (crit) dmg *= 3;
    const fst = effStats(foe);
    if (!side.magic && side.weapon?.wtype !== 'bow' && hasSkill(foe, 'pavise') && rollChance(rng, Math.floor(fst.skl / 2))) {
      dmg = Math.floor(dmg / 2);
      skill = 'Pavise';
    } else if ((side.magic || side.weapon?.wtype === 'bow') && hasSkill(foe, 'aegis') && rollChance(rng, Math.floor(fst.skl / 2))) {
      dmg = Math.floor(dmg / 2);
      skill = 'Aegis';
    }
    if (hasSkill(me, 'lethality') && !foe.boss && rollChance(rng, Math.floor(st.skl / 4))) {
      dmg = foe.hp;
      skill = 'Lethality';
    }
  }
  dmg = Math.min(dmg, foe.hp);
  if (dmg >= foe.hp && foe.hp > 1 && !miracleUsed.has(foe.uid) && hasSkill(foe, 'miracle') && rollChance(rng, effStats(foe).lck)) {
    dmg = foe.hp - 1;
    miracleUsed.add(foe.uid);
    skill = 'Miracle';
  }
  foe.hp -= dmg;
  let heal = 0;
  if (dmg > 0) {
    if (side.weapon?.drain) heal = Math.floor(dmg / 2);
    if (hasSkill(me, 'sol') && rollChance(rng, st.skl)) {
      heal = dmg;
      skill = skill ?? 'Sol';
    }
  }
  if (heal) me.hp = Math.min(maxHp(me), me.hp + heal);
  return { by: me.uid, target: foe.uid, hit, crit, dmg, targetHp: foe.hp, byHp: me.hp, skill, kill: foe.hp <= 0 };
}

// ─── Experience ───

export function power(u: BUnit): number {
  return u.level + (getClass(u.classId).tier === 2 ? 20 : 0);
}

export function combatExp(me: BUnit, foe: BUnit, dealtDamage: boolean, killed: boolean): number {
  const diff = power(foe) - power(me);
  if (!dealtDamage && !killed) return 1;
  let exp = Math.max(1, Math.floor((31 + diff) / 3));
  if (killed) exp += Math.max(0, diff * 3 + 20 + (foe.boss ? 40 : 0));
  return Math.max(1, Math.min(100, exp));
}
