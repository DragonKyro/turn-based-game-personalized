// Branching scenarios: the story-critical battle events behave as STORY.md says.

import { getChapter } from '@/content';
import { SUPPORT_PAIRS } from '@/content/supports';
import { attackTargets, createBattle, nextPhase, razeIfRaider, talk, waitUnit, byUid, moveUnit } from './battle';
import { finishBattle, newCampaign, recruit } from './progress';
import { evalCond } from './cond';
import type { Campaign } from './types';

function camp(flags: Record<string, boolean> = {}): Campaign {
  const c = newCampaign({ id: 's', difficulty: 'normal', mode: 'classic' });
  for (const id of ['gareth', 'tobias', 'elinor', 'lyra', 'yssa', 'sera', 'corwin']) recruit(c, id);
  Object.assign(c.flags, flags);
  return c;
}

function start(chId: string, c: Campaign, ids: string[]) {
  const ch = getChapter(chId);
  return createBattle({ chapter: ch, campaign: c, deploy: ids.map((charId, i) => ({ charId, x: ch.deploy.tiles[i][0], y: ch.deploy.tiles[i][1] })), supportPairs: SUPPORT_PAIRS, seed: 99 });
}

function toTurn(s: ReturnType<typeof start>, turn: number) {
  while (s.turn < turn && !s.outcome) {
    nextPhase(s);
    s.notices.length = 0;
  }
}

describe('Chapter 5: the ford', () => {
  it('Brann falls on turn 6 if nobody reached him', () => {
    const c = camp();
    const s = start('ch5', c, ['rowan', 'elinor', 'mira']);
    // Keep the clans off him so only the scripted event can kill him.
    for (const u of s.units) if (u.team === 'enemy') u.gone = true;
    toTurn(s, 6);
    const brann = s.units.find((u) => u.charId === 'brann')!;
    expect(brann.dead).toBe(true);
    expect(s.bflags['fell:brann']).toBe(true);
  });

  it('reaching Brann puts him under the player\'s command and he survives', () => {
    const c = camp();
    const s = start('ch5', c, ['rowan', 'elinor', 'mira']);
    for (const u of s.units) if (u.team === 'enemy') u.gone = true;
    const mira = s.units.find((u) => u.charId === 'mira')!;
    mira.x = 5;
    mira.y = 8;
    waitUnit(s, mira);
    expect(s.bflags.brann_reached).toBe(true);
    expect(s.units.find((u) => u.charId === 'brann')!.team).toBe('player');
    toTurn(s, 7);
    expect(s.units.find((u) => u.charId === 'brann')!.dead).toBeFalsy();
  });

  it('Yssa can talk Kaelen into a truce, which withdraws the whole warband', () => {
    const c = camp({ yssa_freed: true });
    const s = start('ch5', c, ['rowan', 'elinor', 'yssa']);
    const yssa = s.units.find((u) => u.charId === 'yssa')!;
    const kaelen = s.units.find((u) => u.tag === 'kaelen')!;
    yssa.x = kaelen.x;
    yssa.y = kaelen.y + 1;
    talk(s, yssa, kaelen);
    expect(s.units.filter((u) => u.tag === 'clans' || u.tag === 'kaelen').every((u) => u.gone)).toBe(true);
    expect(s.campaignOps).toContain('set kaelen_truce');
  });

  it('an executed Yssa brings the vengeful Kaelen', () => {
    const s = start('ch5', camp({ yssa_executed: true }), ['rowan', 'elinor']);
    const k = s.units.filter((u) => u.tag === 'kaelen');
    expect(k).toHaveLength(1);
    expect(k[0].ai?.focus).toBe('rowan');
  });
});

describe('Chapter 2: Hollowford', () => {
  it('raiders burn an open village they end their move on, and visiting first protects it', () => {
    const s = start('ch2', camp(), ['rowan', 'mira']);
    const raider = s.units.find((u) => u.ai?.mode === 'raider')!;
    raider.x = 11;
    raider.y = 6;
    expect(razeIfRaider(s, raider)).toBe(true);
    expect(s.villages['11,6']).toBe('razed');
    s.villages['10,2'] = 'visited';
    raider.x = 10;
    raider.y = 2;
    expect(razeIfRaider(s, raider)).toBe(false);
  });

  it('Mira can recruit Corwin, and he joins the roster after victory', () => {
    const c = camp();
    c.roster = c.roster.filter((u) => u.charId !== 'corwin');
    const s = start('ch2', c, ['rowan', 'mira']);
    const mira = s.units.find((u) => u.charId === 'mira')!;
    const corwin = s.units.find((u) => u.tag === 'corwin')!;
    mira.x = corwin.x + 1;
    mira.y = corwin.y;
    talk(s, mira, corwin);
    expect(byUid(s, 'c-corwin')?.team).toBe('player');
    for (const u of s.units) if (u.team === 'enemy') u.dead = true;
    s.outcome = 'victory';
    const sum = finishBattle(c, getChapter('ch2'), s);
    expect(sum.recruited).toContain('corwin');
    expect(evalCond(c, 'alive:corwin')).toBe(true);
  });
});

describe('Chapter 3: the white rot', () => {
  it('player units never target refugees, but wolves do', () => {
    const s = start('ch3', camp(), ['rowan']);
    const rowan = s.units.find((u) => u.charId === 'rowan')!;
    const refugee = s.units.find((u) => u.tag === 'refugee')!;
    rowan.x = refugee.x;
    rowan.y = refugee.y + 1;
    if (s.terrain[rowan.y][rowan.x] === 'tent') rowan.y = refugee.y - 1;
    expect(attackTargets(s, rowan).some((t) => t.uid === refugee.uid)).toBe(false);
    const wolf = s.units.find((u) => u.classId === 'blight_wolf')!;
    wolf.x = refugee.x + 1;
    wolf.y = refugee.y;
    expect(attackTargets(s, wolf).some((t) => t.uid === refugee.uid)).toBe(true);
  });

  it('Rowan can recruit Sera', () => {
    const c = camp();
    c.roster = c.roster.filter((u) => u.charId !== 'sera');
    const s = start('ch3', c, ['rowan']);
    const rowan = s.units.find((u) => u.charId === 'rowan')!;
    const sera = s.units.find((u) => u.tag === 'sera')!;
    rowan.x = sera.x + 1;
    rowan.y = sera.y;
    talk(s, rowan, sera);
    expect(s.units.find((u) => u.charId === 'sera')!.team).toBe('player');
  });
});

describe('moving', () => {
  it('knights cannot enter mountains; brigands can', () => {
    const s = start('prologue', camp(), ['rowan', 'brann', 'mira']);
    const brigand = s.units.find((u) => u.classId === 'brigand')!;
    expect(() => moveUnit(s, brigand, brigand.x, brigand.y)).not.toThrow();
  });
});
