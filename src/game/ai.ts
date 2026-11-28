// Enemy / ally AI. `planUnit` decides where a unit goes and what it does;
// the UI animates the move and then performs the action through battle.ts.

import { getItem } from './data/items';
import { forecast } from './combat';
import { attackable, staffTargets } from './battle';
import { distanceField, keyOf, reachable, stopTiles, weaponRange, xyOf } from './pathing';
import { canWield, dist, hostile, liveUnits, maxHp, staffIndices, terrainAt, friendly } from './stats';
import type { BattleState, BUnit } from './types';

export type AIAct =
  | { kind: 'attack'; target: string; weaponIndex: number }
  | { kind: 'staff'; target: string; itemIndex: number }
  | { kind: 'escape' }
  | { kind: 'wait' };

export interface AIPlan {
  uid: string;
  to: [number, number];
  act: AIAct;
}

interface Candidate {
  score: number;
  tile: number;
  act: AIAct;
}

function attackCandidates(s: BattleState, u: BUnit, tiles: number[]): Candidate[] {
  const out: Candidate[] = [];
  const foes = liveUnits(s).filter((o) => attackable(u, o));
  const weapons = u.items.map((st, i) => [getItem(st.id), i] as const).filter(([it]) => it.kind === 'weapon' && canWield(u, it));
  if (!weapons.length || !foes.length) return out;
  const tileSet = new Set(tiles);
  for (const foe of foes) {
    for (const [w, wi] of weapons) {
      const [lo, hi] = weaponRange(u, w);
      for (let dy = -hi; dy <= hi; dy++)
        for (let dx = -hi; dx <= hi; dx++) {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d < lo || d > hi) continue;
          const x = foe.x + dx;
          const y = foe.y + dy;
          if (x < 0 || y < 0 || x >= s.w || y >= s.h) continue;
          const k = keyOf(s, x, y);
          if (!tileSet.has(k)) continue;
          const f = forecast(s, u, foe, wi, undefined, { x, y });
          if (!f.atk.canStrike) continue;
          const strikes = f.atk.count * (f.atk.brave ? 2 : 1);
          const hitP = f.atk.hit / 100;
          const expDealt = f.atk.dmg * hitP * strikes;
          const lethal = f.atk.dmg * strikes >= foe.hp;
          const taken = f.def.canStrike ? f.def.dmg * (f.def.hit / 100) * f.def.count * (f.def.brave ? 2 : 1) : 0;
          let score = expDealt + (lethal ? 40 * hitP : 0) - taken * 0.6;
          if (foe.charId === 'rowan') score += 4;
          if (u.ai?.focus && (foe.tag === u.ai.focus || foe.charId === u.ai.focus)) score += 25;
          if (staffIndices(foe).length) score += 3;
          if (!f.def.canStrike) score += 3;
          score += terrainAt(s, x, y).avo / 10;
          if (f.atk.dmg === 0) score -= 20;
          out.push({ score, tile: k, act: { kind: 'attack', target: foe.uid, weaponIndex: wi } });
        }
    }
  }
  return out;
}

function healCandidates(s: BattleState, u: BUnit, tiles: number[]): Candidate[] {
  const out: Candidate[] = [];
  const staves = staffIndices(u);
  if (!staves.length) return out;
  const orig = { x: u.x, y: u.y };
  for (const k of tiles) {
    const [x, y] = xyOf(s, k);
    u.x = x;
    u.y = y;
    for (const i of staves) {
      const it = getItem(u.items[i].id);
      if (it.staff === 'ward') continue;
      for (const t of staffTargets(s, u, i)) {
        const missing = maxHp(t) - t.hp;
        if (missing < maxHp(t) * 0.3) continue;
        const danger = liveUnits(s).filter((o) => hostile(o.team, u.team) && dist(o, { x, y }) <= 3).length;
        out.push({ score: 30 + missing - danger * 4, tile: k, act: { kind: 'staff', target: t.uid, itemIndex: i } });
      }
    }
  }
  u.x = orig.x;
  u.y = orig.y;
  return out;
}

function best(c: Candidate[]): Candidate | undefined {
  let b: Candidate | undefined;
  for (const x of c) if (!b || x.score > b.score) b = x;
  return b;
}

/** Step as far as possible toward a goal tile along the movement-cost field. */
function advanceToward(s: BattleState, u: BUnit, tiles: number[], gx: number, gy: number): number {
  const field = distanceField(s, u, gx, gy);
  let bestK = keyOf(s, u.x, u.y);
  let bestD = field[bestK];
  for (const k of tiles) {
    const d = field[k];
    const [x, y] = xyOf(s, k);
    const better = d < bestD || (d === bestD && terrainAt(s, x, y).avo > terrainAt(s, ...xyOf(s, bestK)).avo);
    if (better) {
      bestD = d;
      bestK = k;
    }
  }
  return bestK;
}

function nearestHostile(s: BattleState, u: BUnit): BUnit | undefined {
  let bestU: BUnit | undefined;
  let bestD = Infinity;
  for (const o of liveUnits(s)) {
    if (!hostile(o.team, u.team)) continue;
    const field = distanceField(s, u, o.x, o.y);
    const d = field[keyOf(s, u.x, u.y)];
    if (d < bestD) {
      bestD = d;
      bestU = o;
    }
  }
  return bestU;
}

export function planUnit(s: BattleState, u: BUnit): AIPlan {
  const here = keyOf(s, u.x, u.y);
  const mode = u.ai?.mode ?? 'charge';
  const stay = (act: AIAct = { kind: 'wait' }): AIPlan => ({ uid: u.uid, to: [u.x, u.y], act });
  const plan = (c: Candidate): AIPlan => {
    const [x, y] = xyOf(s, c.tile);
    return { uid: u.uid, to: [x, y], act: c.act };
  };

  if (mode === 'idle') return stay();
  const stationary = mode === 'hold' || mode === 'boss' || (u.ai?.aggro !== undefined && mode !== 'charge') || (u.ai?.wakeTurn !== undefined && mode !== 'charge');
  const tiles = stationary ? [here] : stopTiles(s, u, reachable(s, u));

  if (mode === 'flee' && u.ai?.goal) {
    const [gx, gy] = u.ai.goal;
    if (u.x === gx && u.y === gy) return stay({ kind: 'escape' });
    const k = advanceToward(s, u, tiles, gx, gy);
    const [x, y] = xyOf(s, k);
    return { uid: u.uid, to: [x, y], act: x === gx && y === gy ? { kind: 'escape' } : { kind: 'wait' } };
  }

  // Healers (and anyone holding a staff) mend badly hurt friends first.
  const heal = best(healCandidates(s, u, tiles));
  if (heal && (mode === 'healer' || heal.score > 40)) return plan(heal);

  if (mode === 'raider') {
    const open = Object.entries(s.villages).filter(([, v]) => v === 'open').map(([k]) => k.split(',').map(Number) as [number, number]);
    const reachableVillage = tiles.find((k) => open.some(([x, y]) => keyOf(s, x, y) === k));
    if (reachableVillage !== undefined) {
      const [x, y] = xyOf(s, reachableVillage);
      const atk = best(attackCandidates(s, u, [reachableVillage]));
      return { uid: u.uid, to: [x, y], act: atk && atk.score > 0 ? atk.act : { kind: 'wait' } };
    }
    const atk = best(attackCandidates(s, u, tiles));
    if (atk && atk.score > 5) return plan(atk);
    if (open.length) {
      let target = open[0];
      let bd = Infinity;
      for (const v of open) {
        const d = dist({ x: v[0], y: v[1] }, u);
        if (d < bd) {
          bd = d;
          target = v;
        }
      }
      const k = advanceToward(s, u, tiles, target[0], target[1]);
      const [x, y] = xyOf(s, k);
      return { uid: u.uid, to: [x, y], act: { kind: 'wait' } };
    }
  }

  const atk = best(attackCandidates(s, u, tiles));
  if (atk && (atk.score > -5 || mode === 'charge')) return plan(atk);
  if (stationary || mode === 'guard' || mode === 'healer' && !u.items.some((it) => getItem(it.id).kind === 'weapon')) {
    if (mode === 'healer') {
      // Drift toward the nearest friend so the healer stays useful.
      const friend = liveUnits(s).filter((o) => o.uid !== u.uid && friendly(o.team, u.team) && !staffIndices(o).length).sort((a, b) => dist(a, u) - dist(b, u))[0];
      if (friend && dist(friend, u) > 2) {
        const k = advanceToward(s, u, tiles, friend.x, friend.y);
        const [x, y] = xyOf(s, k);
        return { uid: u.uid, to: [x, y], act: { kind: 'wait' } };
      }
    }
    return stay();
  }
  const foe = nearestHostile(s, u);
  if (!foe) return stay();
  const k = advanceToward(s, u, tiles, foe.x, foe.y);
  const [x, y] = xyOf(s, k);
  return { uid: u.uid, to: [x, y], act: { kind: 'wait' } };
}

/** Units of the current phase's team in the order they act: closest to a hostile first, healers last. */
export function actingOrder(s: BattleState): BUnit[] {
  const team = s.phase;
  const units = liveUnits(s).filter((u) => u.team === team && !u.done);
  const score = (u: BUnit) => {
    let d = Infinity;
    for (const o of liveUnits(s)) if (hostile(o.team, u.team)) d = Math.min(d, dist(o, u));
    return (u.ai?.mode === 'healer' ? 1000 : 0) + d;
  };
  return units.sort((a, b) => score(a) - score(b));
}
