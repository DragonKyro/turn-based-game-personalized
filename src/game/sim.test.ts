// Auto-plays every chapter with the AI controlling both sides: catches engine
// crashes, impossible maps and broken events. Not a balance test, but it
// prints the outcome so a chapter the AI can never win stands out.

import { CHAPTER_LIST } from '@/content';
import { SUPPORT_PAIRS } from '@/content/supports';
import { actingOrder, planUnit } from './ai';
import { attack, byUid, createBattle, escape, moveUnit, nextPhase, razeIfRaider, useStaff, waitUnit } from './battle';
import { advance, finishBattle, newCampaign, recruit } from './progress';
import type { BattleState, Campaign, ChapterDef } from './types';
import { CHARACTERS } from './data/characters';
import { rollLevel } from './leveling';

function autoPlay(s: BattleState, maxTurns = 30): void {
  for (let guard = 0; guard < 4000 && !s.outcome && s.turn <= maxTurns; guard++) {
    const u = actingOrder(s)[0];
    if (!u) {
      nextPhase(s);
      s.notices.length = 0;
      continue;
    }
    if (u.team === 'player' && !u.ai) u.ai = { mode: 'charge' };
    const plan = planUnit(s, u);
    if (plan.to[0] !== u.x || plan.to[1] !== u.y) {
      moveUnit(s, u, plan.to[0], plan.to[1]);
      razeIfRaider(s, u);
    }
    const a = plan.act;
    if (a.kind === 'attack') {
      const t = byUid(s, a.target)!;
      attack(s, u, t, a.weaponIndex);
    } else if (a.kind === 'staff') useStaff(s, u, a.itemIndex, byUid(s, a.target) ?? null);
    else if (a.kind === 'escape') escape(s, u);
    else waitUnit(s, u);
    u.done = true;
    if (u.team === 'player') u.cantoLeft = undefined;
    s.notices.length = 0;
  }
}

/** Roughly how many levels a typical army has gained by this point in the story. */
const PROGRESS: Record<string, number> = { prologue: 0, ch1: 1, ch2: 2, tale_corwin: 3, ch3: 3, tale_mira: 4, ch4: 4, tale_sera: 5, ch5: 5, ch6: 6, ch7c: 8, ch7t: 8 };

function campaignFor(ch: ChapterDef): Campaign {
  const c = newCampaign({ id: 'test', difficulty: 'normal', mode: 'casual' });
  // Give later chapters a plausible roster, levelled with real growth rolls.
  for (const id of ['gareth', 'tobias', 'corwin', 'sera', 'lyra', 'elinor', 'yssa']) if (CHARACTERS[id]) recruit(c, id);
  const rng = { rng: 4242 };
  for (const u of c.roster) for (let i = 0; i < (PROGRESS[ch.id] ?? 4); i++) if (u.level < 20) rollLevel(rng, u);
  c.flags.yssa_freed = true;
  c.route = ch.route;
  return c;
}

describe('every chapter can be played by the AI without errors', () => {
  for (const ch of CHAPTER_LIST) {
    it(`${ch.id}: ${ch.title}`, () => {
      const c = campaignFor(ch);
      const forced = ch.deploy.forced ?? [];
      const ids = [...new Set([...forced, ...c.roster.map((u) => u.charId!)])].filter((id) => !(ch.joins ?? []).some((j) => j.char === id) && !ch.units.some((sp) => sp.char === id));
      const deploy = ids.slice(0, Math.min(ch.deploy.max, ch.deploy.tiles.length)).map((charId, i) => ({ charId, x: ch.deploy.tiles[i][0], y: ch.deploy.tiles[i][1] }));
      const s = createBattle({ chapter: ch, campaign: c, deploy, supportPairs: SUPPORT_PAIRS, seed: 12345 });
      expect(s.units.filter((u) => u.team === 'player').length).toBeGreaterThan(0);
      autoPlay(s);
      console.log(`${ch.id}: ${s.outcome ?? 'unfinished'} on turn ${s.turn}`);
      if (s.outcome === 'victory') {
        finishBattle(c, ch, s);
        advance(c, ch);
      }
    });
  }
});
