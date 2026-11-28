// Content lint: maps, units, events, scripts, conditions and effects.
// Run by `npm run validate` and by the test suite (validate.test.ts).

import { CLASSES } from '@/game/data/classes';
import { CHARACTERS } from '@/game/data/characters';
import { ITEMS } from '@/game/data/items';
import { LEGEND, TERRAIN } from '@/game/data/terrain';
import { checkCondSyntax } from '@/game/cond';
import { applyOp, newCampaign } from '@/game/progress';
import type { ChapterDef, UnitSpawn } from '@/game/types';
import { CAST } from './cast';
import { CHAPTER_LIST, CHAPTERS, ENDINGS } from './index';
import { parseScript, type Step } from './script';
import { SUPPORTS } from './supports';
import { hasBackdrop } from '@/art/backdrops';

const BATTLE_OPS = new Set(['recruit', 'ally', 'enemy', 'retreat', 'wake', 'bflag', 'win', 'slay']);

export function validateContent(): string[] {
  const errors: string[] = [];
  const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);

  const checkOps = (where: string, ops: string, battle: boolean) => {
    for (const raw of ops.split(';')) {
      const op = raw.trim();
      if (!op) continue;
      const [cmd, a, b] = op.split(/\s+/);
      if (battle && BATTLE_OPS.has(cmd)) continue;
      try {
        const c = newCampaign({ id: 'v', difficulty: 'normal', mode: 'casual' });
        applyOp(c, op, 'v');
      } catch (e) {
        err(where, `bad effect "${op}": ${(e as Error).message}`);
      }
      if ((cmd === 'join' || cmd === 'leave' || cmd === 'kill' || cmd === 'return') && !CHARACTERS[a]) err(where, `effect "${op}": unknown character ${a}`);
      if (cmd === 'item' && !ITEMS[a]) err(where, `effect "${op}": unknown item`);
      if (cmd === 'give' && (!CHARACTERS[a] || !ITEMS[b])) err(where, `effect "${op}": unknown character or item`);
      if (cmd === 'promote' && (!CHARACTERS[a] || !CLASSES[b])) err(where, `effect "${op}": unknown character or class`);
    }
  };

  const checkScript = (where: string, src: string, battle = false) => {
    let steps: Step[];
    try {
      steps = parseScript(src);
    } catch (e) {
      err(where, (e as Error).message);
      return;
    }
    const labels = new Set(steps.filter((s) => s.t === 'label').map((s) => (s as { name: string }).name));
    for (const st of steps) {
      if (st.t === 'line' && st.who && !CAST[st.who]) err(where, `unknown speaker "${st.who}"`);
      if (st.t === 'bg' && !hasBackdrop(st.id)) err(where, `unknown backdrop "${st.id}"`);
      if (st.t === 'goto') {
        if (st.label !== 'end' && !labels.has(st.label)) err(where, `jump to unknown label "${st.label}"`);
        if (st.if) for (const e of checkCondSyntax(st.if)) err(where, e);
      }
      if (st.t === 'do') checkOps(where, st.ops, battle);
      if (st.t === 'choice')
        for (const o of st.options) {
          if (o.goto && o.goto !== 'end' && !labels.has(o.goto)) err(where, `choice jumps to unknown label "${o.goto}"`);
          if (o.ops) checkOps(where, o.ops, battle);
          if (o.if) for (const e of checkCondSyntax(o.if)) err(where, e);
        }
    }
  };

  const ids = new Set<string>();
  for (const ch of CHAPTER_LIST) {
    const W = `chapter ${ch.id}`;
    if (ids.has(ch.id)) err(W, 'duplicate id');
    ids.add(ch.id);
    const rows = ch.map.rows;
    const w = rows[0]?.length ?? 0;
    rows.forEach((r, y) => {
      if (r.length !== w) err(W, `map row ${y} has length ${r.length}, expected ${w}`);
      for (const c of r) if (!LEGEND[c]) err(W, `map row ${y}: unknown character "${c}"`);
    });
    const terrainAt = (x: number, y: number) => LEGEND[rows[y]?.[x] ?? ''];
    const occupied = new Map<string, string>();
    const place = (sp: UnitSpawn, what: string, track = true) => {
      const t = terrainAt(sp.x, sp.y);
      if (!t) return err(W, `${what} at ${sp.x},${sp.y} is off the map`);
      const classId = sp.class ?? (sp.char ? CHARACTERS[sp.char]?.classId : undefined);
      if (!classId || !CLASSES[classId]) return err(W, `${what}: unknown class ${classId}`);
      if (sp.char && !CHARACTERS[sp.char]) err(W, `${what}: unknown character ${sp.char}`);
      const mt = CLASSES[classId].moveType;
      if (TERRAIN[t].cost[mt] === undefined) err(W, `${what} (${classId}) stands on impassable ${t} at ${sp.x},${sp.y}`);
      for (const it of sp.items ?? []) if (!ITEMS[it]) err(W, `${what}: unknown item ${it}`);
      if (sp.accessory && !ITEMS[sp.accessory]) err(W, `${what}: unknown accessory ${sp.accessory}`);
      if (sp.cast && !CAST[sp.cast]) err(W, `${what}: unknown cast ${sp.cast}`);
      if (sp.if) for (const e of checkCondSyntax(sp.if)) err(W, `${what}: ${e}`);
      const k = `${sp.x},${sp.y}`;
      if (track && !sp.if && !sp.hard) {
        if (occupied.has(k)) err(W, `${what} overlaps ${occupied.get(k)} at ${k}`);
        occupied.set(k, what);
      }
    };
    ch.deploy.tiles.forEach(([x, y], i) => {
      const t = terrainAt(x, y);
      if (!t || TERRAIN[t].cost.foot === undefined) err(W, `deploy tile ${i} at ${x},${y} is impassable`);
      occupied.set(`${x},${y}`, `deploy tile ${i}`);
    });
    if (ch.deploy.tiles.length < Math.min(ch.deploy.max, 1)) err(W, 'no deploy tiles');
    (ch.joins ?? []).forEach((sp, i) => place(sp, `join ${i} (${sp.char})`));
    ch.units.forEach((sp, i) => place(sp, `unit ${i} (${sp.name ?? sp.char ?? sp.class})`));
    const tags = new Set([...(ch.joins ?? []), ...ch.units, ...(ch.events ?? []).flatMap((e) => e.spawn ?? [])].flatMap((u) => [u.tag, u.char]).filter(Boolean) as string[]);
    if (ch.objective.type === 'boss' && !ch.units.some((u) => u.boss) && !(ch.events ?? []).some((e) => e.spawn?.some((u) => u.boss))) err(W, 'boss objective without a boss');
    if (ch.objective.type === 'defend' && !tags.has(ch.objective.tag)) err(W, `defend target ${ch.objective.tag} not on the map`);
    if (ch.objective.type === 'seize' && terrainAt(ch.objective.x, ch.objective.y) === undefined) err(W, 'seize tile off the map');
    const evIds = new Set<string>();
    for (const e of ch.events ?? []) {
      const E = `${W} event ${e.id}`;
      if (evIds.has(e.id)) err(E, 'duplicate event id');
      evIds.add(e.id);
      if (e.scene) checkScript(E, e.scene, true);
      if (e.do) checkOps(E, e.do, true);
      if (e.if) for (const x of checkCondSyntax(e.if)) err(E, x);
      e.spawn?.forEach((sp, i) => place(sp, `${e.id} spawn ${i}`, false));
      if (e.reward?.item && !ITEMS[e.reward.item]) err(E, `unknown reward item ${e.reward.item}`);
      const on = e.on;
      if ('talk' in on) {
        if (!CHARACTERS[on.talk[0]]) err(E, `talker ${on.talk[0]} is not a playable character`);
        if (!tags.has(on.talk[1])) err(E, `talk target ${on.talk[1]} is not on the map`);
      }
      if ('defeat' in on && !tags.has(on.defeat)) err(E, `defeat target ${on.defeat} is not on the map`);
      if ('visit' in on && terrainAt(on.visit[0], on.visit[1]) !== 'village') err(E, `visit target ${on.visit} is not a village tile`);
      if ('reach' in on && !tags.has(on.tag)) err(E, `reach target ${on.tag} is not on the map`);
      if (e.do)
        for (const op of e.do.split(';').map((x) => x.trim().split(/\s+/))) {
          if (['recruit', 'ally', 'enemy', 'retreat', 'slay'].includes(op[0]) && !tags.has(op[1])) err(E, `${op[0]} target ${op[1]} is not on the map`);
        }
    }
    for (const c of ch.chests ?? []) {
      if (c.item && !ITEMS[c.item]) err(W, `chest at ${c.x},${c.y}: unknown item ${c.item}`);
      if (!terrainAt(c.x, c.y)) err(W, `chest at ${c.x},${c.y} is off the map`);
    }
    checkScript(`${W} intro`, ch.intro);
    checkScript(`${W} outro`, ch.outro);
    for (const n of ch.next ?? []) {
      if (n.to !== 'ending' && !CHAPTERS[n.to]) err(W, `next → unknown chapter ${n.to}`);
      if (n.if) for (const x of checkCondSyntax(n.if)) err(W, x);
    }
    for (const t of ch.unlocks ?? []) {
      if (!CHAPTERS[t.tale] || CHAPTERS[t.tale].kind !== 'tale') err(W, `unlocks unknown tale ${t.tale}`);
      if (t.if) for (const x of checkCondSyntax(t.if)) err(W, x);
    }
    if (ch.kind === 'tale' && ch.hero && !CHARACTERS[ch.hero]) err(W, `unknown hero ${ch.hero}`);
    if (ch.kind === 'main' && !ch.next?.length) err(W, 'main chapter without next');
    for (const b of ch.bonus ?? []) if (b.reward?.item && !ITEMS[b.reward.item]) err(W, `bonus ${b.id}: unknown item`);
    for (const f of (ch.deploy.forced ?? [])) if (!CHARACTERS[f]) err(W, `forced unknown character ${f}`);
  }
  for (const s of SUPPORTS) {
    if (!CHARACTERS[s.a] || !CHARACTERS[s.b]) err(`support ${s.a}-${s.b}`, 'unknown character');
    s.ranks.forEach((r, i) => checkScript(`support ${s.a}-${s.b} ${'CBA'[i]}`, r));
  }
  for (const e of ENDINGS) {
    checkScript(`ending ${e.id}`, e.script);
    if (e.if) for (const x of checkCondSyntax(e.if)) err(`ending ${e.id}`, x);
  }
  return errors;
}

/** Prints the map with units overlaid (debugging aid). */
export function mapPicture(ch: ChapterDef): string {
  const grid = ch.map.rows.map((r) => [...r]);
  for (const [x, y] of ch.deploy.tiles) grid[y][x] = '@';
  for (const u of ch.joins ?? []) grid[u.y][u.x] = 'J';
  for (const u of ch.units) grid[u.y][u.x] = u.boss ? 'B' : (u.team ?? 'enemy') === 'enemy' ? 'E' : u.team === 'ally' ? 'A' : 'O';
  return grid.map((r) => r.join('')).join('\n');
}
