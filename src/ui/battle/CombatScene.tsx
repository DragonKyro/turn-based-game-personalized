// The close-up battle scene: both fighters on a backdrop matching their
// terrain, strikes played in order (dash / arrow / spell), HP bars draining.
// One canvas, runs only while it is open; click to skip.

import { useEffect, useRef } from 'react';
import { getChapter } from '@/content';
import { getClass } from '@/game/data/classes';
import { TERRAIN } from '@/game/data/terrain';
import { maxHp } from '@/game/stats';
import type { AttackResult } from '@/game/battle';
import type { BUnit } from '@/game/types';
import { spriteFor } from '@/art/sprites';
import { BIOMES } from '@/art/palette';
import { usePrefs } from '@/store/prefsStore';
import { useBattle } from '@/store/battleStore';
import { sfx } from '@/audio/sfx';

interface Props {
  result: AttackResult;
  attacker: BUnit;
  defender: BUnit;
  hpBefore: [number, number];
  onDone: () => void;
}

export function CombatScene({ result, attacker, defender, hpBefore, onDone }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const skip = useRef(false);

  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext('2d')!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = false;

    const s = useBattle.getState().state!;
    const biome = BIOMES[getChapter(s.chapterId).map.biome];
    // Player (or ally) on the right, the other side on the left.
    const rightIsAttacker = attacker.team === 'player' || (attacker.team === 'ally' && defender.team !== 'player');
    const R = rightIsAttacker ? attacker : defender;
    const L = rightIsAttacker ? defender : attacker;
    const hp: Record<string, number> = { [attacker.uid]: hpBefore[0], [defender.uid]: hpBefore[1] };
    const speed = usePrefs.getState().speed === 'fast' ? 1.8 : 1;
    const scale = Math.max(4, Math.floor(Math.min(W / 120, H / 70)));
    const groundY = H * 0.66;
    const pos = (u: BUnit) => (u === R ? W * 0.68 : W * 0.32);
    const fx: Record<string, { dx: number; flash: number; shake: number }> = { [L.uid]: { dx: 0, flash: 0, shake: 0 }, [R.uid]: { dx: 0, flash: 0, shake: 0 } };
    let proj: { x: number; y: number; kind: 'arrow' | 'magic' | 'light' | 'hex'; dir: number } | null = null;
    let text: { x: number; y: number; s: string; c: string; t0: number } | null = null;
    let screenFlash = 0;
    let raf = 0;
    let alive = true;

    const terrainName = (u: BUnit) => TERRAIN[s.terrain[u.y][u.x]].id;
    const groundColor = (u: BUnit) => {
      const t = terrainName(u);
      if (t === 'forest' || t === 'thicket') return biome.tree;
      if (t === 'water' || t === 'ford') return biome.water;
      if (t === 'bridge' || t === 'road') return biome.dirt;
      if (t === 'snow') return '#e8eef4';
      if (t === 'floor' || t === 'carpet' || t === 'gate' || t === 'throne' || t === 'pillar' || t === 'stairs' || t === 'wall') return '#8c8a92';
      if (t === 'mountain' || t === 'peak' || t === 'hill') return biome.rock;
      if (t === 'blight') return '#c8d4da';
      return biome.base;
    };

    const drawFighter = (u: BUnit) => {
      const sp = spriteFor({ classId: u.classId, team: u.team, charId: u.charId });
      const f = fx[u.uid];
      const w = sp.w * scale;
      const h = sp.h * scale;
      const x = pos(u) - w / 2 + f.dx + Math.sin(f.shake * 40) * 6 * f.shake;
      const y = groundY - h;
      g.save();
      if (u === L) {
        g.translate(x + w, y);
        g.scale(-1, 1);
      } else g.translate(x, y);
      g.drawImage(sp.frames[0], 0, 0, w, h);
      if (f.flash > 0) {
        g.globalAlpha = f.flash;
        g.drawImage(sp.white, 0, 0, w, h);
      }
      g.restore();
    };

    const panel = (u: BUnit, x: number, side: 'L' | 'R') => {
      const pw = Math.min(W * 0.42, 420);
      const px = side === 'L' ? x : W - x - pw;
      const py = H - 92;
      g.fillStyle = '#1a1520ee';
      g.strokeStyle = u.team === 'player' ? '#5a8af0' : u.team === 'ally' ? '#4ab060' : '#d05040';
      g.lineWidth = 2;
      g.fillRect(px, py, pw, 76);
      g.strokeRect(px, py, pw, 76);
      g.fillStyle = '#efe6d2';
      g.font = '600 16px Georgia, serif';
      g.textAlign = 'left';
      g.fillText(`${u.name}`, px + 12, py + 22);
      g.fillStyle = '#a89e8c';
      g.font = '12px system-ui, sans-serif';
      const side_ = u.uid === attacker.uid ? result.forecast.atk : result.forecast.def;
      g.fillText(`${getClass(u.classId).name}  ·  ${side_.weapon?.name ?? '—'}  ·  Hit ${side_.canStrike ? side_.hit : '–'}  Dmg ${side_.canStrike ? side_.dmg : '–'}  Crit ${side_.canStrike ? side_.crit : '–'}`, px + 12, py + 40);
      const mx = maxHp(u);
      const v = Math.max(0, hp[u.uid]);
      g.fillStyle = '#efe6d2';
      g.font = '600 15px system-ui, sans-serif';
      g.fillText(`${Math.round(v)}`, px + 12, py + 64);
      const bx = px + 48;
      const bw = pw - 60;
      g.fillStyle = '#3a2a2a';
      g.fillRect(bx, py + 54, bw, 10);
      const k = v / mx;
      g.fillStyle = k > 0.5 ? '#6fe06a' : k > 0.25 ? '#f0c040' : '#f05040';
      g.fillRect(bx, py + 54, bw * k, 10);
    };

    // Static backdrop, painted once: sky, far ridge, treeline, two grounds.
    const indoorSet = new Set(['floor', 'carpet', 'gate', 'throne', 'pillar', 'stairs', 'wall', 'door']);
    const indoor = indoorSet.has(terrainName(L)) && indoorSet.has(terrainName(R));
    const night = !!biome.tint;
    const bg = document.createElement('canvas');
    bg.width = canvas.width;
    bg.height = canvas.height;
    {
      const b = bg.getContext('2d')!;
      b.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (indoor) {
        b.fillStyle = night ? '#2a2834' : '#5a5662';
        b.fillRect(0, 0, W, groundY);
        b.fillStyle = night ? '#1e1c26' : '#46424e';
        for (let i = 0; i < 6; i++) {
          const x = (i + 0.5) * (W / 6);
          b.fillRect(x - 26, 0, 52, groundY);
          b.beginPath();
          b.moveTo(x + 60, groundY * 0.85);
          b.lineTo(x + 60, groundY * 0.35);
          b.quadraticCurveTo(x + 110, groundY * 0.12, x + 160, groundY * 0.35);
          b.lineTo(x + 160, groundY * 0.85);
          b.fill();
        }
        b.fillStyle = night ? '#3a2a4a' : '#7a9ad0';
        b.globalAlpha = 0.35;
        for (let i = 0; i < 6; i++) {
          const x = (i + 0.5) * (W / 6);
          b.fillRect(x + 72, groundY * 0.36, 76, groundY * 0.46);
        }
        b.globalAlpha = 1;
      } else {
        const sky = b.createLinearGradient(0, 0, 0, groundY);
        sky.addColorStop(0, night ? '#0c1024' : biome === BIOMES.snow ? '#8aa0b8' : '#5a7aa8');
        sky.addColorStop(1, night ? '#2a3050' : biome === BIOMES.snow ? '#dce6ee' : '#d8e2e6');
        b.fillStyle = sky;
        b.fillRect(0, 0, W, groundY);
        if (night) {
          b.fillStyle = '#ffffff';
          for (let i = 0; i < 80; i++) b.fillRect((i * 9301 + 49297) % W, ((i * 233280) % 1000) / 1000 * groundY * 0.7, 1.5, 1.5);
        }
        const ridge = (y: number, amp: number, color: string, seed: number) => {
          b.fillStyle = color;
          b.beginPath();
          b.moveTo(0, groundY);
          for (let x = 0; x <= W + 60; x += 60) b.lineTo(x, y - Math.abs(Math.sin(x * 0.013 + seed) * amp + Math.sin(x * 0.031 + seed * 2) * amp * 0.4));
          b.lineTo(W, groundY);
          b.fill();
        };
        ridge(groundY * 0.62, groundY * 0.22, night ? '#1c2036' : biome === BIOMES.snow ? '#b6c4d2' : '#8a98ae', 1.3);
        ridge(groundY * 0.82, groundY * 0.14, night ? '#141828' : biome.dark, 2.1);
        // Treeline
        b.fillStyle = night ? '#0e1420' : biome.treeDark;
        for (let x = -20; x < W + 40; x += 26) {
          const h = 30 + ((x * 7919) % 37);
          b.beginPath();
          b.moveTo(x, groundY);
          b.lineTo(x + 12, groundY - h);
          b.lineTo(x + 24, groundY);
          b.fill();
        }
      }
      const grd = (x0: number, w: number, color: string) => {
        b.fillStyle = color;
        b.fillRect(x0, groundY, w, H - groundY);
        b.fillStyle = 'rgba(0,0,0,0.12)';
        for (let i = 0; i < 70; i++) b.fillRect(x0 + ((i * 7349) % w), groundY + 10 + ((i * 4513) % Math.max(1, H - groundY - 20)), 6, 2);
      };
      grd(0, W / 2, groundColor(L));
      grd(W / 2, W / 2, groundColor(R));
      b.fillStyle = 'rgba(0,0,0,0.22)';
      b.fillRect(0, groundY, W, 5);
      for (const u of [L, R]) {
        b.beginPath();
        b.ellipse(pos(u), groundY + 4, 70, 12, 0, 0, Math.PI * 2);
        b.fillStyle = 'rgba(0,0,0,0.25)';
        b.fill();
      }
    }

    const draw = (t: number) => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(bg, 0, 0);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFighter(L);
      drawFighter(R);
      if (proj) {
        g.save();
        g.translate(proj.x, proj.y);
        if (proj.kind === 'arrow') {
          g.fillStyle = '#e8e0c8';
          g.fillRect(-16, -1.5, 32, 3);
          g.fillStyle = '#c8c8d0';
          g.beginPath();
          g.moveTo(16 * proj.dir, -5);
          g.lineTo(24 * proj.dir, 0);
          g.lineTo(16 * proj.dir, 5);
          g.fill();
        } else {
          const col = proj.kind === 'light' ? '#fff4b0' : proj.kind === 'hex' ? '#b080ff' : '#ff9a40';
          const grd = g.createRadialGradient(0, 0, 0, 0, 0, 22);
          grd.addColorStop(0, '#ffffff');
          grd.addColorStop(0.35, col);
          grd.addColorStop(1, 'transparent');
          g.fillStyle = grd;
          g.beginPath();
          g.arc(0, 0, 22, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      }
      if (text) {
        const k = (t - text.t0) / 800;
        g.globalAlpha = Math.max(0, 1 - k * k);
        g.font = `bold ${Math.round(scale * 7)}px system-ui, sans-serif`;
        g.textAlign = 'center';
        g.lineWidth = 5;
        g.strokeStyle = '#120c14';
        g.strokeText(text.s, text.x, text.y - k * 40);
        g.fillStyle = text.c;
        g.fillText(text.s, text.x, text.y - k * 40);
        g.globalAlpha = 1;
      }
      panel(L, 16, 'L');
      panel(R, 16, 'R');
      if (screenFlash > 0) {
        g.fillStyle = `rgba(255,255,255,${screenFlash})`;
        g.fillRect(0, 0, W, H);
      }
    };

    const loop = (t: number) => {
      if (!alive) return;
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const tween = (ms: number, step: (k: number) => void) =>
      new Promise<void>((res) => {
        if (skip.current) {
          step(1);
          return res();
        }
        const t0 = performance.now();
        const tick = () => {
          const k = Math.min(1, (performance.now() - t0) / (ms / speed));
          step(k);
          if (k >= 1 || skip.current) {
            step(1);
            res();
          } else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });

    const play = async () => {
      await tween(350, () => {});
      for (const st of result.strikes) {
        const by = st.by === attacker.uid ? attacker : defender;
        const tg = st.target === attacker.uid ? attacker : defender;
        const dir = by === R ? -1 : 1;
        const side = by === attacker ? result.forecast.atk : result.forecast.def;
        const w = side.weapon;
        const ranged = w?.wtype === 'bow' || w?.magic;
        if (ranged) {
          const kind = w?.wtype === 'bow' ? 'arrow' : w?.wtype === 'light' ? 'light' : w?.wtype === 'hex' ? 'hex' : 'magic';
          sfx(kind === 'arrow' ? 'miss' : 'magic');
          await tween(120, (k) => (fx[by.uid].dx = dir * -10 * Math.sin(k * Math.PI)));
          const x0 = pos(by) + dir * 30;
          const x1 = pos(tg) - dir * 20;
          proj = { x: x0, y: groundY - 60, kind, dir };
          await tween(360, (k) => {
            proj!.x = x0 + (x1 - x0) * k;
            proj!.y = groundY - 60 - Math.sin(k * Math.PI) * (kind === 'arrow' ? 30 : 10);
          });
          proj = null;
        } else {
          const reach = Math.abs(pos(tg) - pos(by)) - 90;
          await tween(220, (k) => (fx[by.uid].dx = dir * reach * k * k));
        }
        if (st.hit) {
          sfx(st.crit ? 'crit' : 'hit');
          if (st.crit) screenFlash = 0.7;
          fx[tg.uid].flash = 1;
          text = { x: pos(tg), y: groundY - 20 * scale - 4, s: st.crit ? `${st.dmg}!` : String(st.dmg), c: st.crit ? '#ffd84a' : '#ffffff', t0: performance.now() };
          const from = hp[tg.uid];
          await tween(260, (k) => {
            hp[tg.uid] = from + (st.targetHp - from) * k;
            fx[tg.uid].shake = 1 - k;
            fx[tg.uid].flash = 1 - k;
            screenFlash = Math.max(0, screenFlash - 0.06);
          });
          if (st.skill) text = { x: pos(by), y: groundY - 20 * scale - 40, s: st.skill, c: '#bff0ff', t0: performance.now() };
          if (st.byHp !== hp[by.uid]) {
            const f2 = hp[by.uid];
            await tween(200, (k) => (hp[by.uid] = f2 + (st.byHp - f2) * k));
          }
        } else {
          sfx('miss');
          text = { x: pos(tg), y: groundY - 20 * scale - 4, s: 'Miss', c: '#c8c8d0', t0: performance.now() };
          await tween(200, (k) => (fx[tg.uid].dx = -dir * 30 * Math.sin(k * Math.PI)));
        }
        if (!ranged) await tween(200, (k) => (fx[by.uid].dx = fx[by.uid].dx * (1 - k)));
        fx[by.uid].dx = 0;
        await tween(160, () => {});
      }
      for (const uid of result.deaths) {
        sfx('death');
        const u = uid === attacker.uid ? attacker : defender;
        await tween(500, (k) => (fx[u.uid].flash = k));
      }
      await tween(450, () => {});
      alive = false;
      onDone();
    };
    void play();
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [result, attacker, defender, hpBefore, onDone]);

  return (
    <div className="combat-scene" onClick={() => (skip.current = true)}>
      <canvas ref={ref} />
    </div>
  );
}
