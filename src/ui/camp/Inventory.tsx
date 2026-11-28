import { useState } from 'react';
import { getClass } from '@/game/data/classes';
import { getItem } from '@/game/data/items';
import { promotionOptions } from '@/game/leveling';
import { canWield, equippedIndex } from '@/game/stats';
import type { Campaign, UnitData } from '@/game/types';
import { itemLabel, UnitSheet } from '../shared/bits';
import { equipItem, fromConvoy, promoteUnit, removeAccessory, toConvoy, useBooster } from './army';

/** A unit's sheet plus item management against the convoy. */
export function UnitManager({ c, u }: { c: Campaign; u: UnitData }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState<'usable' | 'all'>('usable');
  const eq = equippedIndex(u);
  const promos = promotionOptions(u, c.route);
  const hasSeal = c.convoy.some((it) => it.id === 'thornseal');
  const convoy = c.convoy.map((it, i) => [it, i] as const).filter(([it]) => {
    if (filter === 'all') return true;
    const d = getItem(it.id);
    if (d.kind === 'weapon' || d.kind === 'staff') return canWield(u, d);
    return true;
  });
  return (
    <div className="col" style={{ gap: 12 }}>
      <UnitSheet u={u} />
      {promos.length > 0 && (
        <div className="card">
          <div className="gold" style={{ marginBottom: 6 }}>Ready to promote</div>
          {hasSeal ? (
            <div className="row" style={{ flexWrap: 'wrap' }}>
              {promos.map((p) => (
                <button key={p} className="btn" title={getClass(p).desc} onClick={() => promoteUnit(u.charId!, p)}>
                  Become {getClass(p).name}
                </button>
              ))}
            </div>
          ) : (
            <div className="muted" style={{ fontSize: 13 }}>Needs a Thornseal (sold at the market from Act II, sometimes found).</div>
          )}
        </div>
      )}
      <div className="row" style={{ alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
        <div className="col grow" style={{ gap: 4, minWidth: 200 }}>
          <div className="muted" style={{ fontSize: 12 }}>CARRIED ({u.items.length}/5)</div>
          {u.items.map((it, i) => {
            const d = getItem(it.id);
            return (
              <div key={i} className="row" style={{ gap: 4 }}>
                <span className="grow" style={{ fontSize: 13 }} title={d.desc}>
                  {i === eq ? '⚔ ' : ''}
                  {itemLabel(it)}
                </span>
                {d.kind === 'weapon' && canWield(u, d) && i !== eq && (
                  <button className="btn small" onClick={() => equipItem(u.charId!, i)}>
                    Equip
                  </button>
                )}
                <button className="btn small" onClick={() => toConvoy(u.charId!, i)}>
                  Store
                </button>
              </div>
            );
          })}
          {u.accessory && (
            <div className="row" style={{ gap: 4 }}>
              <span className="grow gold" style={{ fontSize: 13 }}>◆ {getItem(u.accessory).name}</span>
              <button className="btn small" onClick={() => removeAccessory(u.charId!)}>
                Remove
              </button>
            </div>
          )}
        </div>
        <div className="col grow" style={{ gap: 4, minWidth: 220 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="muted" style={{ fontSize: 12 }}>CONVOY ({c.convoy.length})</span>
            <button className="btn small" onClick={() => setFilter(filter === 'usable' ? 'all' : 'usable')}>
              {filter === 'usable' ? 'Usable' : 'All'}
            </button>
          </div>
          <div className="col scroll" style={{ gap: 3, maxHeight: 220 }}>
            {convoy.length === 0 && <div className="muted" style={{ fontSize: 13 }}>Empty</div>}
            {convoy.map(([it, i]) => {
              const d = getItem(it.id);
              return (
                <div key={i} className="row" style={{ gap: 4 }}>
                  <span className="grow" style={{ fontSize: 13 }} title={d.desc}>
                    {itemLabel(it)}
                  </span>
                  {d.kind === 'consumable' && d.boost ? (
                    <button className="btn small" onClick={() => setMsg(useBooster(u.charId!, i))}>
                      Use
                    </button>
                  ) : d.kind !== 'seal' ? (
                    <button className="btn small" disabled={d.kind !== 'accessory' && u.items.length >= 5} onClick={() => fromConvoy(u.charId!, i)}>
                      {d.kind === 'accessory' ? 'Wear' : 'Take'}
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {msg && <div className="gold">{msg}</div>}
    </div>
  );
}
