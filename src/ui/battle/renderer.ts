// The battle map renderer: one canvas, redrawn only when something changed or
// an animation is running. Idle animation (units breathing, cursor pulse) runs
// on a slow timer (2–4 fps), so an idle battle costs almost nothing.

import { getChapter } from '@/content';
import { maxHp } from '@/game/stats';
import type { BattleState, BUnit } from '@/game/types';
import { spriteFor } from '@/art/sprites';
import { drawChest, renderTerrain, repaintTile, TILE } from '@/art/tiles';
import { TEAM_COLORS } from '@/art/palette';

export interface Overlays {
  move: Set<number>;
  attack: Set<number>;
  staff: Set<number>;
  danger: Set<number>;
  enemy: Set<number>;
  deploy: Set<number>;
  targets: Set<number>;
  path: number[];
  cursor: [number, number] | null;
  selected?: string;
}

export const emptyOverlays = (): Overlays => ({
  move: new Set(),
  attack: new Set(),
  staff: new Set(),
  danger: new Set(),
  enemy: new Set(),
  deploy: new Set(),
  targets: new Set(),
  path: [],
  cursor: null,
});

interface UnitFx {
  dx: number;
  dy: number;
  alpha: number;
  flash: number;
  /** Displayed HP while a drain animation runs. */
  hp?: number;
}

interface Floater {
  x: number;
  y: number;
  text: string;
  color: string;
  t0: number;
  dur: number;
  big?: boolean;
}

interface Anim {
  t0: number;
  dur: number;
  step: (k: number) => void;
  done: () => void;
}

export class MapRenderer {
  readonly canvas: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  state: BattleState;
  private terrain: HTMLCanvasElement;
  private biome;
  private villageSnapshot: string;
  overlays: Overlays = emptyOverlays();
  /** Tile size in CSS px. */
  T = 48;
  camX = 0;
  camY = 0;
  private viewW = 0;
  private viewH = 0;
  private dpr = 1;
  private fx = new Map<string, UnitFx>();
  private floaters: Floater[] = [];
  private anims: Anim[] = [];
  private raf = 0;
  private idleTimer = 0;
  private frame = 0;
  private pulse = 0;
  idleAnim = true;
  showGrid = true;
  hpBars = true;
  speed = 1;
  private destroyed = false;
  /** Called when the camera moves (menus follow units). */
  onCamera?: () => void;

  constructor(canvas: HTMLCanvasElement, state: BattleState) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d', { alpha: false })!;
    this.state = state;
    this.biome = getChapter(state.chapterId).map.biome;
    this.terrain = renderTerrain(state.terrain, this.biome, state.villages);
    this.villageSnapshot = JSON.stringify(state.villages);
    this.scheduleIdle();
  }

  destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    clearTimeout(this.idleTimer);
    // Finish anything in flight so awaiting code can move on.
    for (const a of this.anims.splice(0)) {
      a.step(1);
      a.done();
    }
  }

  setState(s: BattleState): void {
    this.state = s;
    this.invalidate();
  }

  resize(cssW: number, cssH: number): void {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.viewW = cssW;
    this.viewH = cssH;
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    const fit = Math.floor(Math.min(cssW / this.state.w, cssH / this.state.h));
    // Narrow (phone) screens: fit the height with touch-sized tiles and scroll sideways.
    this.T = fit >= 32 ? Math.min(64, fit) : Math.max(32, Math.min(48, Math.floor(cssH / this.state.h)));
    this.clampCamera();
    this.invalidate();
  }

  get mapW() {
    return this.state.w * this.T;
  }
  get mapH() {
    return this.state.h * this.T;
  }
  /** Offset that centres a map smaller than the view. */
  private get offX() {
    return this.mapW < this.viewW ? Math.floor((this.viewW - this.mapW) / 2) : 0;
  }
  private get offY() {
    return this.mapH < this.viewH ? Math.floor((this.viewH - this.mapH) / 2) : 0;
  }

  clampCamera(): void {
    const maxX = Math.max(0, this.mapW - this.viewW);
    const maxY = Math.max(0, this.mapH - this.viewH);
    this.camX = Math.max(0, Math.min(maxX, this.camX));
    this.camY = Math.max(0, Math.min(maxY, this.camY));
  }

  panBy(dx: number, dy: number): void {
    this.camX += dx;
    this.camY += dy;
    this.clampCamera();
    this.invalidate();
    this.onCamera?.();
  }

  /** Smoothly bring a tile into view (with a margin). */
  ensureVisible(x: number, y: number, margin = 2): Promise<void> {
    const T = this.T;
    let tx = this.camX;
    let ty = this.camY;
    const left = (x - margin) * T;
    const right = (x + 1 + margin) * T - this.viewW;
    const top = (y - margin) * T;
    const bottom = (y + 1 + margin) * T - this.viewH;
    if (left < tx) tx = left;
    else if (right > tx) tx = right;
    if (top < ty) ty = top;
    else if (bottom > ty) ty = bottom;
    const maxX = Math.max(0, this.mapW - this.viewW);
    const maxY = Math.max(0, this.mapH - this.viewH);
    tx = Math.max(0, Math.min(maxX, tx));
    ty = Math.max(0, Math.min(maxY, ty));
    if (Math.abs(tx - this.camX) < 1 && Math.abs(ty - this.camY) < 1) return Promise.resolve();
    const sx = this.camX;
    const sy = this.camY;
    return this.animate(220, (k) => {
      const e = ease(k);
      this.camX = sx + (tx - sx) * e;
      this.camY = sy + (ty - sy) * e;
      this.clampCamera();
      this.onCamera?.();
    });
  }

  tileAt(clientX: number, clientY: number): [number, number] | null {
    const r = this.canvas.getBoundingClientRect();
    const x = Math.floor((clientX - r.left - this.offX + this.camX) / this.T);
    const y = Math.floor((clientY - r.top - this.offY + this.camY) / this.T);
    if (x < 0 || y < 0 || x >= this.state.w || y >= this.state.h) return null;
    return [x, y];
  }

  /** CSS-pixel position of a tile's top-left corner relative to the canvas. */
  tileToScreen(x: number, y: number): [number, number] {
    return [x * this.T - this.camX + this.offX, y * this.T - this.camY + this.offY];
  }

  // ── animation plumbing ──

  invalidate(): void {
    if (this.destroyed || this.raf) return;
    this.raf = requestAnimationFrame((t) => this.tick(t));
  }

  private tick(t: number): void {
    this.raf = 0;
    if (this.destroyed) return;
    for (const a of this.anims.slice()) {
      const k = Math.max(0, Math.min(1, (t - a.t0) / a.dur));
      a.step(k);
      if (k >= 1) {
        this.anims.splice(this.anims.indexOf(a), 1);
        a.done();
      }
    }
    this.floaters = this.floaters.filter((f) => t - f.t0 < f.dur);
    this.draw(t);
    if (this.anims.length || this.floaters.length) this.invalidate();
  }

  private scheduleIdle(): void {
    clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(() => {
      if (this.destroyed) return;
      if (this.idleAnim && !document.hidden) {
        this.frame ^= 1;
        this.pulse ^= 1;
        this.invalidate();
      }
      this.scheduleIdle();
    }, 520);
  }

  animate(ms: number, step: (k: number) => void): Promise<void> {
    const dur = Math.max(1, ms / this.speed);
    if (this.destroyed) {
      step(1);
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      this.anims.push({ t0: performance.now(), dur, step, done: resolve });
      this.invalidate();
    });
  }

  private fxOf(uid: string): UnitFx {
    let f = this.fx.get(uid);
    if (!f) {
      f = { dx: 0, dy: 0, alpha: 1, flash: 0 };
      this.fx.set(uid, f);
    }
    return f;
  }

  clearFx(uid: string): void {
    this.fx.delete(uid);
    this.invalidate();
  }

  /** Walk a unit along a path of tile keys. The unit's x/y should already be at the end. */
  async moveAlong(u: BUnit, path: number[]): Promise<void> {
    if (path.length < 2) return;
    const f = this.fxOf(u.uid);
    const w = this.state.w;
    const pts = path.map((k) => [k % w, Math.floor(k / w)] as const);
    const [ex, ey] = pts[pts.length - 1];
    const per = 70;
    await this.animate(per * (pts.length - 1), (k) => {
      const pos = k * (pts.length - 1);
      const i = Math.min(pts.length - 2, Math.floor(pos));
      const r = pos - i;
      const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r;
      const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r;
      f.dx = x - ex;
      f.dy = y - ey;
    });
    f.dx = 0;
    f.dy = 0;
  }

  async lunge(a: BUnit, d: BUnit): Promise<void> {
    const f = this.fxOf(a.uid);
    const vx = Math.sign(d.x - a.x) * 0.3;
    const vy = Math.sign(d.y - a.y) * 0.3;
    await this.animate(110, (k) => {
      f.dx = vx * k;
      f.dy = vy * k;
    });
    void this.animate(130, (k) => {
      f.dx = vx * (1 - k);
      f.dy = vy * (1 - k);
    });
  }

  flash(uid: string): Promise<void> {
    const f = this.fxOf(uid);
    return this.animate(180, (k) => {
      f.flash = k < 0.5 ? 1 : 1 - (k - 0.5) * 2;
    });
  }

  shake(uid: string): Promise<void> {
    const f = this.fxOf(uid);
    return this.animate(200, (k) => {
      f.dx = Math.sin(k * 30) * 0.08 * (1 - k);
    });
  }

  drainHp(uid: string, from: number, to: number): Promise<void> {
    const f = this.fxOf(uid);
    return this.animate(260, (k) => {
      f.hp = from + (to - from) * k;
    }).then(() => {
      f.hp = undefined;
    });
  }

  fadeOut(uid: string): Promise<void> {
    const f = this.fxOf(uid);
    return this.animate(420, (k) => {
      f.alpha = 1 - k;
    });
  }

  fadeIn(uid: string): Promise<void> {
    const f = this.fxOf(uid);
    f.alpha = 0;
    return this.animate(360, (k) => {
      f.alpha = k;
    });
  }

  float(x: number, y: number, text: string, color: string, big = false): void {
    this.floaters.push({ x, y, text, color, t0: performance.now(), dur: 900 / this.speed, big });
    this.invalidate();
  }

  /** Village tiles change when visited or razed. */
  private syncVillages(): void {
    const snap = JSON.stringify(this.state.villages);
    if (snap === this.villageSnapshot) return;
    const prev = JSON.parse(this.villageSnapshot) as Record<string, string>;
    for (const [k, v] of Object.entries(this.state.villages)) {
      if (prev[k] === v) continue;
      const [x, y] = k.split(',').map(Number);
      repaintTile(this.terrain, this.state.terrain, x, y, this.biome, { village: v });
    }
    this.villageSnapshot = snap;
  }

  // ── drawing ──

  private draw(t: number): void {
    this.syncVillages();
    const g = this.g;
    const T = this.T;
    const s = this.state;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#0c0a10';
    g.fillRect(0, 0, this.viewW, this.viewH);
    const ox = this.offX - this.camX;
    const oy = this.offY - this.camY;
    g.drawImage(this.terrain, ox, oy, s.w * T, s.h * T);

    if (this.showGrid) {
      g.strokeStyle = 'rgba(0,0,0,0.12)';
      g.lineWidth = 1;
      g.beginPath();
      for (let x = 0; x <= s.w; x++) {
        g.moveTo(ox + x * T + 0.5, oy);
        g.lineTo(ox + x * T + 0.5, oy + s.h * T);
      }
      for (let y = 0; y <= s.h; y++) {
        g.moveTo(ox, oy + y * T + 0.5);
        g.lineTo(ox + s.w * T, oy + y * T + 0.5);
      }
      g.stroke();
    }

    const o = this.overlays;
    const fillSet = (set: Set<number>, color: string, inset = 1) => {
      if (!set.size) return;
      g.fillStyle = color;
      for (const k of set) {
        const x = k % s.w;
        const y = Math.floor(k / s.w);
        g.fillRect(ox + x * T + inset, oy + y * T + inset, T - inset * 2, T - inset * 2);
      }
    };
    fillSet(o.danger, 'rgba(190,30,60,0.26)', 0);
    fillSet(o.enemy, 'rgba(230,120,40,0.32)', 0);
    fillSet(o.deploy, 'rgba(90,170,255,0.35)');
    fillSet(o.attack, 'rgba(230,60,50,0.42)');
    fillSet(o.staff, 'rgba(60,200,110,0.42)');
    fillSet(o.move, 'rgba(70,130,255,0.45)');
    fillSet(o.targets, 'rgba(255,70,50,0.35)');

    // Chests
    for (const c of s.chests) drawChest(g, ox + c.x * T, oy + c.y * T, T, s.chestsOpened.includes(`${c.x},${c.y}`));

    // Escape / seize markers
    if (s.objective.type === 'seize') this.marker(ox + s.objective.x * T, oy + s.objective.y * T, '#f2d27a', t);
    if (s.objective.type === 'escape') for (const [x, y] of s.objective.tiles) this.marker(ox + x * T, oy + y * T, '#9ff0b0', t);

    if (o.path.length > 1) this.drawPath(o.path, ox, oy);

    // Units, back to front.
    const units = s.units
      .filter((u) => {
        if (!u.dead && !u.gone) return true;
        const a = this.fx.get(u.uid)?.alpha;
        return a !== undefined && a > 0 && a < 1;
      })
      .sort((a, b) => a.y - b.y);
    const talkable = this.talkTargets();
    for (const u of units) {
      this.drawUnit(u, ox, oy);
      if (talkable.has(u.tag ?? '') || talkable.has(u.charId ?? '')) this.bubble(ox + u.x * T, oy + u.y * T);
    }

    if (o.cursor) {
      const [cx, cy] = o.cursor;
      const px = ox + cx * T;
      const py = oy + cy * T;
      const inset = this.pulse ? 1 : 3;
      g.strokeStyle = '#fff6c8';
      g.lineWidth = 3;
      const L = T * 0.3;
      g.beginPath();
      for (const [sx, sy] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ]) {
        const x0 = px + (sx ? T - inset : inset);
        const y0 = py + (sy ? T - inset : inset);
        g.moveTo(x0, y0 + (sy ? -L : L));
        g.lineTo(x0, y0);
        g.lineTo(x0 + (sx ? -L : L), y0);
      }
      g.stroke();
    }

    for (const f of this.floaters) {
      const k = (t - f.t0) / f.dur;
      const x = ox + (f.x + 0.5) * T;
      const y = oy + (f.y + 0.2) * T - k * T * 0.5;
      g.globalAlpha = k < 0.75 ? 1 : 1 - (k - 0.75) * 4;
      g.font = `bold ${Math.round(T * (f.big ? 0.5 : 0.4))}px system-ui, sans-serif`;
      g.textAlign = 'center';
      g.lineWidth = 4;
      g.strokeStyle = '#120c14';
      g.strokeText(f.text, x, y);
      g.fillStyle = f.color;
      g.fillText(f.text, x, y);
      g.globalAlpha = 1;
    }
    if (s.phase !== 'player') {
      g.fillStyle = s.phase === 'enemy' ? 'rgba(80,0,0,0.06)' : 'rgba(0,40,0,0.05)';
      g.fillRect(0, 0, this.viewW, this.viewH);
    }
  }

  /** Units someone on the player's side can still talk to (speech bubble). */
  private talkTargets(): Set<string> {
    const s = this.state;
    const out = new Set<string>();
    for (const e of s.events) {
      if (!('talk' in e.on) || s.fired.includes(e.id)) continue;
      const [who, whom] = e.on.talk;
      if (s.units.some((u) => u.charId === who && u.team === 'player' && !u.dead && !u.gone)) out.add(whom);
    }
    return out;
  }

  private bubble(x: number, y: number) {
    const g = this.g;
    const T = this.T;
    const bx = x + T * 0.62;
    const by = y - T * 0.12 + (this.frame ? 1 : 0);
    g.fillStyle = '#fff6dc';
    g.strokeStyle = '#120c14';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(bx, by, T * 0.36, T * 0.26, 4);
    g.moveTo(bx + T * 0.08, by + T * 0.26);
    g.lineTo(bx + T * 0.04, by + T * 0.36);
    g.lineTo(bx + T * 0.16, by + T * 0.26);
    g.fill();
    g.stroke();
    g.fillStyle = '#120c14';
    for (let i = 0; i < 3; i++) g.fillRect(bx + T * (0.08 + i * 0.09), by + T * 0.12, 2, 2);
  }

  private marker(x: number, y: number, color: string, t: number) {
    const g = this.g;
    const T = this.T;
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.globalAlpha = 0.6 + 0.4 * Math.sin(t / 400);
    g.strokeRect(x + 4, y + 4, T - 8, T - 8);
    g.globalAlpha = 1;
  }

  private drawPath(path: number[], ox: number, oy: number) {
    const g = this.g;
    const T = this.T;
    const w = this.state.w;
    g.strokeStyle = 'rgba(255,240,180,0.9)';
    g.lineWidth = Math.max(4, T / 8);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    path.forEach((k, i) => {
      const x = ox + (k % w) * T + T / 2;
      const y = oy + Math.floor(k / w) * T + T / 2;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    });
    g.stroke();
    const last = path[path.length - 1];
    const prev = path[path.length - 2];
    const lx = ox + (last % w) * T + T / 2;
    const ly = oy + Math.floor(last / w) * T + T / 2;
    const ang = Math.atan2(Math.floor(last / w) - Math.floor(prev / w), (last % w) - (prev % w));
    g.fillStyle = 'rgba(255,240,180,0.95)';
    g.beginPath();
    g.moveTo(lx + Math.cos(ang) * T * 0.32, ly + Math.sin(ang) * T * 0.32);
    g.lineTo(lx + Math.cos(ang + 2.4) * T * 0.26, ly + Math.sin(ang + 2.4) * T * 0.26);
    g.lineTo(lx + Math.cos(ang - 2.4) * T * 0.26, ly + Math.sin(ang - 2.4) * T * 0.26);
    g.fill();
  }

  private drawUnit(u: BUnit, ox: number, oy: number) {
    const g = this.g;
    const T = this.T;
    const sc = T / TILE;
    const f = this.fx.get(u.uid);
    const sp = spriteFor({ classId: u.classId, team: u.team, charId: u.charId });
    const x = ox + (u.x + (f?.dx ?? 0)) * T;
    const y = oy + (u.y + (f?.dy ?? 0)) * T;
    const sx = x + ((TILE - sp.w) / 2) * sc;
    const sy = y + (TILE - sp.h) * sc;
    const alpha = f?.alpha ?? 1;
    g.globalAlpha = alpha;
    // Shadow
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath();
    g.ellipse(x + T / 2, y + T - 3 * sc, T * 0.32, T * 0.1, 0, 0, Math.PI * 2);
    g.fill();
    const img = u.done && u.team === this.state.phase ? sp.done : sp.frames[this.frame];
    g.drawImage(img, sx, sy, sp.w * sc, sp.h * sc);
    if (f?.flash) {
      g.globalAlpha = alpha * f.flash * 0.9;
      g.drawImage(sp.white, sx, sy, sp.w * sc, sp.h * sc);
      g.globalAlpha = alpha;
    }
    if (this.overlays.selected === u.uid) {
      g.strokeStyle = '#fff6c8';
      g.lineWidth = 2;
      g.strokeRect(x + 1, y + 1, T - 2, T - 2);
    }
    if (this.hpBars) {
      const hp = f?.hp ?? u.hp;
      const mx = maxHp(u);
      const bw = T * 0.7;
      const bx = x + (T - bw) / 2;
      const by = y + T - 5;
      g.fillStyle = '#120c14';
      g.fillRect(bx - 1, by - 1, bw + 2, 5);
      g.fillStyle = '#3a2a2a';
      g.fillRect(bx, by, bw, 3);
      const k = Math.max(0, hp / mx);
      g.fillStyle = k > 0.5 ? '#6fe06a' : k > 0.25 ? '#f0c040' : '#f05040';
      g.fillRect(bx, by, bw * k, 3);
    }
    if (u.boss) {
      g.fillStyle = '#f2d27a';
      g.strokeStyle = '#120c14';
      g.lineWidth = 2;
      g.beginPath();
      const cx = x + T - 8;
      const cy = y + 8;
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        const b = a + Math.PI / 5;
        g.lineTo(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6);
        g.lineTo(cx + Math.cos(b) * 2.6, cy + Math.sin(b) * 2.6);
      }
      g.closePath();
      g.stroke();
      g.fill();
    }
    if (u.team !== 'player' && u.team !== 'enemy') {
      // Small team pip for allies / third parties.
      g.fillStyle = TEAM_COLORS[u.team].p;
      g.fillRect(x + 3, y + 3, 6, 6);
    }
    g.globalAlpha = 1;
  }
}

const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
