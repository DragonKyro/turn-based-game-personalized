// The battle state machine. Every function mutates the BattleState in place and
// pushes Notices for the UI; results describe what to animate.

import { getClass } from './data/classes';
import { CHARACTERS } from './data/characters';
import { getItem } from './data/items';
import { ARTS } from './data/skills';
import { parseRows } from './data/terrain';
import { combatExp, resolveCombat, type Forecast, type Strike } from './combat';
import { evalCond, pairKey } from './cond';
import { gainExp, unitFromCharacter, withUses, type LevelUp } from './leveling';
import { attackRanges, keyOf, nearestFree, reachable, stopTiles, tilesInRange, weaponRange, xyOf } from './pathing';
import { seedFrom } from './rng';
import { canWield, dist, equip, equippedIndex, friendly, hasSkill, hostile, liveUnits, maxHp, movOf, staffIndices, unitArts, weaponIndices, genericStats, effStats } from './stats';
import type { BattleEventDef, BattleState, BUnit, Campaign, ChapterDef, Team, UnitData, UnitSpawn } from './types';

export const TEAM_ORDER: Team[] = ['player', 'ally', 'enemy', 'other'];

const DEFAULT_WEAPON: Record<string, string> = {
  sword: 'iron_sword',
  lance: 'iron_lance',
  axe: 'iron_axe',
  bow: 'iron_bow',
  tome: 'cinder',
  light: 'glimmer',
  hex: 'wither',
  staff: 'mend',
  fang: 'fang',
};

function defaultItems(classId: string): string[] {
  const c = getClass(classId);
  const first = Object.keys(c.weapons)[0];
  if (!first) return [];
  if (classId === 'husk') return ['claw'];
  if (classId === 'wyrmspawn') return ['frostfire'];
  return [DEFAULT_WEAPON[first]];
}

export interface Deployment {
  charId: string;
  x: number;
  y: number;
}

export interface BattleSetup {
  chapter: ChapterDef;
  campaign: Campaign;
  deploy: Deployment[];
  supportPairs: string[];
  seed?: number;
}

function cloneUnit(u: UnitData): UnitData {
  return JSON.parse(JSON.stringify(u)) as UnitData;
}

function toBUnit(u: UnitData, team: Team, x: number, y: number): BUnit {
  return { ...cloneUnit(u), team, x, y, hp: u.stats.hp, done: false, moved: false, cooldowns: {}, buffs: [] };
}

/** Build a battle unit from a spawn entry (named character or generic). */
export function makeUnit(s: BattleState, sp: UnitSpawn, camp?: Campaign): BUnit {
  const team = sp.team ?? 'enemy';
  let u: BUnit;
  if (sp.char) {
    const fromRoster = camp?.roster.find((r) => r.charId === sp.char);
    const base = fromRoster && (team === 'player' || team === 'ally') ? cloneUnit(fromRoster) : unitFromCharacter(sp.char);
    if (!fromRoster && sp.class) base.classId = sp.class;
    u = toBUnit(base, team, sp.x, sp.y);
    if (team !== 'player' && team !== 'ally') u.uid = `${sp.char}-${s.nextUid++}`;
  } else {
    const classId = sp.class!;
    const level = sp.level ?? 1;
    const lvl = s.difficulty === 'hard' && team === 'enemy' ? level + 3 : level;
    const stats = genericStats(classId, Math.min(20, lvl));
    const c = getClass(classId);
    const data: UnitData = {
      uid: `u${s.nextUid++}`,
      name: sp.name ?? c.name,
      classId,
      level,
      exp: 0,
      stats,
      growths: { hp: 0, str: 0, mag: 0, skl: 0, spd: 0, lck: 0, def: 0, res: 0 },
      items: (sp.items ?? defaultItems(classId)).map((id) => withUses({ id })),
      accessory: sp.accessory ?? null,
      skills: sp.skills ?? [],
      kills: 0,
      battles: 0,
    };
    u = toBUnit(data, team, sp.x, sp.y);
  }
  if (sp.items && sp.char && team !== 'player') u.items = sp.items.map((id) => withUses({ id }));
  if (sp.bonus) for (const [k, v] of Object.entries(sp.bonus)) u.stats[k as keyof typeof u.stats] += v ?? 0;
  if (sp.skills && sp.char) u.skills = [...new Set([...u.skills, ...sp.skills])];
  if (sp.accessory) u.accessory = sp.accessory;
  u.hp = u.stats.hp;
  if (sp.name) u.name = sp.name;
  if (sp.ai) u.ai = { ...sp.ai };
  else if (team === 'enemy' || team === 'other') u.ai = { mode: 'charge' };
  else if (team === 'ally') u.ai = { mode: 'charge' };
  if (sp.boss) u.boss = true;
  if (sp.tag) u.tag = sp.tag;
  if (sp.cast) u.cast = sp.cast;
  else if (sp.char) u.cast = sp.char;
  if (sp.quote) u.quote = sp.quote;
  if (sp.death) u.death = sp.death;
  if (sp.drops) u.drops = true;
  if (sp.vital) u.vital = true;
  if (sp.retreats) u.retreats = true;
  if (sp.aura !== undefined) u.aura = sp.aura;
  else if (sp.char) {
    const fromChar = unitFromCharacterAura(sp.char);
    if (fromChar) u.aura = fromChar;
  }
  return u;
}

const unitFromCharacterAura = (id: string) => CHARACTERS[id]?.aura;

export function createBattle(setup: BattleSetup): BattleState {
  const { chapter: ch, campaign: camp } = setup;
  const terrain = parseRows(ch.map.rows);
  const s: BattleState = {
    chapterId: ch.id,
    w: terrain[0].length,
    h: terrain.length,
    terrain,
    units: [],
    turn: 1,
    phase: 'player',
    rng: setup.seed ?? seedFrom(`${ch.id}:${camp.id}:${Date.now()}`),
    nextUid: 1,
    objective: ch.objective,
    bonus: ch.bonus ?? [],
    events: [],
    fired: [],
    villages: {},
    chests: ch.chests ?? [],
    chestsOpened: [],
    bflags: {},
    campaignOps: [],
    notices: [],
    difficulty: camp.difficulty,
    mode: camp.mode,
    supportGain: {},
    supportPairs: setup.supportPairs,
    supportRanks: Object.fromEntries(Object.entries(camp.supports).map(([k, v]) => [k, v.rank])),
    losses: [],
    phaseStarted: false,
  };
  const ok = (sp: UnitSpawn) => evalCond(camp, sp.if) && (!sp.hard || camp.difficulty === 'hard');

  for (const d of setup.deploy) {
    const r = camp.roster.find((u) => u.charId === d.charId);
    if (!r) continue;
    s.units.push(toBUnit(r, 'player', d.x, d.y));
    const c = CHARACTERS[d.charId];
    if (c?.aura) s.units[s.units.length - 1].aura = c.aura;
  }
  for (const sp of ch.joins ?? []) if (ok(sp)) s.units.push(makeUnit(s, { team: 'player', ...sp }, camp));
  for (const sp of ch.units) if (ok(sp)) s.units.push(makeUnit(s, sp, camp));

  s.events = (ch.events ?? []).filter((e) => evalCond(camp, e.if)).map((e) => ({ ...e, spawn: e.spawn?.filter(ok) }));
  for (const e of s.events) if ('visit' in e.on) s.villages[`${e.on.visit[0]},${e.on.visit[1]}`] = 'open';
  // Every village tile without an event can still be razed but gives nothing.
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (terrain[y][x] === 'village' && !s.villages[`${x},${y}`]) s.villages[`${x},${y}`] = 'open';

  for (const e of s.events) if ('start' in e.on) fireEvent(s, e);
  startPhase(s);
  return s;
}

// ─── Queries ───

export const byUid = (s: BattleState, uid: string) => s.units.find((u) => u.uid === uid);
export const rowanOf = (s: BattleState) => s.units.find((u) => u.charId === 'rowan' && u.team === 'player');

/** Player units never attack civilians (villagers on any team). */
export function attackable(u: BUnit, o: BUnit): boolean {
  return hostile(o.team, u.team) && !(u.team === 'player' && o.classId === 'villager');
}

export function attackTargets(s: BattleState, u: BUnit, pos: { x: number; y: number } = u): BUnit[] {
  const ranges = attackRanges(u);
  return liveUnits(s).filter((o) => attackable(u, o) && ranges.some(([lo, hi]) => dist(pos, o) >= lo && dist(pos, o) <= hi));
}

/** Targets for a specific weapon (+ art range). */
export function targetsWith(s: BattleState, u: BUnit, weaponIndex: number, artRange = 0, pos: { x: number; y: number } = u): BUnit[] {
  const w = getItem(u.items[weaponIndex].id);
  const [lo, hi] = weaponRange(u, w, artRange);
  return liveUnits(s).filter((o) => attackable(u, o) && dist(pos, o) >= lo && dist(pos, o) <= hi);
}

export function staffTargets(s: BattleState, u: BUnit, itemIndex: number): BUnit[] {
  const it = getItem(u.items[itemIndex].id);
  const r = it.staffRange ?? 1;
  if (it.staff === 'area_heal') return liveUnits(s).filter((o) => o.uid !== u.uid && friendly(o.team, u.team) && dist(u, o) <= r && o.hp < maxHp(o));
  return liveUnits(s).filter((o) => o.uid !== u.uid && friendly(o.team, u.team) && dist(u, o) <= r && (it.staff === 'ward' || o.hp < maxHp(o)));
}

export function talkTargets(s: BattleState, u: BUnit): { target: BUnit; event: BattleEventDef }[] {
  const out: { target: BUnit; event: BattleEventDef }[] = [];
  for (const e of s.events) {
    if (!('talk' in e.on) || s.fired.includes(e.id)) continue;
    const [who, whom] = e.on.talk;
    if (u.charId !== who) continue;
    const t = liveUnits(s).find((o) => (o.tag === whom || o.charId === whom) && dist(o, u) === 1);
    if (t) out.push({ target: t, event: e });
  }
  return out;
}

export function villageAt(s: BattleState, u: BUnit): boolean {
  return s.terrain[u.y][u.x] === 'village' && s.villages[`${u.x},${u.y}`] === 'open' && u.team === 'player';
}

export function chestAt(s: BattleState, u: BUnit): number {
  const i = s.chests.findIndex((c) => c.x === u.x && c.y === u.y);
  if (i < 0 || s.chestsOpened.includes(`${u.x},${u.y}`)) return -1;
  if (!hasSkill(u, 'lockpick') && !u.items.some((it) => it.id === 'chest_key')) return -1;
  return i;
}

export function canSeize(s: BattleState, u: BUnit): boolean {
  return s.objective.type === 'seize' && u.charId === 'rowan' && u.x === s.objective.x && u.y === s.objective.y;
}

export function canEscape(s: BattleState, u: BUnit): boolean {
  if (s.objective.type !== 'escape') return false;
  if (s.objective.who === 'rowan' && u.charId !== 'rowan') return false;
  return s.objective.tiles.some(([x, y]) => x === u.x && y === u.y);
}

export function songTargets(s: BattleState, u: BUnit): BUnit[] {
  if (!hasSkill(u, 'song')) return [];
  return liveUnits(s).filter((o) => o.team === u.team && o.uid !== u.uid && o.done && dist(o, u) === 1);
}

export function stealTargets(s: BattleState, u: BUnit): BUnit[] {
  if (!hasSkill(u, 'steal')) return [];
  return liveUnits(s).filter(
    (o) => hostile(o.team, u.team) && dist(o, u) === 1 && effStats(u).spd > effStats(o).spd && stealableIndex(o) >= 0,
  );
}

export function stealableIndex(o: BUnit): number {
  const eq = equippedIndex(o);
  return o.items.findIndex((it, i) => i !== eq && !getItem(it.id).unique);
}

export function artReady(u: BUnit, id: string): boolean {
  return !(u.cooldowns[id] > 0);
}

export function usableArts(s: BattleState, u: BUnit): string[] {
  return unitArts(u).filter((id) => {
    const a = ARTS[id];
    if (!a || !artReady(u, id)) return false;
    if (a.kind === 'attack') {
      return weaponIndices(u).some((i) => {
        const w = getItem(u.items[i].id);
        return (!a.weapons || a.weapons.includes(w.wtype!)) && targetsWith(s, u, i, a.range ?? 0).length > 0;
      });
    }
    if (a.kind === 'mend_all') return liveUnits(s).some((o) => o.uid !== u.uid && friendly(o.team, u.team) && dist(o, u) === 1 && o.hp < maxHp(o));
    if (a.kind === 'rally') return liveUnits(s).some((o) => o.uid !== u.uid && friendly(o.team, u.team) && dist(o, u) <= 2);
    return true;
  });
}

export function tradePartners(s: BattleState, u: BUnit): BUnit[] {
  return liveUnits(s).filter((o) => o.team === 'player' && u.team === 'player' && o.uid !== u.uid && dist(o, u) === 1);
}

export type ActionId = 'attack' | 'art' | 'staff' | 'talk' | 'visit' | 'chest' | 'seize' | 'escape' | 'song' | 'steal' | 'item' | 'trade' | 'wait';

export function availableActions(s: BattleState, u: BUnit): ActionId[] {
  const out: ActionId[] = [];
  if (canSeize(s, u)) out.push('seize');
  if (canEscape(s, u)) out.push('escape');
  if (talkTargets(s, u).length) out.push('talk');
  if (attackTargets(s, u).length && equippedIndex(u) >= 0) out.push('attack');
  if (usableArts(s, u).length) out.push('art');
  if (staffIndices(u).some((i) => staffTargets(s, u, i).length)) out.push('staff');
  if (songTargets(s, u).length) out.push('song');
  if (stealTargets(s, u).length) out.push('steal');
  if (villageAt(s, u)) out.push('visit');
  if (chestAt(s, u) >= 0) out.push('chest');
  if (u.items.length) out.push('item');
  if (tradePartners(s, u).length) out.push('trade');
  out.push('wait');
  return out;
}

// ─── Movement ───

export function canMoveTo(s: BattleState, u: BUnit, x: number, y: number, mov?: number): boolean {
  const reach = reachable(s, u, mov ?? (u.cantoLeft !== undefined ? u.cantoLeft : movOf(u)));
  return stopTiles(s, u, reach).includes(keyOf(s, x, y));
}

/** Moves the unit; returns the path (tile keys) for animation. */
export function moveUnit(s: BattleState, u: BUnit, x: number, y: number): number[] {
  const canto = u.cantoLeft !== undefined;
  const reach = reachable(s, u, canto ? u.cantoLeft : movOf(u));
  const k = keyOf(s, x, y);
  const node = reach.get(k);
  if (!node) throw new Error(`${u.name} can't reach ${x},${y}`);
  const path: number[] = [];
  for (let cur = k; cur !== -1; cur = reach.get(cur)!.prev) path.unshift(cur);
  u.x = x;
  u.y = y;
  if (canto) {
    u.cantoLeft = undefined;
    finishUnit(s, u);
  } else {
    u.moved = true;
    u.movedDist = node.cost;
  }
  return path;
}

export function undoMove(u: BUnit, x: number, y: number): void {
  u.x = x;
  u.y = y;
  u.moved = false;
  u.movedDist = 0;
}

/** After an action: canto units may keep moving; everyone else is done. */
export function endAction(s: BattleState, u: BUnit, allowCanto = true): void {
  if (u.dead || u.gone) {
    checkOutcome(s);
    return;
  }
  checkAreaEvents(s, u);
  const left = movOf(u) - (u.movedDist ?? 0);
  if (allowCanto && hasSkill(u, 'canto') && left > 0 && u.team === 'player' && !s.outcome) {
    u.cantoLeft = left;
  } else finishUnit(s, u);
  checkOutcome(s);
}

export function finishUnit(_s: BattleState, u: BUnit): void {
  u.done = true;
  u.moved = false;
  u.cantoLeft = undefined;
}

export function waitUnit(s: BattleState, u: BUnit): void {
  if (u.cantoLeft !== undefined) {
    finishUnit(s, u);
    return;
  }
  checkAreaEvents(s, u);
  finishUnit(s, u);
  checkOutcome(s);
}

// ─── Combat ───

export interface ExpGain {
  uid: string;
  name: string;
  before: number;
  amount: number;
  levelUps: LevelUp[];
}

export interface AttackResult {
  forecast: Forecast;
  strikes: Strike[];
  exp: ExpGain[];
  deaths: string[];
  quote?: { cast?: string; name: string; text: string };
}

function expMultiplier(s: BattleState, u: BUnit): number {
  return liveUnits(s).some((o) => o.uid !== u.uid && friendly(o.team, u.team) && hasSkill(o, 'mentor') && dist(o, u) <= 2) ? 1.5 : 1;
}

function grantExp(s: BattleState, u: BUnit, amount: number): ExpGain | null {
  if (u.team !== 'player' || u.dead || u.gone || !u.charId) return null;
  const amt = Math.max(1, Math.round(amount * expMultiplier(s, u)));
  const before = u.exp;
  const levelUps = gainExp(s, u, amt);
  return { uid: u.uid, name: u.name, before, amount: amt, levelUps };
}

/** The boss quote shown before a player fights this unit for the first time. */
export function pendingQuote(a: BUnit, d: BUnit): BUnit | null {
  const enemy = a.team === 'player' ? d : d.team === 'player' ? a : null;
  if (!enemy || !enemy.quote || enemy.quoted) return null;
  return enemy;
}

export function attack(s: BattleState, a: BUnit, d: BUnit, weaponIndex: number, artId?: string): AttackResult {
  let quote: AttackResult['quote'];
  const q = pendingQuote(a, d);
  if (q) {
    q.quoted = true;
    quote = { cast: q.cast, name: q.name, text: q.quote! };
  }
  if (weaponIndex > 0) {
    equip(a, weaponIndex);
    weaponIndex = 0;
  }
  const { forecast: f, strikes } = resolveCombat(s, a, d, weaponIndex, artId);
  const exp: ExpGain[] = [];
  const deaths: string[] = [];
  for (const [me, foe] of [
    [a, d],
    [d, a],
  ] as const) {
    const dealt = strikes.some((st) => st.by === me.uid && st.dmg > 0);
    const killed = foe.hp <= 0;
    if (me.hp > 0 && me.team === 'player') {
      const g = grantExp(s, me, combatExp(me, foe, dealt, killed));
      if (g) exp.push(g);
    }
  }
  for (const u of [a, d]) if (u.hp <= 0) deaths.push(u.uid);
  for (const uid of deaths) {
    const dead = byUid(s, uid)!;
    const killer = dead === a ? d : a;
    killer.kills++;
    handleDefeat(s, dead, killer);
  }
  // Fighting next to a support partner builds the bond.
  if (a.team === 'player' && a.hp > 0) addAdjacentSupport(s, a, 1);
  endAction(s, a, true);
  return { forecast: f, strikes, exp, deaths, quote };
}

function handleDefeat(s: BattleState, u: BUnit, killer?: BUnit): void {
  if (u.charId) s.bflags[`fell:${u.charId}`] = true;
  if (u.tag) s.bflags[`fell:${u.tag}`] = true;
  if (u.death) s.notices.push({ kind: 'quote', cast: u.cast, name: u.name, text: u.death });
  if (u.team === 'player') {
    s.losses.push(u.uid);
    if (s.mode === 'casual' || u.retreats) u.gone = true;
    else u.dead = true;
    if (u.charId && u.charId !== 'rowan') s.notices.push({ kind: 'toast', text: u.dead ? `${u.name} has fallen.` : `${u.name} is badly hurt and retreats.` });
  } else if (u.retreats) {
    u.gone = true;
  } else {
    u.dead = true;
  }
  u.hp = 0;
  if (u.drops && u.items.length && killer && killer.team === 'player') {
    const it = u.items[u.items.length - 1];
    const def = getItem(it.id);
    if (!def.unique || def.kind !== 'weapon' || def.personal) {
      s.campaignOps.push(`item ${it.id}`);
      s.notices.push({ kind: 'toast', text: `Obtained ${def.name}` });
    }
  }
  for (const e of s.events) {
    if (!('defeat' in e.on) || s.fired.includes(e.id)) continue;
    if (e.on.defeat === u.tag || e.on.defeat === u.charId) fireEvent(s, e);
  }
  checkOutcome(s);
}

// ─── Staves, arts, items ───

export interface HealResult {
  healed: { uid: string; amount: number }[];
  exp: ExpGain | null;
}

export function healAmount(u: BUnit, base: number): number {
  let n = base + Math.floor(effStats(u).mag / 2);
  if (hasSkill(u, 'heal_plus')) n += 5;
  if (hasSkill(u, 'royal_grace')) n += 5;
  return n;
}

export function useStaff(s: BattleState, u: BUnit, itemIndex: number, target: BUnit | null): HealResult {
  const it = getItem(u.items[itemIndex].id);
  const healed: { uid: string; amount: number }[] = [];
  const heal = (o: BUnit, n: number) => {
    const amount = Math.min(n, maxHp(o) - o.hp);
    o.hp += amount;
    healed.push({ uid: o.uid, amount });
  };
  if (it.staff === 'area_heal') {
    for (const o of staffTargets(s, u, itemIndex)) heal(o, healAmount(u, it.heal ?? 10));
  } else if (it.staff === 'ward' && target) {
    target.buffs.push({ id: 'ward', stats: { res: 7 }, turns: 1 });
    healed.push({ uid: target.uid, amount: 0 });
  } else if (target) {
    heal(target, healAmount(u, it.heal ?? 10));
  }
  if (hasSkill(u, 'royal_grace') && u.hp < maxHp(u)) u.hp = Math.min(maxHp(u), u.hp + 3);
  const exp = grantExp(s, u, 12 + (it.rank === 'C' ? 4 : it.rank === 'B' ? 8 : 0));
  endAction(s, u, true);
  return { healed, exp };
}

export function useSupportArt(s: BattleState, u: BUnit, artId: string): HealResult {
  const art = ARTS[artId];
  const healed: { uid: string; amount: number }[] = [];
  if (art.kind === 'rally') {
    for (const o of liveUnits(s)) {
      if (o.uid === u.uid || !friendly(o.team, u.team) || dist(o, u) > 2) continue;
      o.buffs = o.buffs.filter((b) => b.id !== 'rally');
      o.buffs.push({ id: 'rally', stats: art.rally ?? {}, turns: 1 });
      healed.push({ uid: o.uid, amount: 0 });
    }
  } else if (art.kind === 'brace') {
    u.buffs.push({ id: 'brace', stats: { def: 6, res: 6 }, turns: 1 });
    healed.push({ uid: u.uid, amount: 0 });
  } else if (art.kind === 'mend_all') {
    for (const o of liveUnits(s)) {
      if (o.uid === u.uid || !friendly(o.team, u.team) || dist(o, u) !== 1) continue;
      const amount = Math.min(8, maxHp(o) - o.hp);
      o.hp += amount;
      healed.push({ uid: o.uid, amount });
    }
  }
  u.cooldowns[artId] = art.cooldown;
  const exp = art.kind === 'brace' ? null : grantExp(s, u, 10);
  endAction(s, u, true);
  return { healed, exp };
}

export interface ItemUseResult {
  heal?: number;
  boost?: Partial<Record<string, number>>;
}

export function useItem(s: BattleState, u: BUnit, index: number): ItemUseResult {
  const st = u.items[index];
  const it = getItem(st.id);
  const out: ItemUseResult = {};
  if (it.heal) {
    const amount = Math.min(it.heal, maxHp(u) - u.hp);
    u.hp += amount;
    out.heal = amount;
  }
  if (it.boost) {
    for (const [k, v] of Object.entries(it.boost)) {
      if (k === 'mov') continue;
      const key = k as keyof typeof u.stats;
      u.stats[key] += v ?? 0;
      if (key === 'hp') u.hp += v ?? 0;
    }
    out.boost = it.boost as Record<string, number>;
  }
  consume(u, index);
  endAction(s, u, false);
  return out;
}

export function consume(u: UnitData, index: number): void {
  const st = u.items[index];
  if (st.uses === undefined) return;
  st.uses--;
  if (st.uses <= 0) u.items.splice(index, 1);
}

export function canUseItem(u: BUnit, index: number): boolean {
  const it = getItem(u.items[index].id);
  if (it.kind !== 'consumable') return false;
  if (it.heal && !it.boost) return u.hp < maxHp(u);
  return true;
}

export function equipAt(u: BUnit, index: number): void {
  const it = getItem(u.items[index].id);
  if (it.kind === 'weapon' && canWield(u, it)) equip(u, index);
}

export function discard(u: BUnit, index: number): void {
  u.items.splice(index, 1);
}

/** Swap item a of unit A with item b of unit B (either index may be -1 = empty slot → give). */
export function tradeItems(A: BUnit, ia: number, B: BUnit, ib: number): void {
  const a = ia >= 0 ? A.items[ia] : undefined;
  const b = ib >= 0 ? B.items[ib] : undefined;
  if (a && b) {
    A.items[ia] = b;
    B.items[ib] = a;
  } else if (a && B.items.length < 5) {
    A.items.splice(ia, 1);
    B.items.push(a);
  } else if (b && A.items.length < 5) {
    B.items.splice(ib, 1);
    A.items.push(b);
  }
}

// ─── Other commands ───

export function talk(s: BattleState, u: BUnit, target: BUnit): BattleEventDef | null {
  const t = talkTargets(s, u).find((x) => x.target.uid === target.uid);
  if (!t) return null;
  fireEvent(s, t.event);
  endAction(s, u, true);
  return t.event;
}

export function visit(s: BattleState, u: BUnit): void {
  const key = `${u.x},${u.y}`;
  s.villages[key] = 'visited';
  const e = s.events.find((ev) => 'visit' in ev.on && ev.on.visit[0] === u.x && ev.on.visit[1] === u.y && !s.fired.includes(ev.id));
  if (e) fireEvent(s, e);
  endAction(s, u, false);
}

export function openChest(s: BattleState, u: BUnit): string | null {
  const i = chestAt(s, u);
  if (i < 0) return null;
  const c = s.chests[i];
  s.chestsOpened.push(`${c.x},${c.y}`);
  if (!hasSkill(u, 'lockpick')) {
    const k = u.items.findIndex((it) => it.id === 'chest_key');
    if (k >= 0) consume(u, k);
  }
  let text = '';
  if (c.item) {
    s.campaignOps.push(`item ${c.item}`);
    text = `Obtained ${getItem(c.item).name}`;
  }
  if (c.gold) {
    s.campaignOps.push(`gold ${c.gold}`);
    text = text ? `${text} and ${c.gold} gold` : `Obtained ${c.gold} gold`;
  }
  s.notices.push({ kind: 'toast', text });
  endAction(s, u, false);
  return text;
}

export function steal(s: BattleState, u: BUnit, target: BUnit): string | null {
  const i = stealableIndex(target);
  if (i < 0) return null;
  const [it] = target.items.splice(i, 1);
  if (u.items.length < 5) u.items.push(it);
  else s.campaignOps.push(`item ${it.id}`);
  const name = getItem(it.id).name;
  s.notices.push({ kind: 'toast', text: `Stole ${name}` });
  grantExp(s, u, 10);
  endAction(s, u, true);
  return name;
}

export function sing(s: BattleState, u: BUnit, target: BUnit): void {
  target.done = false;
  target.moved = false;
  target.movedDist = 0;
  target.cantoLeft = undefined;
  grantExp(s, u, 10);
  endAction(s, u, false);
}

export function seize(s: BattleState, u: BUnit): void {
  finishUnit(s, u);
  victory(s);
}

export function escape(s: BattleState, u: BUnit): void {
  u.gone = true;
  s.bflags[`escaped:${u.charId ?? u.uid}`] = true;
  if (s.objective.type === 'escape') {
    const who = s.objective.who;
    if (who === 'rowan' && u.charId === 'rowan') victory(s);
    if (who === 'vital' && !liveUnits(s).some((o) => o.vital)) victory(s);
  }
  checkOutcome(s);
}

// ─── Events ───

export function fireEvent(s: BattleState, e: BattleEventDef): void {
  if (s.fired.includes(e.id)) return;
  if (e.when && !checkBonus(s, e.when)) return;
  s.fired.push(e.id);
  if (e.scene) s.notices.push({ kind: 'scene', id: e.id, script: e.scene });
  if (e.spawn?.length) {
    const uids: string[] = [];
    for (const sp of e.spawn) {
      const u = makeUnit(s, sp);
      const spot = nearestFree(s, u, sp.x, sp.y);
      if (!spot) continue;
      [u.x, u.y] = spot;
      u.spawnedTurn = s.turn;
      // Units arriving on their own team's phase wait until next turn.
      if (u.team === s.phase) u.done = true;
      s.units.push(u);
      uids.push(u.uid);
    }
    if (uids.length) s.notices.push({ kind: 'spawn', uids });
  }
  if (e.do) runOps(s, e.do);
  if (e.reward?.item) {
    s.campaignOps.push(`item ${e.reward.item}`);
    s.notices.push({ kind: 'toast', text: `Obtained ${getItem(e.reward.item).name}` });
  }
  if (e.reward?.gold) {
    s.campaignOps.push(`gold ${e.reward.gold}`);
    s.notices.push({ kind: 'toast', text: `Obtained ${e.reward.gold} gold` });
  }
}

function findTagged(s: BattleState, tag: string): BUnit[] {
  return liveUnits(s).filter((u) => u.tag === tag || u.charId === tag);
}

/** Battle ops; anything that isn't a battle op is queued as a campaign op for victory. */
export function runOps(s: BattleState, ops: string): void {
  for (const raw of ops.split(';')) {
    const op = raw.trim();
    if (!op) continue;
    const [cmd, ...args] = op.split(/\s+/);
    const arg = args[0];
    switch (cmd) {
      case 'recruit':
        for (const u of findTagged(s, arg)) {
          u.team = 'player';
          u.ai = undefined;
          u.done = true;
          u.boss = false;
          u.quote = undefined;
          if (u.charId) u.uid = `c-${u.charId}`;
        }
        if (arg) s.notices.push({ kind: 'toast', text: `${findTagged(s, arg)[0]?.name ?? arg} joined the army` });
        break;
      case 'ally':
        for (const u of findTagged(s, arg)) {
          u.team = 'ally';
          u.ai = { mode: 'charge' };
        }
        break;
      case 'enemy':
        for (const u of findTagged(s, arg)) {
          u.team = 'enemy';
          u.ai = { mode: 'charge' };
        }
        break;
      case 'retreat':
        for (const u of findTagged(s, arg)) u.gone = true;
        break;
      case 'slay':
        for (const u of findTagged(s, arg)) {
          u.hp = 0;
          handleDefeat(s, u);
          u.dead = true;
          u.gone = false;
        }
        break;
      case 'wake':
        for (const u of liveUnits(s)) if ((arg === 'all' && u.team === 'enemy') || u.tag === arg) u.ai = { ...(u.ai ?? { mode: 'charge' }), mode: 'charge', aggro: undefined, wakeTurn: undefined };
        break;
      case 'bflag':
        s.bflags[arg] = true;
        break;
      case 'win':
        victory(s);
        break;
      default:
        s.campaignOps.push(op);
    }
  }
}

function checkAreaEvents(s: BattleState, u: BUnit): void {
  if (u.team !== 'player') return;
  for (const e of s.events) {
    if (s.fired.includes(e.id)) continue;
    if ('area' in e.on) {
      const [x1, y1, x2, y2] = e.on.area;
      if (e.on.who === 'rowan' && u.charId !== 'rowan') continue;
      if (u.x >= x1 && u.x <= x2 && u.y >= y1 && u.y <= y2) fireEvent(s, e);
    } else if ('reach' in e.on) {
      if (u.charId !== e.on.reach && u.tag !== e.on.reach) continue;
      const t = findTagged(s, e.on.tag)[0];
      if (t && dist(t, u) === 1) fireEvent(s, e);
    }
  }
}

// ─── Phases ───

function teamAlive(s: BattleState, t: Team): boolean {
  return liveUnits(s).some((u) => u.team === t);
}

export function nextPhase(s: BattleState): PhaseTick[] {
  if (s.outcome) return [];
  for (const u of s.units) if (u.team === s.phase) finishUnit(s, u);
  if (s.phase === 'player') supportTick(s);
  let i = TEAM_ORDER.indexOf(s.phase);
  for (let n = 0; n < 4; n++) {
    i = (i + 1) % 4;
    if (i === 0) {
      s.turn++;
      if ((s.objective.type === 'survive' || s.objective.type === 'defend') && s.turn > s.objective.turns) {
        s.phase = 'player';
        victory(s);
        return [];
      }
    }
    const team = TEAM_ORDER[i];
    // A team with nobody on the map still gets its phase if an event is due (reinforcements).
    if (team === 'player' || teamAlive(s, team) || hasTurnEvent(s, s.turn, team)) break;
  }
  s.phase = TEAM_ORDER[i];
  s.phaseStarted = false;
  return startPhase(s);
}

function hasTurnEvent(s: BattleState, turn: number, team: Team): boolean {
  return s.events.some((e) => 'turn' in e.on && e.on.turn === turn && (e.on.phase ?? 'player') === team && !s.fired.includes(e.id));
}

export interface PhaseTick {
  uid: string;
  amount: number;
}

/** Start-of-phase upkeep for the team whose phase it is. */
export function startPhase(s: BattleState): PhaseTick[] {
  if (s.phaseStarted) return [];
  s.phaseStarted = true;
  const ticks: PhaseTick[] = [];
  for (const u of liveUnits(s)) {
    if (u.team !== s.phase) continue;
    u.done = false;
    u.moved = false;
    u.movedDist = 0;
    u.cantoLeft = undefined;
    for (const k of Object.keys(u.cooldowns)) if (u.cooldowns[k] > 0) u.cooldowns[k]--;
    u.buffs = u.buffs.map((b) => ({ ...b, turns: b.turns - 1 })).filter((b) => b.turns >= 0);
    const t = s.terrain[u.y][u.x];
    const mx = maxHp(u);
    let delta = 0;
    const heal = t === 'fort' ? 20 : t === 'gate' || t === 'throne' ? 10 : 0;
    if (heal) delta += Math.max(1, Math.floor((mx * heal) / 100));
    if (hasSkill(u, 'renewal')) delta += Math.max(3, Math.floor(mx / 10));
    if (t === 'blight' && !getClass(u.classId).tags.includes('monster') && !hasSkill(u, 'wyrdblood')) delta -= Math.max(1, Math.floor(mx / 10));
    if (delta > 0 && u.hp < mx) {
      const n = Math.min(delta, mx - u.hp);
      u.hp += n;
      ticks.push({ uid: u.uid, amount: n });
    } else if (delta < 0) {
      const n = Math.min(-delta, u.hp - 1);
      if (n > 0) {
        u.hp -= n;
        ticks.push({ uid: u.uid, amount: -n });
      }
    }
  }
  // Waking AI.
  if (s.phase !== 'player') {
    for (const u of liveUnits(s)) {
      if (u.team !== s.phase || !u.ai) continue;
      if (u.ai.wakeTurn && s.turn >= u.ai.wakeTurn) u.ai = { ...u.ai, mode: 'charge', wakeTurn: undefined, aggro: undefined };
      if (u.ai.aggro) {
        const near = liveUnits(s).some((o) => hostile(o.team, u.team) && dist(o, u) <= u.ai!.aggro!);
        if (near) u.ai = { ...u.ai, mode: 'charge', aggro: undefined };
      }
    }
  }
  for (const e of s.events) {
    if (!('turn' in e.on) || s.fired.includes(e.id)) continue;
    if (e.on.turn === s.turn && (e.on.phase ?? 'player') === s.phase) fireEvent(s, e);
  }
  return ticks;
}

function supportTick(s: BattleState): void {
  for (const u of liveUnits(s)) if (u.team === 'player') addAdjacentSupport(s, u, 1, true);
}

function addAdjacentSupport(s: BattleState, u: BUnit, n: number, half = false): void {
  if (!u.charId) return;
  for (const o of liveUnits(s)) {
    if (o.uid === u.uid || o.team !== 'player' || !o.charId || dist(o, u) !== 1) continue;
    const pk = pairKey(u.charId, o.charId);
    if (!s.supportPairs.includes(pk)) continue;
    // Each adjacent pair is visited from both sides during the tick, so halve it.
    s.supportGain[pk] = (s.supportGain[pk] ?? 0) + (half ? n / 2 : n);
  }
}

// ─── Outcome ───

function victory(s: BattleState): void {
  if (s.outcome) return;
  s.outcome = 'victory';
  s.notices.push({ kind: 'victory' });
}

function defeat(s: BattleState, reason: string): void {
  if (s.outcome) return;
  s.outcome = 'defeat';
  s.notices.push({ kind: 'defeat', reason });
}

export function checkOutcome(s: BattleState): void {
  if (s.outcome) return;
  const rowan = s.units.find((u) => u.charId === 'rowan' && u.team === 'player');
  if (rowan && rowan.hp <= 0 && !s.bflags['escaped:rowan']) return defeat(s, 'Rowan has fallen.');
  const vital = s.units.find((u) => u.vital && u.hp <= 0);
  if (vital) return defeat(s, `${vital.name} has fallen.`);
  if (s.objective.type === 'defend') {
    const tag = s.objective.tag;
    const t = s.units.find((u) => u.tag === tag || u.charId === tag);
    if (t && t.hp <= 0) return defeat(s, `${t.name} has fallen.`);
  }
  const foes = liveUnits(s).filter((u) => u.team === 'enemy' || u.team === 'other');
  if (s.objective.type === 'rout' && foes.length === 0) return victory(s);
  if (s.objective.type === 'boss' && !liveUnits(s).some((u) => u.boss && u.team === 'enemy') && s.units.some((u) => u.boss)) return victory(s);
}

/** Bonus objective check strings: "bflag:x", "!fell:x", "villages>=3", "razed<=0", "turn<=8", "nolosses", joined by "&". */
export function checkBonus(s: BattleState, check: string): boolean {
  return check.split('&').every((raw) => {
    let t = raw.trim();
    const neg = t.startsWith('!');
    if (neg) t = t.slice(1);
    let ok: boolean;
    const m = /^(villages|razed|turn|chests)(>=|<=)(\d+)$/.exec(t);
    if (m) {
      const n = Number(m[3]);
      const v =
        m[1] === 'villages'
          ? Object.values(s.villages).filter((x) => x === 'visited').length
          : m[1] === 'razed'
            ? Object.values(s.villages).filter((x) => x === 'razed').length
            : m[1] === 'chests'
              ? s.chestsOpened.length
              : s.turn;
      ok = m[2] === '>=' ? v >= n : v <= n;
    } else if (t === 'nolosses') ok = s.losses.length === 0;
    else if (t.startsWith('bflag:')) ok = !!s.bflags[t.slice(6)];
    else if (t.startsWith('fell:')) ok = !!s.bflags[t];
    else if (t.startsWith('alive:')) ok = s.units.some((u) => (u.tag === t.slice(6) || u.charId === t.slice(6)) && u.hp > 0 && !u.dead);
    else if (t.startsWith('count:')) {
      const cm = /^count:(\w+)(>=|<=)(\d+)$/.exec(t);
      if (!cm) throw new Error(`Bad check ${t}`);
      const n = s.units.filter((u) => (u.tag === cm[1] || u.charId === cm[1]) && !u.dead && (u.hp > 0 || u.gone)).length;
      ok = cm[2] === '>=' ? n >= Number(cm[3]) : n <= Number(cm[3]);
    } else ok = !!s.bflags[t];
    return neg ? !ok : ok;
  });
}

/** Raiders burn the village they end their move on. */
export function razeIfRaider(s: BattleState, u: BUnit): boolean {
  const key = `${u.x},${u.y}`;
  if (u.ai?.mode !== 'raider' || s.villages[key] !== 'open') return false;
  s.villages[key] = 'razed';
  s.notices.push({ kind: 'toast', text: 'A village was razed!' });
  return true;
}

export function remainingPlayerUnits(s: BattleState): BUnit[] {
  return liveUnits(s).filter((u) => u.team === 'player' && !u.done);
}

export { tilesInRange, xyOf };
