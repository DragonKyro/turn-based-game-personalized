// Campaign progression: new games, scene/battle effects, finishing battles,
// choosing the next chapter and which tales are open. Pure functions on a Campaign.

import { getItem } from './data/items';
import { checkBonus } from './battle';
import { evalCond, isRecruited, pairKey } from './cond';
import { promote, unitFromCharacter, withUses } from './leveling';
import type { BattleState, Campaign, ChapterDef, FactionTrust, Route, UnitData } from './types';

export const STARTING_ROSTER = ['rowan', 'brann', 'mira'];
export const CONVOY_LIMIT = 100;

export function newCampaign(opts: { id: string; difficulty: Campaign['difficulty']; mode: Campaign['mode'] }): Campaign {
  const now = Date.now();
  return {
    id: opts.id,
    createdAt: now,
    updatedAt: now,
    playMs: 0,
    difficulty: opts.difficulty,
    mode: opts.mode,
    route: 'common',
    chapter: 'prologue',
    completed: [],
    flags: {},
    trust: { crown: 0, thorn: 0, clans: 0 },
    roster: STARTING_ROSTER.map(unitFromCharacter),
    fallen: [],
    departed: [],
    convoy: [{ id: 'vulnerary', uses: 3 }],
    gold: 1000,
    supports: {},
    talesDone: [],
    journal: [],
  };
}

/** Apply one effect op (scene `do:` lines, battle campaign ops). Unknown ops throw. */
export function applyOp(c: Campaign, op: string, chapterId = c.chapter): void {
  const parts = op.trim().split(/\s+/);
  const [cmd, a, b, n] = parts;
  switch (cmd) {
    case 'set':
      c.flags[a] = true;
      break;
    case 'unset':
      delete c.flags[a];
      break;
    case 'trust': {
      const v = Number(b);
      if (!['crown', 'thorn', 'clans'].includes(a) || Number.isNaN(v)) throw new Error(`Bad op "${op}"`);
      c.trust[a as FactionTrust] += v;
      break;
    }
    case 'join':
      recruit(c, a);
      break;
    case 'leave':
      if (!c.departed.includes(a)) c.departed.push(a);
      break;
    case 'return':
      c.departed = c.departed.filter((x) => x !== a);
      break;
    case 'kill':
      if (!c.fallen.includes(a)) c.fallen.push(a);
      break;
    case 'gold':
      c.gold = Math.max(0, c.gold + Number(a));
      break;
    case 'item':
      addToConvoy(c, a);
      break;
    case 'give': {
      const u = c.roster.find((r) => r.charId === a);
      if (u && u.items.length < 5) u.items.push(withUses({ id: b }));
      else addToConvoy(c, b);
      break;
    }
    case 'route':
      c.route = a as Route;
      break;
    case 'support': {
      const pk = pairKey(a, b);
      const cur = c.supports[pk] ?? { points: 0, rank: 0 };
      cur.points += Number(n);
      c.supports[pk] = cur;
      break;
    }
    case 'promote': {
      // Story promotion (ignores level and seals).
      const u = c.roster.find((r) => r.charId === a);
      if (!u) break;
      promote(u, b);
      break;
    }
    case 'journal':
      c.journal.push({ chapter: chapterId, text: op.trim().slice('journal'.length).trim() });
      break;
    default:
      throw new Error(`Unknown effect "${op}"`);
  }
}

export function applyOps(c: Campaign, ops: string, chapterId?: string): void {
  for (const op of ops.split(';')) if (op.trim()) applyOp(c, op, chapterId);
}

export function addToConvoy(c: Campaign, id: string): void {
  getItem(id); // throws on unknown ids
  if (c.convoy.length < CONVOY_LIMIT) c.convoy.push(withUses({ id }));
}

export function recruit(c: Campaign, charId: string, data?: UnitData): void {
  c.departed = c.departed.filter((x) => x !== charId);
  if (c.roster.some((u) => u.charId === charId)) return;
  c.roster.push(data ?? unitFromCharacter(charId));
}

export interface FinishSummary {
  recruited: string[];
  fallen: string[];
  bonus: { text: string; ok: boolean }[];
  gold: number;
}

/** Fold a won battle back into the campaign. */
export function finishBattle(c: Campaign, ch: ChapterDef, s: BattleState): FinishSummary {
  const summary: FinishSummary = { recruited: [], fallen: [], bonus: [], gold: ch.gold ?? 0 };
  for (const u of s.units) {
    if (!u.charId) continue;
    const inRoster = c.roster.findIndex((r) => r.charId === u.charId);
    const mine = u.team === 'player' || (u.team === 'ally' && inRoster >= 0);
    if (!mine) continue;
    if (u.dead) {
      if (!c.fallen.includes(u.charId)) c.fallen.push(u.charId);
      summary.fallen.push(u.charId);
      continue;
    }
    const data: UnitData = {
      uid: `c-${u.charId}`,
      charId: u.charId,
      name: u.name,
      classId: u.classId,
      level: u.level,
      exp: u.exp,
      stats: { ...u.stats },
      growths: { ...u.growths },
      items: u.items.map((it) => ({ ...it })),
      accessory: u.accessory,
      skills: [...u.skills],
      kills: u.kills,
      battles: u.battles + 1,
    };
    if (inRoster >= 0) c.roster[inRoster] = data;
    else {
      recruit(c, u.charId, data);
      summary.recruited.push(u.charId);
    }
  }
  for (const op of s.campaignOps) applyOp(c, op, ch.id);
  c.gold += summary.gold;
  for (const [pk, pts] of Object.entries(s.supportGain)) {
    const cur = c.supports[pk] ?? { points: 0, rank: 0 };
    cur.points += Math.floor(pts) + 1;
    c.supports[pk] = cur;
  }
  for (const b of ch.bonus ?? []) {
    const ok = checkBonus(s, b.check);
    summary.bonus.push({ text: b.text, ok });
    if (!ok) continue;
    if (b.flag) c.flags[b.flag] = true;
    if (b.reward?.item) addToConvoy(c, b.reward.item);
    if (b.reward?.gold) c.gold += b.reward.gold;
  }
  for (const [k, v] of Object.entries(s.bflags)) if (v && !k.includes(':')) c.flags[`${ch.id}.${k}`] = true;
  for (const [k, v] of Object.entries(s.bflags)) if (v && k.startsWith('fell:')) c.flags[`${ch.id}.${k}`] = true;
  if (ch.kind === 'tale') {
    if (!c.talesDone.includes(ch.id)) c.talesDone.push(ch.id);
  } else if (!c.completed.includes(ch.id)) c.completed.push(ch.id);
  return summary;
}

/** After the outro: unlock tales and move to the next main chapter. */
export function advance(c: Campaign, ch: ChapterDef): void {
  for (const t of ch.unlocks ?? []) if (evalCond(c, t.if)) c.flags[`tale:${t.tale}`] = true;
  if (ch.kind === 'tale') return;
  const next = (ch.next ?? []).find((n) => evalCond(c, n.if));
  c.chapter = next?.to ?? 'ending';
}

export function taleAvailable(c: Campaign, t: ChapterDef): boolean {
  if (t.kind !== 'tale' || !c.flags[`tale:${t.id}`] || c.talesDone.includes(t.id)) return false;
  if (t.hero && !isRecruited(c, t.hero)) return false;
  if (t.expires && c.completed.includes(t.expires)) return false;
  return true;
}

export const SUPPORT_THRESHOLDS = [0, 8, 20, 36];

/** Next support rank a pair can view (1..3), or 0. */
export function supportReady(c: Campaign, pk: string, maxRank: number): number {
  const st = c.supports[pk];
  if (!st) return 0;
  const next = st.rank + 1;
  if (next > maxRank) return 0;
  return st.points >= SUPPORT_THRESHOLDS[next] ? next : 0;
}

export function activeRoster(c: Campaign): UnitData[] {
  return c.roster.filter((u) => !c.fallen.includes(u.charId!) && !c.departed.includes(u.charId!));
}
