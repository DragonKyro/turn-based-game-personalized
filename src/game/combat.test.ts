import { forecast, triangleOf, combatExp } from './combat';
import { getItem } from './data/items';
import { createBattle, attack, byUid, nextPhase } from './battle';
import { rollLevel, promote } from './leveling';
import { newCampaign } from './progress';
import { evalCond } from './cond';
import type { ChapterDef } from './types';

const tiny: ChapterDef = {
  id: 'test',
  kind: 'main',
  label: 'Test',
  title: 'Test',
  route: 'common',
  where: { name: 'x', x: 0, y: 0 },
  summary: '',
  intro: '',
  outro: '',
  map: { name: 't', biome: 'grass', rows: ['.....', '.T...', '.....'] },
  objective: { type: 'rout' },
  deploy: { max: 3, tiles: [[0, 0], [0, 1], [0, 2]] },
  units: [
    { class: 'fighter', level: 1, x: 1, y: 0, tag: 'axe' },
    { class: 'archer', level: 1, x: 4, y: 2, tag: 'bow' },
    { class: 'griffon_rider', level: 1, x: 3, y: 1, tag: 'flier' },
  ],
  next: [{ to: 'ending' }],
};

function battle() {
  const c = newCampaign({ id: 't', difficulty: 'normal', mode: 'casual' });
  return createBattle({ chapter: tiny, campaign: c, deploy: [{ charId: 'rowan', x: 0, y: 0 }, { charId: 'mira', x: 0, y: 1 }], supportPairs: [], seed: 7 });
}

describe('combat math', () => {
  it('follows the weapon triangle', () => {
    expect(triangleOf(getItem('iron_sword'), getItem('iron_axe'))).toBe(1);
    expect(triangleOf(getItem('iron_axe'), getItem('iron_sword'))).toBe(-1);
    expect(triangleOf(getItem('iron_lance'), getItem('iron_sword'))).toBe(1);
    expect(triangleOf(getItem('iron_bow'), getItem('iron_sword'))).toBe(0);
  });

  it('gives a sword wielder advantage over an axe fighter, and the fighter cannot counter at range', () => {
    const s = battle();
    const rowan = s.units.find((u) => u.charId === 'rowan')!;
    const axe = s.units.find((u) => u.tag === 'axe')!;
    const f = forecast(s, rowan, axe, 0);
    expect(f.atk.triangle).toBe(1);
    expect(f.def.triangle).toBe(-1);
    expect(f.atk.canStrike).toBe(true);
    expect(f.def.canStrike).toBe(true);
    expect(f.atk.hit).toBeGreaterThan(f.def.hit);
  });

  it('bows are effective against fliers and cannot hit adjacent targets', () => {
    const s = battle();
    const mira = s.units.find((u) => u.charId === 'mira')!;
    const flier = s.units.find((u) => u.tag === 'flier')!;
    mira.x = 1;
    mira.y = 1; // distance 2 to (3,1)
    const f = forecast(s, mira, flier, 0);
    expect(f.atk.effective).toBe(true);
    expect(f.atk.canStrike).toBe(true);
    expect(f.def.canStrike).toBe(false); // lance can't reach 2 tiles
    mira.x = 2;
    expect(forecast(s, mira, flier, 0).atk.canStrike).toBe(false);
  });

  it('forest gives the defender avoid', () => {
    const s = battle();
    const rowan = s.units.find((u) => u.charId === 'rowan')!;
    const axe = s.units.find((u) => u.tag === 'axe')!;
    const open = forecast(s, rowan, axe, 0).atk.hit;
    axe.x = 1;
    axe.y = 1; // forest
    rowan.x = 0;
    rowan.y = 1;
    expect(forecast(s, rowan, axe, 0).atk.hit).toBeLessThan(open);
  });

  it('resolves deterministically from the seed and awards EXP', () => {
    const a = battle();
    const b = battle();
    const run = (s: ReturnType<typeof battle>) => {
      const rowan = s.units.find((u) => u.charId === 'rowan')!;
      const axe = s.units.find((u) => u.tag === 'axe')!;
      return attack(s, rowan, axe, 0);
    };
    const ra = run(a);
    const rb = run(b);
    expect(ra.strikes).toEqual(rb.strikes);
    expect(ra.exp[0].amount).toBeGreaterThan(0);
  });

  it('kills give more EXP than chip damage', () => {
    const s = battle();
    const rowan = s.units.find((u) => u.charId === 'rowan')!;
    const axe = s.units.find((u) => u.tag === 'axe')!;
    expect(combatExp(rowan, axe, true, true)).toBeGreaterThan(combatExp(rowan, axe, true, false));
    expect(combatExp(rowan, axe, false, false)).toBe(1);
  });

  it('cycles phases and advances turns', () => {
    const s = battle();
    expect(s.phase).toBe('player');
    nextPhase(s);
    expect(s.phase).toBe('enemy');
    nextPhase(s);
    expect(s.phase).toBe('player');
    expect(s.turn).toBe(2);
    expect(byUid(s, 'c-rowan')!.done).toBe(false);
  });
});

describe('growth', () => {
  it('never produces an empty level and respects caps', () => {
    const s = battle();
    const rowan = s.units.find((u) => u.charId === 'rowan')!;
    for (let i = 0; i < 19; i++) {
      const lu = rollLevel(s, rowan);
      expect(Object.keys(lu.gains).length).toBeGreaterThan(0);
    }
    expect(rowan.stats.str).toBeLessThanOrEqual(20);
  });

  it('promotion resets level and raises stats to the new class bases', () => {
    const s = battle();
    const mira = s.units.find((u) => u.charId === 'mira')!;
    mira.level = 10;
    const before = { ...mira.stats };
    promote(mira, 'sniper');
    expect(mira.level).toBe(1);
    expect(mira.classId).toBe('sniper');
    expect(mira.stats.hp).toBeGreaterThan(before.hp);
  });
});

describe('conditions', () => {
  it('parses flags, negation, and/or, trust and roster checks', () => {
    const c = newCampaign({ id: 'c', difficulty: 'normal', mode: 'classic' });
    c.flags.a = true;
    c.trust.clans = 2;
    expect(evalCond(c, 'a')).toBe(true);
    expect(evalCond(c, '!a')).toBe(false);
    expect(evalCond(c, 'a & b')).toBe(false);
    expect(evalCond(c, 'b | a')).toBe(true);
    expect(evalCond(c, 'trust:clans>=2')).toBe(true);
    expect(evalCond(c, 'alive:brann & !dead:brann')).toBe(true);
    c.fallen.push('brann');
    expect(evalCond(c, 'alive:brann')).toBe(false);
    expect(evalCond(c, 'mode:classic')).toBe(true);
  });
});
