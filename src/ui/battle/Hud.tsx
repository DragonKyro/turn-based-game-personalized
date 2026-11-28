import { useState } from 'react';
import { CAST } from '@/content/cast';
import { getClass } from '@/game/data/classes';
import { getItem } from '@/game/data/items';
import { TERRAIN } from '@/game/data/terrain';
import { ARTS } from '@/game/data/skills';
import { byUid, canUseItem, discard, equipAt, tradeItems, type ActionId } from '@/game/battle';
import { auraFor, canWield, effStats, equippedIndex, maxHp, unitAt } from '@/game/stats';
import type { BattleState, BUnit } from '@/game/types';
import { touchBattle } from '@/store/battleStore';
import { Bar, Modal, Portrait, SpriteIcon, UnitSheet, itemLabel } from '../shared/bits';
import { controller } from './controller';
import { useBattleUi } from './uiStore';
import type { Forecast, Side } from '@/game/combat';

const ACTION_LABEL: Record<ActionId, string> = {
  attack: 'Attack',
  art: 'Arts',
  staff: 'Staff',
  talk: 'Talk',
  visit: 'Visit',
  chest: 'Open Chest',
  seize: 'Seize',
  escape: 'Escape',
  song: 'Sing',
  steal: 'Steal',
  item: 'Items',
  trade: 'Trade',
  wait: 'Wait',
};

export function UnitPanel({ s, u }: { s: BattleState; u: BUnit }) {
  const w = equippedIndex(u) >= 0 ? getItem(u.items[equippedIndex(u)].id) : null;
  const aura = auraFor(s, u);
  const st = effStats(u);
  return (
    <div className="panel hud-panel unit-panel">
      <div className="row" style={{ gap: 10 }}>
        {u.charId || u.cast ? <Portrait id={u.charId ?? u.cast!} className="mini-portrait" /> : <SpriteIcon classId={u.classId} team={u.team} size={36} />}
        <div className="col grow" style={{ gap: 3 }}>
          <div style={{ fontWeight: 600, color: u.team === 'player' ? '#9cc0ff' : u.team === 'ally' ? '#9ae0a0' : u.team === 'other' ? '#c8a8f0' : '#ff9a8a' }}>
            {u.name} {u.boss && <span className="gold">★</span>}
          </div>
          <div className="muted" style={{ fontSize: 12 }}>
            {getClass(u.classId).name} · Lv {u.level}
          </div>
          <div className="row" style={{ gap: 6 }}>
            <span style={{ fontSize: 12, width: 52 }}>
              {u.hp}/{maxHp(u)}
            </span>
            <div className="grow">
              <Bar value={u.hp} max={maxHp(u)} />
            </div>
          </div>
        </div>
      </div>
      <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
        {w ? `⚔ ${w.name}` : 'Unarmed'} · Str {st.str} Mag {st.mag} Spd {st.spd} Def {st.def} Res {st.res}
      </div>
      {aura.sources.length > 0 && <div style={{ fontSize: 11, color: '#bfe0ff', marginTop: 2 }}>{aura.sources.join(' · ')}</div>}
    </div>
  );
}

export function TerrainPanel({ s, x, y }: { s: BattleState; x: number; y: number }) {
  const t = TERRAIN[s.terrain[y][x]];
  const v = s.villages[`${x},${y}`];
  return (
    <div className="panel hud-panel terrain-panel">
      <div style={{ fontWeight: 600 }}>{t.id === 'village' && v === 'razed' ? 'Ruined Village' : t.name}</div>
      <div className="muted" style={{ fontSize: 12 }}>
        Def {t.def} · Avo {t.avo}
      </div>
      {t.heal ? <div style={{ fontSize: 12, color: '#8ff08a' }}>Heals {t.heal}%</div> : null}
      {t.harm ? <div style={{ fontSize: 12, color: '#c8d8ff' }}>Blight −{t.harm}%</div> : null}
    </div>
  );
}

export function ActionMenu({ items, at }: { items: ActionId[]; at: [number, number] }) {
  return (
    <div className="panel action-menu" style={{ left: at[0], top: at[1] }} onPointerDown={(e) => e.stopPropagation()}>
      {items.map((id) => (
        <button key={id} className="btn" onClick={() => controller.chooseAction(id)}>
          {ACTION_LABEL[id]}
        </button>
      ))}
      <button className="btn" style={{ opacity: 0.7 }} onClick={() => controller.cancel()}>
        Cancel
      </button>
    </div>
  );
}

export function ArtsMenu({ at }: { at: [number, number] }) {
  const arts = controller.usableArts();
  return (
    <div className="panel action-menu" style={{ left: at[0], top: at[1], minWidth: 230 }} onPointerDown={(e) => e.stopPropagation()}>
      {arts.map((id) => (
        <button key={id} className="btn" onClick={() => controller.chooseArt(id)} title={ARTS[id].desc}>
          <div>{ARTS[id].name}</div>
          <div className="muted" style={{ fontSize: 11, whiteSpace: 'normal' }}>{ARTS[id].desc}</div>
        </button>
      ))}
      <button className="btn" style={{ opacity: 0.7 }} onClick={() => controller.cancel()}>
        Back
      </button>
    </div>
  );
}

export function ItemsMenu({ u, at }: { u: BUnit; at: [number, number] }) {
  const [, setTick] = useState(0);
  const eq = equippedIndex(u);
  return (
    <div className="panel action-menu items-list" style={{ left: at[0], top: at[1], minWidth: 260 }} onPointerDown={(e) => e.stopPropagation()}>
      {u.items.map((it, i) => {
        const d = getItem(it.id);
        const weapon = d.kind === 'weapon' && canWield(u, d);
        return (
          <div key={i} className="row" style={{ gap: 4 }}>
            <span className="grow" style={{ fontSize: 13 }} title={d.desc}>
              {i === eq ? '⚔ ' : ''}
              {itemLabel(it)}
            </span>
            {weapon && i !== eq && (
              <button
                className="btn small"
                onClick={() => {
                  equipAt(u, i);
                  touchBattle();
                  setTick((n) => n + 1);
                }}
              >
                Equip
              </button>
            )}
            {canUseItem(u, i) && (
              <button className="btn small" onClick={() => controller.useItemAt(i)}>
                Use
              </button>
            )}
            {!d.unique && (
              <button
                className="btn small danger"
                onClick={() => {
                  discard(u, i);
                  touchBattle();
                  setTick((n) => n + 1);
                }}
              >
                ✕
              </button>
            )}
          </div>
        );
      })}
      <button className="btn" style={{ opacity: 0.7, marginTop: 4 }} onClick={() => controller.cancel()}>
        Back
      </button>
    </div>
  );
}

export function TradeModal({ s, a, b }: { s: BattleState; a: BUnit; b: BUnit }) {
  const [pick, setPick] = useState<{ who: 'a' | 'b'; i: number } | null>(null);
  const [, setTick] = useState(0);
  const click = (who: 'a' | 'b', i: number) => {
    if (!pick) return setPick({ who, i });
    if (pick.who === who) return setPick(pick.i === i ? null : { who, i });
    const [ua, ia, ub, ib] = pick.who === 'a' ? [a, pick.i, b, i] : [a, i, b, pick.i];
    tradeItems(ua, ia, ub, ib);
    setPick(null);
    setTick((n) => n + 1);
  };
  void s;
  const col = (u: BUnit, who: 'a' | 'b') => (
    <div className="col grow" style={{ gap: 4, minWidth: 220 }}>
      <div className="row">
        <Portrait id={u.charId ?? ''} className="mini-portrait" />
        <h3>{u.name}</h3>
      </div>
      {[0, 1, 2, 3, 4].map((i) => (
        <button key={i} className={`btn ${pick?.who === who && pick.i === i ? 'active' : ''}`} style={{ textAlign: 'left' }} onClick={() => click(who, i < u.items.length ? i : -1)}>
          {u.items[i] ? itemLabel(u.items[i]) : <span className="muted">— empty —</span>}
        </button>
      ))}
    </div>
  );
  return (
    <Modal onClose={() => controller.endTrade()}>
      <h2 style={{ marginBottom: 10 }}>Trade</h2>
      <div className="muted" style={{ fontSize: 13, marginBottom: 10 }}>Click an item, then click an item or empty slot on the other side to swap.</div>
      <div className="row" style={{ alignItems: 'flex-start', gap: 18 }}>
        {col(a, 'a')}
        {col(b, 'b')}
      </div>
      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
        <button className="btn primary" onClick={() => controller.endTrade()}>
          Done
        </button>
      </div>
    </Modal>
  );
}

function SideCol({ side, u, color }: { side: Side; u: BUnit; color: 'blue' | 'red' }) {
  const n = side.canStrike ? side.count * (side.brave ? 2 : 1) : 0;
  return (
    <td style={{ verticalAlign: 'top', width: '42%' }}>
      <div className={color} style={{ fontWeight: 600 }}>{u.name}</div>
      <div className="muted" style={{ fontSize: 12 }}>{side.weapon?.name ?? 'No weapon'}</div>
      <div style={{ fontSize: 20, fontWeight: 700 }}>{side.hp} <span className="muted" style={{ fontSize: 12 }}>HP</span></div>
      <div style={{ fontSize: 15 }}>
        {side.canStrike ? (
          <>
            {side.dmg}
            {n > 1 && <span className="gold"> ×{n}</span>}
          </>
        ) : (
          '—'
        )}
      </div>
      <div>{side.canStrike ? `${side.hit}%` : '—'}</div>
      <div>{side.canStrike ? `${side.crit}%` : '—'}</div>
      <div style={{ fontSize: 12 }}>
        {side.triangle > 0 && <span style={{ color: '#8ff08a' }}>▲ </span>}
        {side.triangle < 0 && <span style={{ color: '#ff8a7a' }}>▼ </span>}
        {side.effective && <span className="gold">Effective!</span>}
      </div>
    </td>
  );
}

export function ForecastPanel({ s, f }: { s: BattleState; f: Forecast }) {
  const a = byUid(s, f.atk.uid)!;
  const d = byUid(s, f.def.uid)!;
  const ws = controller.weaponsFor(a, d);
  const ui = useBattleUi.getState();
  const hpAfter = (side: Side, foe: Side) => {
    const n = foe.canStrike ? foe.count * (foe.brave ? 2 : 1) : 0;
    return Math.max(0, side.hp - foe.dmg * n);
  };
  return (
    <div className="panel forecast" onPointerDown={(e) => e.stopPropagation()}>
      <table>
        <tbody>
          <tr>
            <SideCol side={f.atk} u={a} color={a.team === 'player' ? 'blue' : 'red'} />
            <td className="k" style={{ verticalAlign: 'top', paddingTop: 52, lineHeight: '1.55' }}>
              <div>&nbsp;</div>
              <div>Dmg</div>
              <div>Hit</div>
              <div>Crit</div>
            </td>
            <SideCol side={f.def} u={d} color={d.team === 'player' ? 'blue' : 'red'} />
          </tr>
        </tbody>
      </table>
      <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
        If every blow lands: {a.name} {hpAfter(f.atk, f.def)} HP · {d.name} {hpAfter(f.def, f.atk)} HP
      </div>
      {f.art && <div style={{ color: '#9cc0ff', fontSize: 12, marginTop: 2 }}>Art: {f.art.name} — {f.art.desc}</div>}
      <div className="row" style={{ marginTop: 8, justifyContent: 'space-between' }}>
        <div className="row" style={{ gap: 4 }}>
          {ui.targets.length > 1 && (
            <button className="btn small" onClick={() => controller.cycleTarget(1)}>
              Next target
            </button>
          )}
          {ws.length > 1 && (
            <button className="btn small" onClick={() => controller.cycleWeapon(1)}>
              Weapon ⇄
            </button>
          )}
        </div>
        <div className="row" style={{ gap: 4 }}>
          <button className="btn small" onClick={() => controller.cancel()}>
            Back
          </button>
          <button className="btn small primary" onClick={() => void controller.confirmAttack()}>
            Fight!
          </button>
        </div>
      </div>
    </div>
  );
}

export function PickPanel({ s }: { s: BattleState }) {
  const ui = useBattleUi.getState();
  const p = ui.pick!;
  const t = byUid(s, p.uids[p.idx]);
  const label = { talk: 'Talk to', song: 'Sing for', steal: 'Steal from', trade: 'Trade with', staff: 'Heal' }[p.action];
  return (
    <div className="panel forecast" style={{ width: 260 }} onPointerDown={(e) => e.stopPropagation()}>
      <div className="gold" style={{ marginBottom: 4 }}>
        {label} {t?.name}
      </div>
      {p.action === 'staff' && t && (
        <div className="muted" style={{ fontSize: 12 }}>
          HP {t.hp}/{maxHp(t)} · {getItem(byUid(s, ui.sel!)!.items[p.staffIndex!].id).name}
        </div>
      )}
      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 8, gap: 4 }}>
        {p.uids.length > 1 && (
          <button className="btn small" onClick={() => controller.cycleTarget(1)}>
            Next
          </button>
        )}
        <button className="btn small" onClick={() => controller.cancel()}>
          Back
        </button>
        <button className="btn small primary" onClick={() => void controller.confirmPick()}>
          Confirm
        </button>
      </div>
    </div>
  );
}

export function InspectModal({ s, uid }: { s: BattleState; uid: string }) {
  const u = byUid(s, uid);
  if (!u) return null;
  return (
    <Modal onClose={() => useBattleUi.setState({ inspect: null })}>
      <UnitSheet u={u} battle />
      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 10 }}>
        <button className="btn" onClick={() => useBattleUi.setState({ inspect: null })}>
          Close
        </button>
      </div>
    </Modal>
  );
}

export function QuoteBox({ cast, name, text, onDone }: { cast?: string; name: string; text: string; onDone: () => void }) {
  return (
    <div className="modal-back" style={{ background: '#0006', alignItems: 'flex-end' }} onClick={onDone}>
      <div className="panel quote-box">
        {cast && CAST[cast]?.portrait && <Portrait id={cast} />}
        <div>
          <div className="gold" style={{ fontWeight: 600, marginBottom: 4 }}>{name}</div>
          <div>{text}</div>
        </div>
      </div>
    </div>
  );
}

export { unitAt };
