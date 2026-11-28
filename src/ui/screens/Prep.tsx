import { useMemo, useState } from 'react';
import { getChapter } from '@/content';
import { getClass } from '@/game/data/classes';
import { activeRoster } from '@/game/progress';
import { evalCond } from '@/game/cond';
import { beginBattle, toCamp } from '@/store/flow';
import { useSave } from '@/store/saveStore';
import { Portrait } from '../shared/bits';
import { UnitManager } from '../camp/Inventory';
import { objectiveText } from './Battle';

export function PrepScreen({ chapterId }: { chapterId: string }) {
  const ch = getChapter(chapterId);
  const doc = useSave((s) => s.doc);
  const active = useSave((s) => s.active)!;
  const c = doc.slots[active]!;
  // Characters placed by the chapter itself (allies, guests) can't be deployed.
  const placed = useMemo(() => new Set([...(ch.joins ?? []), ...ch.units].filter((sp) => sp.char && evalCond(c, sp.if)).map((sp) => sp.char!)), [ch, c]);
  const roster = activeRoster(c).filter((u) => !placed.has(u.charId!));
  const forced = (ch.deploy.forced ?? []).filter((id) => roster.some((u) => u.charId === id));
  const max = Math.min(ch.deploy.max, ch.deploy.tiles.length);
  const [chosen, setChosen] = useState<string[]>(() => {
    const out = [...forced];
    for (const u of roster) if (out.length < max && !out.includes(u.charId!)) out.push(u.charId!);
    return out;
  });
  const [view, setView] = useState<string>(chosen[0] ?? roster[0]?.charId ?? 'rowan');
  const toggle = (id: string) => {
    if (forced.includes(id)) return;
    setChosen((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < max ? [...cur, id] : cur));
  };
  const start = () => {
    const order = [...forced, ...chosen.filter((x) => !forced.includes(x))];
    beginBattle(
      chapterId,
      order.slice(0, max).map((charId, i) => ({ charId, x: ch.deploy.tiles[i][0], y: ch.deploy.tiles[i][1] })),
    );
  };
  const viewing = roster.find((u) => u.charId === view);

  return (
    <div className="screen camp" style={{ gridTemplateColumns: 'minmax(280px, 360px) 1fr' }}>
      <div className="camp-side" style={{ borderLeft: 'none', borderRight: '2px solid var(--edge)' }}>
        <div style={{ padding: '14px 14px 8px' }}>
          <div className="muted" style={{ fontSize: 12 }}>PREPARATIONS</div>
          <h2 className="gold">
            {ch.label}: {ch.title}
          </h2>
          <div style={{ fontSize: 13, marginTop: 4 }}>◎ {objectiveText(ch.objective)}</div>
          {ch.loseText && <div style={{ fontSize: 13, color: '#ff9a8a' }}>✕ Lose if {ch.loseText}</div>}
          {ch.bonus?.map((b) => (
            <div key={b.id} style={{ fontSize: 13, color: '#bfe0ff' }}>
              ✦ Bonus: {b.text}
            </div>
          ))}
          <div className="muted" style={{ fontSize: 13, marginTop: 8 }}>
            Deploy {chosen.length}/{max}
          </div>
        </div>
        <div className="col scroll grow" style={{ padding: '0 10px', gap: 4 }}>
          {roster.map((u) => {
            const on = chosen.includes(u.charId!);
            return (
              <div key={u.uid} className={`unit-row ${view === u.charId ? 'on' : ''} ${on ? '' : 'off'}`} onClick={() => setView(u.charId!)}>
                <Portrait id={u.charId!} className="mini-portrait" />
                <div className="grow">
                  <div style={{ fontWeight: 600 }}>{u.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {getClass(u.classId).name} · Lv {u.level}
                  </div>
                </div>
                <button
                  className={`btn small ${on ? 'active' : ''}`}
                  disabled={forced.includes(u.charId!)}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggle(u.charId!);
                  }}
                >
                  {forced.includes(u.charId!) ? 'Required' : on ? 'Deployed' : 'Rest'}
                </button>
              </div>
            );
          })}
        </div>
        <div className="row" style={{ padding: 12, justifyContent: 'space-between' }}>
          <button className="btn" onClick={toCamp} disabled={c.completed.length === 0}>
            Back
          </button>
          <button className="btn primary" onClick={start}>
            To battle!
          </button>
        </div>
      </div>
      <div className="scroll" style={{ padding: 18 }}>
        {viewing && <UnitManager c={c} u={viewing} />}
      </div>
    </div>
  );
}
