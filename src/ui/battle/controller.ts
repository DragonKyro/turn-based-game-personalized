// Turns clicks into game actions, plays the animations, runs the AI phases.

import { getItem } from '@/game/data/items';
import { ARTS } from '@/game/data/skills';
import { actingOrder, planUnit } from '@/game/ai';
import {
  attack,
  attackTargets,
  availableActions,
  byUid,
  canUseItem,
  escape,
  moveUnit,
  nextPhase,
  openChest,
  razeIfRaider,
  remainingPlayerUnits,
  seize,
  sing,
  songTargets,
  staffTargets,
  stealTargets,
  steal,
  talk,
  talkTargets,
  targetsWith,
  tradePartners,
  undoMove,
  useItem,
  useStaff,
  useSupportArt,
  usableArts,
  visit,
  waitUnit,
  type ActionId,
  type AttackResult,
  type ExpGain,
} from '@/game/battle';
import { forecast } from '@/game/combat';
import { keyOf, reachable, stopTiles, threatTiles, tilesInRange, attackRanges, staffRanges, xyOf, type ReachMap } from '@/game/pathing';
import { equippedIndex, hostile, liveUnits, movOf, staffIndices, unitAt, weaponIndices } from '@/game/stats';
import type { BattleState, BUnit } from '@/game/types';
import { touchBattle, useBattle } from '@/store/battleStore';
import { battleLost, battleWon } from '@/store/flow';
import { usePrefs } from '@/store/prefsStore';
import { sfx } from '@/audio/sfx';
import { emptyOverlays, type MapRenderer } from './renderer';
import { setUi, showOverlay, toast, useBattleUi } from './uiStore';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class BattleController {
  r: MapRenderer | null = null;
  private reach: ReachMap | null = null;
  private stops = new Set<number>();
  private enemyRanges = new Set<string>();
  private dangerCache: { v: number; set: Set<number> } | null = null;
  private running = false;
  /** Bumped on every attach: async work from an older attach (StrictMode remount) bails out. */
  private epoch = 0;

  get s(): BattleState {
    return useBattle.getState().state!;
  }

  attach(r: MapRenderer): void {
    this.r = r;
    this.epoch++;
    this.running = false;
    this.syncPrefs();
    this.refresh();
    // A suspended battle may resume mid-enemy-phase.
    if (this.s.phase !== 'player' && !this.s.outcome) void this.runAI();
    else void this.processNotices();
  }

  syncPrefs(): void {
    const p = usePrefs.getState();
    if (!this.r) return;
    this.r.speed = p.speed === 'fast' ? 2.2 : 1;
    this.r.idleAnim = p.idleAnim;
    this.r.showGrid = p.showGrid;
    this.r.hpBars = p.hpBars;
    this.r.invalidate();
  }

  private ui() {
    return useBattleUi.getState();
  }

  private sel(): BUnit | undefined {
    const id = this.ui().sel;
    return id ? byUid(this.s, id) : undefined;
  }

  // ── overlays ──

  refresh(): void {
    const r = this.r;
    if (!r) return;
    const s = this.s;
    const ui = this.ui();
    const o = emptyOverlays();
    o.cursor = ui.hover;
    const u = this.sel();
    if (ui.danger) o.danger = this.dangerZone();
    for (const uid of this.enemyRanges) {
      const e = byUid(s, uid);
      if (!e || e.dead || e.gone) {
        this.enemyRanges.delete(uid);
        continue;
      }
      for (const k of threatTiles(s, e)) o.enemy.add(k);
    }
    if (u && (ui.mode === 'selected' || ui.mode === 'canto')) {
      o.selected = u.uid;
      for (const k of this.stops) o.move.add(k);
      if (ui.mode === 'selected') {
        const atk = tilesInRange(s, [...this.stops], attackRanges(u));
        for (const k of atk) if (!o.move.has(k)) o.attack.add(k);
        const sr = staffRanges(u);
        if (sr && !attackRanges(u).length) {
          for (const k of tilesInRange(s, [...this.stops], [[1, sr]])) if (!o.move.has(k)) o.staff.add(k);
        }
      }
      if (ui.hover && this.reach) {
        const hk = keyOf(s, ui.hover[0], ui.hover[1]);
        if (this.stops.has(hk)) {
          const path: number[] = [];
          for (let cur = hk; cur !== -1 && this.reach.has(cur); cur = this.reach.get(cur)!.prev) path.unshift(cur);
          o.path = path;
        } else {
          // Hovering an enemy in reach: preview the tile we'd attack from.
          const foe = unitAt(s, ui.hover[0], ui.hover[1]);
          if (foe && hostile(foe.team, u.team)) {
            const from = this.attackFrom(u, foe);
            if (from !== null) {
              const path: number[] = [];
              for (let cur = from; cur !== -1 && this.reach.has(cur); cur = this.reach.get(cur)!.prev) path.unshift(cur);
              o.path = path;
            }
          }
        }
      }
    } else if (u && (ui.mode === 'menu' || ui.mode === 'items' || ui.mode === 'arts' || ui.mode === 'trade')) {
      o.selected = u.uid;
    } else if (u && ui.mode === 'target') {
      o.selected = u.uid;
      for (const id of ui.targets) {
        const t = byUid(s, id);
        if (t) o.targets.add(keyOf(s, t.x, t.y));
      }
      const t = byUid(s, ui.targets[ui.targetIdx]);
      if (t) o.cursor = [t.x, t.y];
    } else if (u && ui.mode === 'pick' && ui.pick) {
      o.selected = u.uid;
      for (const id of ui.pick.uids) {
        const t = byUid(s, id);
        if (t) (ui.pick.action === 'staff' || ui.pick.action === 'song' || ui.pick.action === 'trade' ? o.staff : o.targets).add(keyOf(s, t.x, t.y));
      }
      const t = byUid(s, ui.pick.uids[ui.pick.idx]);
      if (t) o.cursor = [t.x, t.y];
    }
    r.overlays = o;
    r.invalidate();
  }

  private dangerZone(): Set<number> {
    const v = useBattle.getState().version;
    if (this.dangerCache?.v === v) return this.dangerCache.set;
    const set = new Set<number>();
    for (const e of liveUnits(this.s)) if (hostile(e.team, 'player')) for (const k of threatTiles(this.s, e)) set.add(k);
    this.dangerCache = { v, set };
    return set;
  }

  toggleDanger(): void {
    setUi({ danger: !this.ui().danger });
    this.refresh();
  }

  // ── input ──

  hover(x: number, y: number): void {
    const h = this.ui().hover;
    if (h && h[0] === x && h[1] === y) return;
    setUi({ hover: [x, y] });
    this.refresh();
  }

  click(x: number, y: number): void {
    const ui = this.ui();
    const s = this.s;
    if (ui.overlay || this.running || s.outcome) return;
    setUi({ hover: [x, y] });
    const k = keyOf(s, x, y);
    const here = unitAt(s, x, y);
    switch (ui.mode) {
      case 'idle': {
        if (s.phase !== 'player') return;
        if (here && here.team === 'player' && !here.done) return this.select(here);
        if (here && here.team !== 'player') {
          if (this.enemyRanges.has(here.uid)) this.enemyRanges.delete(here.uid);
          else this.enemyRanges.add(here.uid);
          sfx('tick');
          this.refresh();
          return;
        }
        if (here) setUi({ inspect: here.uid });
        return;
      }
      case 'selected': {
        const u = this.sel()!;
        if (here?.uid === u.uid) return void this.afterMove(u);
        if (this.stops.has(k)) return void this.moveTo(u, x, y);
        if (here && hostile(here.team, u.team)) {
          const from = this.attackFrom(u, here);
          if (from !== null) {
            const [fx, fy] = xyOf(s, from);
            return void this.moveTo(u, fx, fy, here.uid);
          }
          this.enemyRanges.has(here.uid) ? this.enemyRanges.delete(here.uid) : this.enemyRanges.add(here.uid);
          this.refresh();
          return;
        }
        if (here && here.team === 'player' && !here.done) return this.select(here);
        return this.cancel();
      }
      case 'canto': {
        const u = this.sel()!;
        if (here?.uid === u.uid) return this.finishCanto(u);
        if (this.stops.has(k)) return void this.moveTo(u, x, y);
        return;
      }
      case 'target': {
        const idx = ui.targets.findIndex((id) => {
          const t = byUid(s, id);
          return t && t.x === x && t.y === y;
        });
        if (idx < 0) return this.cancel();
        if (idx === ui.targetIdx) return void this.confirmAttack();
        this.setTarget(idx);
        return;
      }
      case 'pick': {
        const p = ui.pick!;
        const idx = p.uids.findIndex((id) => {
          const t = byUid(s, id);
          return t && t.x === x && t.y === y;
        });
        if (idx < 0) return this.cancel();
        if (idx === p.idx) return void this.confirmPick();
        setUi({ pick: { ...p, idx } });
        this.refresh();
        return;
      }
      default:
        return;
    }
  }

  cancel(): void {
    const ui = this.ui();
    const s = this.s;
    if (ui.overlay || this.running) return;
    sfx('back');
    switch (ui.mode) {
      case 'selected':
        setUi({ mode: 'idle', sel: null, origin: null });
        this.reach = null;
        this.stops.clear();
        break;
      case 'menu': {
        const u = this.sel()!;
        if (ui.origin) undoMove(u, ui.origin[0], ui.origin[1]);
        touchBattle(false);
        this.select(u);
        return;
      }
      case 'target':
      case 'pick':
      case 'arts':
      case 'items':
      case 'trade':
        setUi({ mode: 'menu', forecast: null, pick: null, artId: null, menu: availableActions(s, this.sel()!) });
        break;
      case 'canto':
        this.finishCanto(this.sel()!);
        return;
      default:
        if (ui.inspect) setUi({ inspect: null });
        if (this.enemyRanges.size) {
          this.enemyRanges.clear();
        }
    }
    this.refresh();
  }

  select(u: BUnit): void {
    sfx('select');
    this.reach = reachable(this.s, u, movOf(u));
    this.stops = new Set(stopTiles(this.s, u, this.reach));
    setUi({ mode: 'selected', sel: u.uid, origin: [u.x, u.y], forecast: null, pick: null, artId: null });
    this.refresh();
  }

  /** The best stop tile from which `u` can hit `foe` (prefers the hovered path end, then good terrain, then short paths). */
  private attackFrom(u: BUnit, foe: BUnit): number | null {
    const s = this.s;
    if (!this.reach) return null;
    const ranges = attackRanges(u);
    let best: number | null = null;
    let bestScore = -Infinity;
    for (const k of this.stops) {
      const [x, y] = xyOf(s, k);
      const d = Math.abs(x - foe.x) + Math.abs(y - foe.y);
      if (!ranges.some(([lo, hi]) => d >= lo && d <= hi)) continue;
      const cost = this.reach.get(k)!.cost;
      const score = (x === u.x && y === u.y ? 50 : 0) + d * 3 - cost;
      if (score > bestScore) {
        bestScore = score;
        best = k;
      }
    }
    return best;
  }

  private async moveTo(u: BUnit, x: number, y: number, thenTarget?: string): Promise<void> {
    const r = this.r!;
    const canto = this.ui().mode === 'canto';
    setUi({ mode: 'busy' });
    const path = moveUnit(this.s, u, x, y);
    this.refresh();
    sfx('step');
    await r.moveAlong(u, path);
    touchBattle(false);
    if (canto) return this.afterAction(u);
    await this.afterMove(u, thenTarget);
  }

  private async afterMove(u: BUnit, thenTarget?: string): Promise<void> {
    const menu = availableActions(this.s, u);
    setUi({ mode: 'menu', menu, sel: u.uid });
    this.refresh();
    if (thenTarget && menu.includes('attack')) this.chooseAction('attack', thenTarget);
  }

  // ── action menu ──

  chooseAction(id: ActionId, preTarget?: string): void {
    const u = this.sel();
    if (!u) return;
    const s = this.s;
    sfx('tick');
    switch (id) {
      case 'attack': {
        const targets = attackTargets(s, u).map((t) => t.uid);
        if (!targets.length) return;
        setUi({ mode: 'target', targets, artId: null });
        this.setTarget(Math.max(0, preTarget ? targets.indexOf(preTarget) : 0));
        return;
      }
      case 'art':
        setUi({ mode: 'arts' });
        this.refresh();
        return;
      case 'staff': {
        const idx = staffIndices(u).find((i) => staffTargets(s, u, i).length > 0)!;
        const it = getItem(u.items[idx].id);
        if (it.staff === 'area_heal') return void this.doStaff(u, idx, null);
        setUi({ mode: 'pick', pick: { action: 'staff', uids: staffTargets(s, u, idx).map((t) => t.uid), idx: 0, staffIndex: idx } });
        this.refresh();
        return;
      }
      case 'talk':
        setUi({ mode: 'pick', pick: { action: 'talk', uids: talkTargets(s, u).map((t) => t.target.uid), idx: 0 } });
        this.refresh();
        return;
      case 'song':
        setUi({ mode: 'pick', pick: { action: 'song', uids: songTargets(s, u).map((t) => t.uid), idx: 0 } });
        this.refresh();
        return;
      case 'steal':
        setUi({ mode: 'pick', pick: { action: 'steal', uids: stealTargets(s, u).map((t) => t.uid), idx: 0 } });
        this.refresh();
        return;
      case 'trade':
        setUi({ mode: 'pick', pick: { action: 'trade', uids: tradePartners(s, u).map((t) => t.uid), idx: 0 } });
        this.refresh();
        return;
      case 'item':
        setUi({ mode: 'items' });
        this.refresh();
        return;
      case 'visit':
        visit(s, u);
        return void this.afterAction(u);
      case 'chest':
        openChest(s, u);
        sfx('chest');
        return void this.afterAction(u);
      case 'seize':
        seize(s, u);
        return void this.afterAction(u);
      case 'escape':
        escape(s, u);
        void this.r!.fadeOut(u.uid);
        return void this.afterAction(u);
      case 'wait':
        waitUnit(s, u);
        return void this.afterAction(u);
    }
  }

  /** Targets for an art: only weapons the art allows, with its range bonus. */
  chooseArt(artId: string): void {
    const u = this.sel()!;
    const s = this.s;
    const art = ARTS[artId];
    if (art.kind !== 'attack') return void this.doSupportArt(u, artId);
    const wis = weaponIndices(u).filter((i) => !art.weapons || art.weapons.includes(getItem(u.items[i].id).wtype!));
    const targets = [...new Set(wis.flatMap((i) => targetsWith(s, u, i, art.range ?? 0).map((t) => t.uid)))];
    if (!targets.length) return;
    setUi({ mode: 'target', targets, artId });
    this.setTarget(0);
  }

  /** Weapons that can hit the current target (respecting the art). */
  weaponsFor(u: BUnit, t: BUnit): number[] {
    const art = this.ui().artId ? ARTS[this.ui().artId!] : undefined;
    return weaponIndices(u).filter((i) => {
      const w = getItem(u.items[i].id);
      if (art?.weapons && !art.weapons.includes(w.wtype!)) return false;
      return targetsWith(this.s, u, i, art?.range ?? 0).some((x) => x.uid === t.uid);
    });
  }

  setTarget(idx: number, weaponIndex?: number): void {
    const u = this.sel()!;
    const ui = this.ui();
    const t = byUid(this.s, ui.targets[idx]);
    if (!t) return;
    const ws = this.weaponsFor(u, t);
    const eq = equippedIndex(u);
    const wi = weaponIndex !== undefined && ws.includes(weaponIndex) ? weaponIndex : ws.includes(eq) ? eq : ws[0];
    const f = forecast(this.s, u, t, wi, ui.artId ?? undefined);
    setUi({ targetIdx: idx, weaponIndex: wi, forecast: f });
    this.refresh();
  }

  cycleWeapon(dir: 1 | -1): void {
    const u = this.sel()!;
    const ui = this.ui();
    const t = byUid(this.s, ui.targets[ui.targetIdx]);
    if (!t) return;
    const ws = this.weaponsFor(u, t);
    if (ws.length < 2) return;
    const i = (ws.indexOf(ui.weaponIndex) + dir + ws.length) % ws.length;
    this.setTarget(ui.targetIdx, ws[i]);
  }

  cycleTarget(dir: 1 | -1): void {
    const ui = this.ui();
    if (ui.mode === 'target') this.setTarget((ui.targetIdx + dir + ui.targets.length) % ui.targets.length);
    else if (ui.mode === 'pick' && ui.pick) {
      setUi({ pick: { ...ui.pick, idx: (ui.pick.idx + dir + ui.pick.uids.length) % ui.pick.uids.length } });
      this.refresh();
    }
  }

  async confirmAttack(): Promise<void> {
    const u = this.sel()!;
    const ui = this.ui();
    const t = byUid(this.s, ui.targets[ui.targetIdx])!;
    setUi({ mode: 'busy', forecast: null });
    this.refresh();
    await this.fight(u, t, ui.weaponIndex, ui.artId ?? undefined);
    await this.afterAction(u);
  }

  async confirmPick(): Promise<void> {
    const ui = this.ui();
    const p = ui.pick!;
    const u = this.sel()!;
    const t = byUid(this.s, p.uids[p.idx])!;
    const s = this.s;
    if (p.action === 'staff') return void this.doStaff(u, p.staffIndex!, t);
    if (p.action === 'trade') {
      setUi({ mode: 'trade', pick: p });
      return;
    }
    setUi({ mode: 'busy', pick: null });
    this.refresh();
    if (p.action === 'talk') talk(s, u, t);
    else if (p.action === 'song') {
      sing(s, u, t);
      sfx('heal');
      this.r!.float(t.x, t.y, 'Refreshed', '#bff0ff');
    } else if (p.action === 'steal') {
      steal(s, u, t);
      sfx('chest');
    }
    await this.afterAction(u);
  }

  /** After trading, the unit can still act (but not undo its move). */
  endTrade(): void {
    const u = this.sel()!;
    setUi({ mode: 'menu', origin: null, pick: null, menu: availableActions(this.s, u) });
    touchBattle();
    this.refresh();
  }

  useItemAt(index: number): void {
    const u = this.sel()!;
    if (!canUseItem(u, index)) return;
    const it = getItem(u.items[index].id);
    const res = useItem(this.s, u, index);
    sfx('heal');
    if (res.heal) this.r!.float(u.x, u.y, `+${res.heal}`, '#8ff08a');
    if (res.boost) toast(`${u.name}: ${it.name} — ${Object.entries(res.boost).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join(', ')}`);
    void this.afterAction(u);
  }

  private async doStaff(u: BUnit, itemIndex: number, t: BUnit | null): Promise<void> {
    setUi({ mode: 'busy', pick: null });
    this.refresh();
    const res = useStaff(this.s, u, itemIndex, t);
    sfx('heal');
    for (const h of res.healed) {
      const o = byUid(this.s, h.uid)!;
      this.r!.float(o.x, o.y, h.amount ? `+${h.amount}` : 'Ward', '#8ff08a');
    }
    await wait(500 / this.r!.speed);
    if (res.exp) await this.showExp(res.exp);
    await this.afterAction(u);
  }

  private async doSupportArt(u: BUnit, artId: string): Promise<void> {
    setUi({ mode: 'busy' });
    this.refresh();
    const res = useSupportArt(this.s, u, artId);
    sfx('rally');
    const art = ARTS[artId];
    this.r!.float(u.x, u.y, art.name, '#f2d27a', true);
    for (const h of res.healed) {
      const o = byUid(this.s, h.uid)!;
      if (o.uid !== u.uid) this.r!.float(o.x, o.y, h.amount ? `+${h.amount}` : '▲', '#8ff08a');
    }
    await wait(600 / this.r!.speed);
    if (res.exp) await this.showExp(res.exp);
    await this.afterAction(u);
  }

  private finishCanto(u: BUnit): void {
    waitUnit(this.s, u);
    void this.afterAction(u);
  }

  /** Common tail after a player unit acts. */
  private async afterAction(u: BUnit): Promise<void> {
    setUi({ mode: 'busy', forecast: null, pick: null, artId: null });
    this.refresh();
    touchBattle();
    await this.processNotices();
    if (await this.checkEnd()) return;
    if (!u.dead && !u.gone && u.cantoLeft !== undefined) {
      this.reach = reachable(this.s, u, u.cantoLeft);
      this.stops = new Set(stopTiles(this.s, u, this.reach));
      setUi({ mode: 'canto', sel: u.uid, origin: null });
      this.refresh();
      return;
    }
    this.reach = null;
    this.stops.clear();
    setUi({ mode: 'idle', sel: null, origin: null });
    this.refresh();
    if (usePrefs.getState().autoEnd && remainingPlayerUnits(this.s).length === 0) await this.endTurn();
  }

  // ── combat ──

  private async fight(a: BUnit, d: BUnit, weaponIndex: number, artId?: string): Promise<AttackResult> {
    const r = this.r!;
    const hpBefore: [number, number] = [a.hp, d.hp];
    const res = attack(this.s, a, d, weaponIndex, artId);
    if (res.quote) await showOverlay({ kind: 'quote', cast: res.quote.cast, name: res.quote.name, text: res.quote.text });
    const mode = usePrefs.getState().battleAnims;
    if (mode === 'full') {
      await showOverlay({ kind: 'combat', result: res, attacker: a, defender: d, hpBefore });
    } else {
      const hp: Record<string, number> = { [a.uid]: hpBefore[0], [d.uid]: hpBefore[1] };
      for (const st of res.strikes) {
        const by = st.by === a.uid ? a : d;
        const tg = st.target === a.uid ? a : d;
        if (mode === 'map') await r.lunge(by, tg);
        if (st.hit) {
          sfx(st.crit ? 'crit' : 'hit');
          if (mode === 'map') void r.flash(tg.uid);
          r.float(tg.x, tg.y, st.crit ? `${st.dmg}!` : String(st.dmg), st.crit ? '#ffd84a' : '#ffffff', st.crit);
          if (st.skill) r.float(by.x, by.y, st.skill, '#bff0ff');
          await r.drainHp(tg.uid, hp[tg.uid], st.targetHp);
          hp[tg.uid] = st.targetHp;
          if (st.byHp !== hp[by.uid]) {
            await r.drainHp(by.uid, hp[by.uid], st.byHp);
            hp[by.uid] = st.byHp;
          }
        } else {
          sfx('miss');
          r.float(tg.x, tg.y, 'Miss', '#c8c8d0');
          await wait(220 / r.speed);
        }
      }
    }
    for (const uid of res.deaths) {
      sfx('death');
      await r.fadeOut(uid);
    }
    touchBattle();
    for (const g of res.exp) await this.showExp(g);
    return res;
  }

  private async showExp(g: ExpGain): Promise<void> {
    const total = g.before + g.amount;
    setUi({ exp: { name: g.name, from: g.before, to: total, key: Date.now() } });
    sfx('exp');
    await wait(900 / (this.r?.speed ?? 1));
    setUi({ exp: null });
    if (g.levelUps.length) {
      sfx('levelup');
      for (const lu of g.levelUps) await showOverlay({ kind: 'levelup', gain: { ...g, levelUps: [lu] } });
    }
  }

  // ── notices / outcome ──

  async processNotices(): Promise<void> {
    const s = this.s;
    const ep = this.epoch;
    while (s.notices.length) {
      // Peek, then remove once shown: a remount re-shows anything interrupted.
      const n = s.notices[0];
      switch (n.kind) {
        case 'scene':
          await showOverlay({ kind: 'scene', script: n.script });
          break;
        case 'quote':
          await showOverlay({ kind: 'quote', cast: n.cast, name: n.name, text: n.text });
          break;
        case 'toast':
          toast(n.text);
          break;
        case 'spawn':
          for (const uid of n.uids) {
            const u = byUid(s, uid);
            if (!u) continue;
            await this.r!.ensureVisible(u.x, u.y);
            void this.r!.fadeIn(uid);
          }
          await wait(380 / (this.r?.speed ?? 1));
          break;
        case 'victory':
        case 'defeat':
          break;
      }
      if (ep !== this.epoch) return;
      s.notices.shift();
    }
    touchBattle();
  }

  private async checkEnd(): Promise<boolean> {
    const s = this.s;
    if (!s.outcome) return false;
    setUi({ mode: 'busy' });
    await wait(500);
    if (s.outcome === 'victory') {
      sfx('victory');
      battleWon(s);
    } else {
      const reason = s.units.find((u) => u.charId === 'rowan' && u.hp <= 0) ? 'Rowan has fallen.' : 'The battle is lost.';
      battleLost(s, reason);
    }
    return true;
  }

  // ── phases ──

  async endTurn(): Promise<void> {
    const ui = this.ui();
    if (this.running || ui.overlay || this.s.phase !== 'player' || this.s.outcome) return;
    if (ui.mode === 'menu') return;
    setUi({ mode: 'busy', sel: null });
    this.reach = null;
    this.stops.clear();
    const ticks = nextPhase(this.s);
    touchBattle();
    this.refresh();
    await this.showTicks(ticks);
    await this.processNotices();
    if (await this.checkEnd()) return;
    await this.runAI();
  }

  private async showTicks(ticks: { uid: string; amount: number }[]): Promise<void> {
    for (const t of ticks) {
      const u = byUid(this.s, t.uid);
      if (u) this.r!.float(u.x, u.y, t.amount > 0 ? `+${t.amount}` : String(t.amount), t.amount > 0 ? '#8ff08a' : '#c8d8ff');
    }
    if (ticks.length) await wait(500 / (this.r?.speed ?? 1));
  }

  private async banner(): Promise<void> {
    const s = this.s;
    setUi({ banner: { team: s.phase, turn: s.turn, key: Date.now() } });
    sfx(s.phase === 'player' ? 'phase' : 'phase_enemy');
    await wait(1100 / (this.r?.speed ?? 1));
    setUi({ banner: null });
  }

  async runAI(): Promise<void> {
    if (this.running) return;
    this.running = true;
    const ep = this.epoch;
    const s = this.s;
    const r = this.r!;
    try {
      while (s.phase !== 'player' && !s.outcome) {
        if (ep !== this.epoch) return;
        await this.banner();
        await this.processNotices();
        for (let guard = 0; guard < 200; guard++) {
          if (s.outcome || ep !== this.epoch) break;
          const next = actingOrder(s)[0];
          if (!next) break;
          const plan = planUnit(s, next);
          const [tx, ty] = plan.to;
          if (tx !== next.x || ty !== next.y) {
            await r.ensureVisible(next.x, next.y);
            const path = moveUnit(s, next, tx, ty);
            await r.moveAlong(next, path);
            if (razeIfRaider(s, next)) {
              sfx('burn');
              r.float(tx, ty, 'Razed!', '#ff9a60', true);
            }
          }
          const act = plan.act;
          if (act.kind === 'attack') {
            const t = byUid(s, act.target);
            if (t && !t.dead && !t.gone) {
              await r.ensureVisible(t.x, t.y);
              await this.fight(next, t, act.weaponIndex);
            } else waitUnit(s, next);
          } else if (act.kind === 'staff') {
            const t = byUid(s, act.target) ?? null;
            const res = useStaff(s, next, act.itemIndex, t);
            sfx('heal');
            for (const h of res.healed) {
              const o = byUid(s, h.uid);
              if (o) r.float(o.x, o.y, `+${h.amount}`, '#8ff08a');
            }
            await wait(450 / r.speed);
          } else if (act.kind === 'escape') {
            escape(s, next);
            await r.fadeOut(next.uid);
          } else waitUnit(s, next);
          next.done = true;
          touchBattle();
          await this.processNotices();
          if (s.outcome) break;
        }
        if (ep !== this.epoch) return;
        if (await this.checkEnd()) return;
        const ticks = nextPhase(s);
        touchBattle();
        this.refresh();
        await this.showTicks(ticks);
        await this.processNotices();
        if (await this.checkEnd()) return;
      }
      if (ep !== this.epoch) return;
      await this.banner();
      setUi({ mode: 'idle', sel: null });
      this.refresh();
      const rowan = s.units.find((u) => u.charId === 'rowan' && !u.dead && !u.gone);
      if (rowan) await r.ensureVisible(rowan.x, rowan.y, 3);
    } finally {
      if (ep === this.epoch) this.running = false;
    }
  }

  usableArts(): string[] {
    const u = this.sel();
    return u ? usableArts(this.s, u) : [];
  }
}

export const controller = new BattleController();
