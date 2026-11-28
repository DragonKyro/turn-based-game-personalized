import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getChapter } from '@/content';
import { getClass } from '@/game/data/classes';
import { byUid } from '@/game/battle';
import { unitAt } from '@/game/stats';
import { STAT_KEYS, STAT_LABEL, type Objective } from '@/game/types';
import { useBattle } from '@/store/battleStore';
import { retryChapter, toTitle } from '@/store/flow';
import { usePrefs } from '@/store/prefsStore';
import { activeCampaign } from '@/store/saveStore';
import { playMusic } from '@/audio/music';
import { CombatScene } from '../battle/CombatScene';
import { controller } from '../battle/controller';
import { ActionMenu, ArtsMenu, ForecastPanel, InspectModal, ItemsMenu, PickPanel, QuoteBox, TerrainPanel, TradeModal, UnitPanel } from '../battle/Hud';
import { MapRenderer } from '../battle/renderer';
import { initialUi, setUi, useBattleUi } from '../battle/uiStore';
import { Modal, Portrait } from '../shared/bits';
import { Settings } from '../shared/Settings';
import { ScenePlayer } from './ScenePlayer';

export function objectiveText(o: Objective): string {
  switch (o.type) {
    case 'rout':
      return 'Defeat every enemy';
    case 'boss':
      return 'Defeat the commander';
    case 'seize':
      return 'Seize the marked tile with Rowan';
    case 'survive':
      return `Survive ${o.turns} turns`;
    case 'escape':
      return o.who === 'rowan' ? 'Get Rowan to the marked tile' : 'Escort to the marked tile';
    case 'defend':
      return `Hold out for ${o.turns} turns`;
  }
}

export function BattleScreen() {
  const s = useBattle((b) => b.state)!;
  useBattle((b) => b.version);
  const ui = useBattleUi();
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [menu, setMenu] = useState(false);
  const [camKey, setCamKey] = useState(0);
  const prefs = usePrefs();
  const ch = getChapter(s.chapterId);

  useLayoutEffect(() => {
    useBattleUi.setState(initialUi());
    const r = new MapRenderer(canvas.current!, s);
    r.onCamera = () => setCamKey((k) => k + 1);
    const ro = new ResizeObserver(() => {
      const el = wrap.current!;
      r.resize(el.clientWidth, el.clientHeight);
      setCamKey((k) => k + 1);
    });
    ro.observe(wrap.current!);
    r.resize(wrap.current!.clientWidth, wrap.current!.clientHeight);
    controller.attach(r);
    if (import.meta.env.DEV) {
      // Test hook for scripts/drive.mjs.
      (window as unknown as { __oath: unknown }).__oath = {
        tile: (x: number, y: number) => {
          const [px, py] = r.tileToScreen(x, y);
          return [px + r.T / 2, py + r.T / 2];
        },
        controller,
        state: () => useBattle.getState().state,
      };
    }
    const rowan = s.units.find((u) => u.charId === 'rowan');
    if (rowan) void r.ensureVisible(rowan.x, rowan.y, 3);
    return () => {
      ro.disconnect();
      r.destroy();
      controller.r = null;
    };
    // The battle object is fixed for the life of this screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    playMusic(ch.music ?? 'battle');
  }, [ch.music]);

  useEffect(() => controller.syncPrefs(), [prefs]);

  // Keyboard: arrows move the cursor, Enter/Z confirm, Esc/X cancel, E end turn, D danger zone.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const u = useBattleUi.getState();
      if (u.overlay || menu) return;
      const h = u.hover ?? [0, 0];
      const mv = (dx: number, dy: number) => {
        e.preventDefault();
        if (u.mode === 'target' || u.mode === 'pick') return controller.cycleTarget(dx + dy > 0 ? 1 : -1);
        const x = Math.max(0, Math.min(s.w - 1, h[0] + dx));
        const y = Math.max(0, Math.min(s.h - 1, h[1] + dy));
        controller.hover(x, y);
        void controller.r?.ensureVisible(x, y, 1);
      };
      switch (e.key) {
        case 'ArrowLeft':
          return mv(-1, 0);
        case 'ArrowRight':
          return mv(1, 0);
        case 'ArrowUp':
          return mv(0, -1);
        case 'ArrowDown':
          return mv(0, 1);
        case 'Enter':
        case 'z':
        case ' ':
          e.preventDefault();
          if (u.mode === 'target') return void controller.confirmAttack();
          if (u.mode === 'pick') return void controller.confirmPick();
          return controller.click(h[0], h[1]);
        case 'Escape':
        case 'x':
          return controller.cancel();
        case 'e':
          return void controller.endTurn();
        case 'd':
          return controller.toggleDanger();
        case 'w':
          if (u.mode === 'target') controller.cycleWeapon(1);
          return;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [s, menu]);

  // Pointer: tap = click, drag = pan, right-click = cancel.
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (e.button === 2) return;
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const r = controller.r;
    if (!r) return;
    const d = drag.current;
    if (d) {
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (d.moved || Math.abs(dx) + Math.abs(dy) > 10) {
        d.moved = true;
        r.panBy(-dx, -dy);
        d.x = e.clientX;
        d.y = e.clientY;
        return;
      }
    }
    if (e.pointerType === 'mouse') {
      const t = r.tileAt(e.clientX, e.clientY);
      if (t) controller.hover(t[0], t[1]);
    }
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved || !controller.r) return;
    const t = controller.r.tileAt(e.clientX, e.clientY);
    if (t) controller.click(t[0], t[1]);
  };

  const sel = ui.sel ? byUid(s, ui.sel) : undefined;
  const r = controller.r;
  let menuAt: [number, number] = [0, 0];
  if (sel && r && wrap.current) {
    void camKey;
    const [px, py] = r.tileToScreen(sel.x, sel.y);
    const W = wrap.current.clientWidth;
    const H = wrap.current.clientHeight;
    const left = px + r.T + 8 + 150 > W ? px - 160 : px + r.T + 8;
    menuAt = [Math.max(4, left), Math.max(4, Math.min(H - 330, py - 10))];
  }
  const hoverUnit = ui.hover ? unitAt(s, ui.hover[0], ui.hover[1]) : undefined;
  const panelUnit = hoverUnit ?? sel;
  const ov = ui.overlay;
  const campaign = activeCampaign();
  const pickTarget = ui.mode === 'trade' && ui.pick ? byUid(s, ui.pick.uids[ui.pick.idx]) : undefined;

  return (
    <div className="screen battle" onContextMenu={(e) => e.preventDefault()}>
      <div className="topbar">
        <span className="gold" style={{ fontFamily: 'var(--serif)', fontWeight: 600 }}>
          {ch.label}: {ch.title}
        </span>
        <span className="obj">
          ◎ {objectiveText(s.objective)}
          {ch.loseText ? ` · Lose if ${ch.loseText}` : ''}
        </span>
        <span className="grow" />
        <span className="tag">Turn {s.turn}</span>
        <button className={`btn small ${ui.danger ? 'active' : ''}`} onClick={() => controller.toggleDanger()} title="Show every tile an enemy can reach and attack next turn (D)">
          Danger zone
        </button>
        <button className="btn small primary" disabled={s.phase !== 'player' || ui.mode === 'busy' || ui.mode === 'menu'} onClick={() => void controller.endTurn()} title="End the player phase (E)">
          End turn
        </button>
        <button className="btn small" onClick={() => setMenu(true)}>
          Menu
        </button>
      </div>
      <div
        className="mapwrap"
        ref={wrap}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={() => setUi({ hover: ui.mode === 'idle' ? null : ui.hover })}
        onContextMenu={(e) => {
          e.preventDefault();
          controller.cancel();
        }}
      >
        <canvas ref={canvas} />
        {panelUnit && !ov && <UnitPanel s={s} u={panelUnit} />}
        {ui.hover && !ov && <TerrainPanel s={s} x={ui.hover[0]} y={ui.hover[1]} />}
        {sel && ui.mode === 'menu' && <ActionMenu items={ui.menu} at={menuAt} />}
        {sel && ui.mode === 'arts' && <ArtsMenu at={menuAt} />}
        {sel && ui.mode === 'items' && <ItemsMenu u={sel} at={menuAt} />}
        {ui.mode === 'target' && ui.forecast && <ForecastPanel s={s} f={ui.forecast} />}
        {ui.mode === 'pick' && ui.pick && <PickPanel s={s} />}
        {ui.mode === 'canto' && (
          <div className="panel forecast" style={{ width: 230 }} onPointerDown={(e) => e.stopPropagation()}>
            <div className="gold">Canto</div>
            <div className="muted" style={{ fontSize: 12 }}>Move again, or stay.</div>
            <div className="row" style={{ justifyContent: 'flex-end', marginTop: 6 }}>
              <button className="btn small" onClick={() => controller.cancel()}>
                Stay here
              </button>
            </div>
          </div>
        )}
        {ui.banner && (
          <div key={ui.banner.key} className={`phase-banner ${ui.banner.team}`}>
            {ui.banner.team === 'player' ? 'Player Phase' : ui.banner.team === 'enemy' ? 'Enemy Phase' : ui.banner.team === 'ally' ? 'Ally Phase' : 'Other Phase'}
            <div style={{ fontSize: '0.4em', fontFamily: 'var(--sans)' }}>Turn {ui.banner.turn}</div>
          </div>
        )}
        <div className="toasts">
          {ui.toasts.map((t) => (
            <div key={t.id} className="panel toast">
              {t.text}
            </div>
          ))}
        </div>
        {ui.exp && <ExpPanel key={ui.exp.key} name={ui.exp.name} from={ui.exp.from} to={ui.exp.to} />}
      </div>

      {sel && pickTarget && <TradeModal s={s} a={sel} b={pickTarget} />}
      {ui.inspect && <InspectModal s={s} uid={ui.inspect} />}
      {ov?.kind === 'scene' && <ScenePlayer overlay script={ov.script} campaign={campaign} onDone={() => ov.resolve()} />}
      {ov?.kind === 'quote' && <QuoteBox cast={ov.cast} name={ov.name} text={ov.text} onDone={ov.resolve} />}
      {ov?.kind === 'combat' && <CombatScene result={ov.result} attacker={ov.attacker} defender={ov.defender} hpBefore={ov.hpBefore} onDone={ov.resolve} />}
      {ov?.kind === 'levelup' && <LevelUpModal ov={ov} />}
      {menu && <BattleMenu chapterId={s.chapterId} onClose={() => setMenu(false)} />}
    </div>
  );
}

function ExpPanel({ name, from, to }: { name: string; from: number; to: number }) {
  const [w, setW] = useState(from % 100);
  useEffect(() => {
    const t = requestAnimationFrame(() => setW(to >= 100 ? 100 : to));
    return () => cancelAnimationFrame(t);
  }, [to]);
  return (
    <div className="panel exp-panel">
      <div className="row" style={{ justifyContent: 'space-between', fontSize: 13 }}>
        <span>{name}</span>
        <span className="gold">EXP {Math.min(99, to % 100 === 0 && to > 0 ? 100 : to % 100)}</span>
      </div>
      <div className="bar" style={{ height: 10, marginTop: 4 }}>
        <div style={{ width: `${w}%` }} />
      </div>
    </div>
  );
}

function LevelUpModal({ ov }: { ov: Extract<NonNullable<ReturnType<typeof useBattleUi.getState>['overlay']>, { kind: 'levelup' }> }) {
  const lu = ov.gain.levelUps[0];
  useEffect(() => {
    const t = setTimeout(ov.resolve, 4000);
    return () => clearTimeout(t);
  }, [ov]);
  return (
    <div className="modal-back" onClick={ov.resolve}>
      <div className="panel levelup">
        <div className="row" style={{ gap: 12 }}>
          <Portrait id={useBattle.getState().state?.units.find((u) => u.uid === lu.uid)?.charId ?? ''} className="mini-portrait" style={{ width: 64, height: 74 }} />
          <div>
            <h2 className="gold">Level Up!</h2>
            <div>
              {lu.name} · {getClass(lu.classId).name} Lv {lu.level}
            </div>
          </div>
        </div>
        <div className="stat-grid" style={{ marginTop: 10, gridTemplateColumns: 'auto auto auto auto' }}>
          {STAT_KEYS.map((k) => (
            <LevelStat key={k} label={STAT_LABEL[k]} before={lu.before[k]} gain={lu.gains[k] ?? 0} />
          ))}
        </div>
      </div>
    </div>
  );
}

function LevelStat({ label, before, gain }: { label: string; before: number; gain: number }) {
  return (
    <>
      <span className="muted">{label}</span>
      <span className={gain ? 'up' : ''}>
        {before + gain} {gain ? `+${gain}` : ''}
      </span>
    </>
  );
}

function BattleMenu({ chapterId, onClose }: { chapterId: string; onClose: () => void }) {
  const [settings, setSettings] = useState(false);
  if (settings) return <Settings onClose={() => setSettings(false)} />;
  return (
    <Modal onClose={onClose}>
      <h2 style={{ marginBottom: 12 }}>Battle Menu</h2>
      <div className="col" style={{ minWidth: 260 }}>
        <button className="btn" onClick={onClose}>
          Resume
        </button>
        <button className="btn" onClick={() => setSettings(true)}>
          Settings
        </button>
        <button
          className="btn"
          onClick={() => {
            onClose();
            retryChapter(chapterId);
          }}
        >
          Restart battle
        </button>
        <button className="btn" onClick={toTitle} title="The battle is saved; Continue resumes it.">
          Suspend & quit to title
        </button>
        <div className="muted" style={{ fontSize: 12, marginTop: 6, lineHeight: 1.5 }}>
          Click a unit to move it. Click an enemy to see its range. Drag to scroll. Right-click or Esc to cancel. Keys: arrows, Enter, Esc, E end turn, D danger zone, W switch weapon.
        </div>
      </div>
    </Modal>
  );
}
