// Movement and range. Tiles are keyed as y * w + x.

import { getClass } from './data/classes';
import { getItem } from './data/items';
import { TERRAIN } from './data/terrain';
import { canWield, hasSkill, hostile, movOf, unitAt } from './stats';
import type { BattleState, BUnit, ItemDef, UnitData } from './types';

export interface ReachNode {
  cost: number;
  prev: number;
}
export type ReachMap = Map<number, ReachNode>;

export const keyOf = (s: BattleState, x: number, y: number) => y * s.w + x;
export const xyOf = (s: BattleState, k: number): [number, number] => [k % s.w, Math.floor(k / s.w)];

export function tileCost(s: BattleState, u: UnitData, x: number, y: number): number | undefined {
  const t = s.terrain[y]?.[x];
  if (!t) return undefined;
  return TERRAIN[t].cost[getClass(u.classId).moveType];
}

/** Dijkstra over move costs. Hostile units block (unless Pass); friends can be walked through. */
export function reachable(s: BattleState, u: BUnit, mov = movOf(u), from: { x: number; y: number } = u): ReachMap {
  const out: ReachMap = new Map();
  const start = keyOf(s, from.x, from.y);
  out.set(start, { cost: 0, prev: -1 });
  const pass = hasSkill(u, 'pass');
  // Small grids and small costs: a bucket queue is plenty.
  const buckets: number[][] = [[start]];
  for (let c = 0; c < buckets.length; c++) {
    const bucket = buckets[c];
    if (!bucket) continue;
    for (const k of bucket) {
      const node = out.get(k)!;
      if (node.cost !== c) continue;
      const [x, y] = xyOf(s, k);
      for (const [dx, dy] of DIRS) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= s.w || ny >= s.h) continue;
        const step = tileCost(s, u, nx, ny);
        if (step === undefined) continue;
        const nc = c + step;
        if (nc > mov) continue;
        const occ = unitAt(s, nx, ny);
        if (occ && occ.uid !== u.uid && hostile(occ.team, u.team) && !pass) continue;
        const nk = keyOf(s, nx, ny);
        const prev = out.get(nk);
        if (prev && prev.cost <= nc) continue;
        out.set(nk, { cost: nc, prev: k });
        (buckets[nc] ??= []).push(nk);
      }
    }
  }
  return out;
}

export const DIRS: [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

/** Reachable tiles the unit may stop on (not occupied by someone else). */
export function stopTiles(s: BattleState, u: BUnit, reach: ReachMap): number[] {
  const out: number[] = [];
  for (const k of reach.keys()) {
    const [x, y] = xyOf(s, k);
    const occ = unitAt(s, x, y);
    if (!occ || occ.uid === u.uid) out.push(k);
  }
  return out;
}

export function pathTo(reach: ReachMap, k: number): number[] {
  const path: number[] = [];
  let cur = k;
  while (cur !== -1 && reach.has(cur)) {
    path.push(cur);
    cur = reach.get(cur)!.prev;
  }
  return path.reverse();
}

export function weaponRange(u: UnitData, w: ItemDef, artRange = 0): [number, number] {
  const [lo, hi] = w.range ?? [1, 1];
  const bonus = w.wtype === 'bow' && hasSkill(u, 'longshot') ? 1 : 0;
  return [lo, hi + bonus + artRange];
}

/** Every [min,max] range the unit can attack at with its wieldable weapons. */
export function attackRanges(u: UnitData): [number, number][] {
  const out: [number, number][] = [];
  for (const st of u.items) {
    const it = getItem(st.id);
    if (it.kind === 'weapon' && canWield(u, it)) out.push(weaponRange(u, it));
  }
  return out;
}

export function staffRanges(u: UnitData): number {
  let r = 0;
  for (const st of u.items) {
    const it = getItem(st.id);
    if (it.kind === 'staff' && canWield(u, it) && it.staff !== 'area_heal') r = Math.max(r, it.staffRange ?? 1);
  }
  return r;
}

/** Tiles within any of `ranges` from any of `origins` (Manhattan). */
export function tilesInRange(s: BattleState, origins: number[], ranges: [number, number][]): Set<number> {
  const out = new Set<number>();
  if (!ranges.length) return out;
  const maxR = Math.max(...ranges.map((r) => r[1]));
  for (const o of origins) {
    const [ox, oy] = xyOf(s, o);
    for (let dy = -maxR; dy <= maxR; dy++)
      for (let dx = -maxR; dx <= maxR; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (!ranges.some(([lo, hi]) => d >= lo && d <= hi)) continue;
        const x = ox + dx;
        const y = oy + dy;
        if (x < 0 || y < 0 || x >= s.w || y >= s.h) continue;
        out.add(keyOf(s, x, y));
      }
  }
  return out;
}

/** Tiles the unit could attack next turn (danger zone / enemy range display). */
export function threatTiles(s: BattleState, u: BUnit): Set<number> {
  const stationary = u.ai && (u.ai.mode === 'hold' || u.ai.mode === 'boss' || u.ai.mode === 'idle');
  const origins = stationary ? [keyOf(s, u.x, u.y)] : stopTiles(s, u, reachable(s, u));
  return tilesInRange(s, origins, attackRanges(u));
}

/** Closest free tile to (x, y) the unit could stand on (for spawns). */
export function nearestFree(s: BattleState, u: UnitData, x: number, y: number): [number, number] | null {
  for (let r = 0; r < Math.max(s.w, s.h); r++)
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) !== r) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= s.w || ny >= s.h) continue;
        if (tileCost(s, u, nx, ny) === undefined) continue;
        if (unitAt(s, nx, ny)) continue;
        return [nx, ny];
      }
  return null;
}

/** Movement-cost distance field from a tile for this unit (ignores units) — AI pathing toward far goals. */
export function distanceField(s: BattleState, u: UnitData, gx: number, gy: number): Int32Array {
  const INF = 1 << 29;
  const d = new Int32Array(s.w * s.h).fill(INF);
  const start = keyOf(s, gx, gy);
  d[start] = 0;
  const buckets: number[][] = [[start]];
  for (let c = 0; c < buckets.length; c++) {
    const bucket = buckets[c];
    if (!bucket) continue;
    for (const k of bucket) {
      if (d[k] !== c) continue;
      const [x, y] = xyOf(s, k);
      // Cost of entering (x,y) from a neighbour = cost of (x,y).
      const here = tileCost(s, u, x, y) ?? 1;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= s.w || ny >= s.h) continue;
        if (tileCost(s, u, nx, ny) === undefined) continue;
        const nk = keyOf(s, nx, ny);
        const nc = c + here;
        if (nc < d[nk]) {
          d[nk] = nc;
          (buckets[nc] ??= []).push(nk);
        }
      }
    }
  }
  return d;
}
