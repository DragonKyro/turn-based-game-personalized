// Game flow: which screen is showing and what happens next.
// title → (intro scene) → prep → battle → results → (outro scene) → camp → …

import { create } from 'zustand';
import { ENDINGS, getChapter, CHAPTERS } from '@/content';
import { SUPPORT_PAIRS, SUPPORTS } from '@/content/supports';
import { createBattle, type Deployment } from '@/game/battle';
import { evalCond, pairKey } from '@/game/cond';
import { advance, finishBattle, newCampaign, type FinishSummary } from '@/game/progress';
import { unitFromCharacter } from '@/game/leveling';
import type { BattleState, Campaign } from '@/game/types';
import { clearSuspended, loadSuspended, setBattle, useBattle } from './battleStore';
import { activeCampaign, markEnding, saveCampaign, setActiveSlot, updateCampaign, useSave, writeSlot } from './saveStore';

export type Screen =
  | { kind: 'title' }
  | { kind: 'scene'; script: string; next: SceneNext; chapterId?: string; label?: string }
  | { kind: 'prep'; chapterId: string }
  | { kind: 'battle'; chapterId: string }
  | { kind: 'results'; chapterId: string; summary: FinishSummary }
  | { kind: 'defeat'; chapterId: string; reason: string }
  | { kind: 'camp' }
  | { kind: 'ending'; endingId: string };

/** What happens when a scene finishes (kept as data so scenes can be resumed). */
export type SceneNext = { to: 'prep'; chapterId: string } | { to: 'outroDone'; chapterId: string } | { to: 'camp' } | { to: 'title' };

interface FlowState {
  screen: Screen;
}

export const useFlow = create<FlowState>(() => ({ screen: { kind: 'title' } }));

const go = (screen: Screen) => useFlow.setState({ screen });

export function toTitle(): void {
  setActiveSlot(null);
  setBattle(null, null);
  go({ kind: 'title' });
}

export function newGame(slot: number, difficulty: Campaign['difficulty'], mode: Campaign['mode']): void {
  const c = newCampaign({ id: `slot${slot}-${Date.now().toString(36)}`, difficulty, mode });
  writeSlot(slot, c);
  clearSuspended(slot);
  setActiveSlot(slot);
  startChapter('prologue');
}

export function continueGame(slot: number): void {
  setActiveSlot(slot);
  const c = activeCampaign();
  if (!c) return toTitle();
  const suspended = loadSuspended(slot);
  if (suspended && CHAPTERS[suspended.chapterId] && !suspended.outcome) {
    setBattle(suspended, slot);
    return go({ kind: 'battle', chapterId: suspended.chapterId });
  }
  if (c.pendingOutro) return playOutro(c.pendingOutro);
  // After an act ending has been seen, Continue goes back to camp (supports, journal…).
  if (c.chapter === 'ending' && !c.ending) return showEnding();
  if (c.completed.length === 0) return startChapter(c.chapter);
  go({ kind: 'camp' });
}

export function toCamp(): void {
  go({ kind: 'camp' });
}

/** Intro scene, then preparations (or straight into battle when there's nothing to choose). */
export function startChapter(chapterId: string): void {
  const ch = getChapter(chapterId);
  go({ kind: 'scene', script: ch.intro, next: { to: 'prep', chapterId }, chapterId, label: `${ch.label}: ${ch.title}` });
}

export function sceneDone(next: SceneNext): void {
  switch (next.to) {
    case 'prep':
      return toPrep(next.chapterId);
    case 'outroDone':
      return outroDone(next.chapterId);
    case 'camp':
      return go({ kind: 'camp' });
    case 'title':
      return toTitle();
  }
}

export function toPrep(chapterId: string): void {
  const ch = getChapter(chapterId);
  // Nothing to choose: deploy the forced units in order and go.
  const forced = ch.deploy.forced ?? [];
  if (forced.length >= ch.deploy.max || ch.deploy.max === 0) {
    const deploy = forced.slice(0, ch.deploy.tiles.length).map((charId, i) => ({ charId, x: ch.deploy.tiles[i][0], y: ch.deploy.tiles[i][1] }));
    return beginBattle(chapterId, deploy);
  }
  go({ kind: 'prep', chapterId });
}

export function beginBattle(chapterId: string, deploy: Deployment[]): void {
  const c = activeCampaign()!;
  const ch = getChapter(chapterId);
  const s = createBattle({ chapter: ch, campaign: c, deploy, supportPairs: SUPPORT_PAIRS });
  setBattle(s, useSave.getState().active);
  go({ kind: 'battle', chapterId });
}

export function battleWon(s: BattleState): void {
  const ch = getChapter(s.chapterId);
  const slot = useSave.getState().active;
  let summary: FinishSummary | null = null;
  updateCampaign((c) => {
    summary = finishBattle(c, ch, s);
    c.pendingOutro = ch.id;
  });
  if (slot !== null) clearSuspended(slot);
  go({ kind: 'results', chapterId: ch.id, summary: summary! });
}

export function battleLost(s: BattleState, reason: string): void {
  const slot = useSave.getState().active;
  if (slot !== null) clearSuspended(slot);
  go({ kind: 'defeat', chapterId: s.chapterId, reason });
}

export function retryChapter(chapterId: string): void {
  toPrep(chapterId);
}

export function playOutro(chapterId: string): void {
  const ch = getChapter(chapterId);
  go({ kind: 'scene', script: ch.outro, next: { to: 'outroDone', chapterId }, chapterId, label: `${ch.label}: ${ch.title}` });
}

function outroDone(chapterId: string): void {
  const ch = getChapter(chapterId);
  const c = updateCampaign((camp) => {
    advance(camp, ch);
    camp.pendingOutro = undefined;
  });
  setBattle(null, useBattle.getState().slot);
  if (c && c.chapter === 'ending' && ch.kind === 'main') return showEnding();
  go({ kind: 'camp' });
}

export function showEnding(): void {
  const c = activeCampaign()!;
  const e = ENDINGS.find((x) => evalCond(c, x.if)) ?? ENDINGS[ENDINGS.length - 1];
  markEnding(e.id);
  const copy = { ...c, ending: e.id };
  saveCampaign(copy);
  go({ kind: 'ending', endingId: e.id });
}

/** Play a support conversation from camp (the rank is recorded first, so a reload won't repeat it). */
export function viewSupport(a: string, b: string, rank: number): void {
  const def = SUPPORTS.find((s) => pairKey(s.a, s.b) === pairKey(a, b));
  if (!def) return;
  updateCampaign((c) => {
    const pk = pairKey(a, b);
    const cur = c.supports[pk] ?? { points: 0, rank: 0 };
    c.supports[pk] = { ...cur, rank: Math.max(cur.rank, rank) };
  });
  go({ kind: 'scene', script: def.ranks[rank - 1], next: { to: 'camp' }, label: `Support ${'CBA'[rank - 1]}` });
}

/**
 * Dev shortcuts (stripped from production by the DEV check in main.tsx):
 *   ?dev=ch1          straight into ch1's battle with a test army
 *   ?dev=ch1&at=prep  its preparations screen
 *   ?dev=ch1&at=intro its intro scene
 *   ?dev=camp         the camp after ch1
 */
export function devStart(params: URLSearchParams): boolean {
  const target = params.get('dev');
  if (!target) return false;
  const c = newCampaign({ id: 'dev', difficulty: 'normal', mode: 'casual' });
  for (const id of (params.get('roster') ?? 'gareth,tobias,corwin,sera,lyra,elinor,yssa').split(',')) if (id) recruitDev(c, id);
  if (target === 'camp') {
    c.completed = ['prologue', 'ch1'];
    c.chapter = 'ch2';
  } else {
    c.chapter = target;
    c.completed = ['prologue'];
  }
  writeSlot(0, c);
  clearSuspended(0);
  setActiveSlot(0);
  if (target === 'camp') go({ kind: 'camp' });
  else if (params.get('at') === 'intro') startChapter(target);
  else if (params.get('at') === 'prep') go({ kind: 'prep', chapterId: target });
  else {
    const ch = getChapter(target);
    const placed = new Set([...(ch.joins ?? []), ...ch.units].map((u) => u.char));
    const ids = [...new Set([...(ch.deploy.forced ?? []), ...c.roster.map((u) => u.charId!)])].filter((id) => !placed.has(id));
    beginBattle(target, ids.slice(0, Math.min(ch.deploy.max, ch.deploy.tiles.length)).map((charId, i) => ({ charId, x: ch.deploy.tiles[i][0], y: ch.deploy.tiles[i][1] })));
  }
  return true;
}

function recruitDev(c: Campaign, id: string): void {
  if (!c.roster.some((u) => u.charId === id)) c.roster.push(unitFromCharacter(id));
}
