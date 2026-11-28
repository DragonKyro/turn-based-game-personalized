import { useEffect, useState } from 'react';
import { CHAPTER_LIST, CHAPTERS } from '@/content';
import { SUPPORTS } from '@/content/supports';
import { CHARACTERS } from '@/game/data/characters';
import { getClass } from '@/game/data/classes';
import { getItem, SHOP_STOCK } from '@/game/data/items';
import { pairKey } from '@/game/cond';
import { activeRoster, supportReady, taleAvailable, SUPPORT_THRESHOLDS } from '@/game/progress';
import { startChapter, toTitle, viewSupport } from '@/store/flow';
import { useSave } from '@/store/saveStore';
import { playMusic } from '@/audio/music';
import { Portrait, itemLabel } from '../shared/bits';
import { CloudChip } from '../shared/Cloud';
import { Settings } from '../shared/Settings';
import { UnitManager } from '../camp/Inventory';
import { WorldMap, type MapNode } from '../camp/WorldMap';
import { buy, sell, sellPrice } from '../camp/army';

type Tab = 'march' | 'army' | 'market' | 'bonds' | 'journal';

export function CampScreen() {
  const doc = useSave((s) => s.doc);
  const active = useSave((s) => s.active)!;
  const c = doc.slots[active]!;
  const [tab, setTab] = useState<Tab>('march');
  const [settings, setSettings] = useState(false);
  const next = CHAPTERS[c.chapter];
  const tales = CHAPTER_LIST.filter((t) => taleAvailable(c, t));
  const [picked, setPicked] = useState<string | null>(next?.id ?? tales[0]?.id ?? null);
  useEffect(() => playMusic('camp'), []);

  const nodes: MapNode[] = [
    ...CHAPTER_LIST.filter((x) => c.completed.includes(x.id) || c.talesDone.includes(x.id)).map((ch) => ({ ch, state: 'done' as const })),
    ...tales.map((ch) => ({ ch, state: 'tale' as const })),
    ...(next ? [{ ch: next, state: 'next' as const }] : []),
  ];
  const pickedCh = picked ? CHAPTERS[picked] : null;

  return (
    <div className="screen camp">
      <div className="worldmap">
        <WorldMap nodes={nodes} onPick={(id) => {
          setPicked(id);
          setTab('march');
        }} selected={picked} />
        <div className="row" style={{ position: 'absolute', top: 10, left: 10 }}>
          <button className="btn small" onClick={toTitle}>
            ← Title
          </button>
          <CloudChip />
          <button className="btn small" onClick={() => setSettings(true)}>
            Settings
          </button>
        </div>
        <div className="panel" style={{ position: 'absolute', bottom: 10, left: 10, padding: '6px 12px', fontSize: 13 }}>
          <span className="gold">{c.gold}</span> gold · {activeRoster(c).length} companions · {c.route === 'common' ? 'Act I' : c.route === 'crown' ? 'Crown route' : 'Thorn route'}
        </div>
      </div>
      <div className="camp-side">
        <div className="tabs">
          {(['march', 'army', 'market', 'bonds', 'journal'] as Tab[]).map((t) => (
            <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {t === 'march' ? 'March' : t === 'army' ? 'Army' : t === 'market' ? 'Market' : t === 'bonds' ? 'Bonds' : 'Journal'}
              {t === 'bonds' && readyCount(c) > 0 ? ` (${readyCount(c)})` : ''}
            </button>
          ))}
        </div>
        <div className="scroll grow" style={{ padding: 14 }}>
          {tab === 'march' && (
            <div className="col" style={{ gap: 12 }}>
              {!next && !tales.length && <div className="muted">The road ends here for now. The story continues in Act II.</div>}
              {pickedCh && (
                <div className="card sel">
                  <div className="muted" style={{ fontSize: 12 }}>{pickedCh.kind === 'tale' ? 'TALE' : pickedCh.label.toUpperCase()}</div>
                  <h2 className="gold">{pickedCh.title}</h2>
                  <div className="muted" style={{ fontSize: 13 }}>{pickedCh.where.name}</div>
                  <p style={{ fontFamily: 'var(--serif)', lineHeight: 1.5 }}>{pickedCh.summary}</p>
                  <button className="btn primary" onClick={() => startChapter(pickedCh.id)}>
                    {pickedCh.kind === 'tale' ? 'Begin tale ▸' : 'Set out ▸'}
                  </button>
                </div>
              )}
              {next && picked !== next.id && (
                <button className="btn" onClick={() => setPicked(next.id)}>
                  {next.label}: {next.title}
                </button>
              )}
              {tales.length > 0 && <div className="muted" style={{ fontSize: 12 }}>TALES — optional stories of your companions. They vanish if left too long.</div>}
              {tales
                .filter((t) => t.id !== picked)
                .map((t) => (
                  <button key={t.id} className="btn" style={{ textAlign: 'left' }} onClick={() => setPicked(t.id)}>
                    ✦ {t.title} <span className="muted">— {CHARACTERS[t.hero ?? '']?.name}</span>
                  </button>
                ))}
            </div>
          )}
          {tab === 'army' && <Army />}
          {tab === 'market' && <Market />}
          {tab === 'bonds' && <Bonds />}
          {tab === 'journal' && <Journal />}
        </div>
      </div>
      {settings && <Settings onClose={() => setSettings(false)} />}
    </div>
  );
}

function readyCount(c: NonNullable<ReturnType<typeof useSave.getState>['doc']['slots'][number]>): number {
  return SUPPORTS.filter((s) => {
    const both = activeRoster(c).some((u) => u.charId === s.a) && activeRoster(c).some((u) => u.charId === s.b);
    return both && supportReady(c, pairKey(s.a, s.b), s.ranks.length) > 0;
  }).length;
}

function useCampaign() {
  const doc = useSave((s) => s.doc);
  const active = useSave((s) => s.active)!;
  return doc.slots[active]!;
}

function Army() {
  const c = useCampaign();
  const roster = activeRoster(c);
  const [sel, setSel] = useState(roster[0]?.charId ?? '');
  const u = roster.find((x) => x.charId === sel);
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="row" style={{ flexWrap: 'wrap', gap: 4 }}>
        {roster.map((x) => (
          <button key={x.uid} className={`btn small ${x.charId === sel ? 'active' : ''}`} onClick={() => setSel(x.charId!)} title={`${getClass(x.classId).name} Lv ${x.level}`}>
            {x.name.split(' ')[0]} <span className="muted">{x.level}</span>
          </button>
        ))}
      </div>
      {u && <UnitManager c={c} u={u} />}
      {c.fallen.length > 0 && (
        <div className="muted" style={{ fontSize: 13 }}>
          Fallen: {c.fallen.map((id) => CHARACTERS[id]?.name ?? id).join(', ')}
        </div>
      )}
    </div>
  );
}

function Market() {
  const c = useCampaign();
  const stock = [...SHOP_STOCK[1], ...(c.completed.includes('ch3') ? SHOP_STOCK[2] : []), ...(c.route !== 'common' ? SHOP_STOCK[3] : [])];
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="gold">{c.gold} gold</div>
      <div className="muted" style={{ fontSize: 12 }}>BUY (goes to the convoy)</div>
      {stock.map((id) => {
        const d = getItem(id);
        return (
          <div key={id} className="row" style={{ gap: 6 }}>
            <span className="grow" style={{ fontSize: 13 }} title={d.desc}>
              {d.name} <span className="muted" style={{ fontSize: 11 }}>{d.kind === 'weapon' ? `${d.wtype} ${d.rank} · Mt ${d.mt}` : d.kind}</span>
            </span>
            <span className="muted" style={{ fontSize: 12 }}>{d.price}</span>
            <button className="btn small" disabled={c.gold < d.price} onClick={() => buy(id)}>
              Buy
            </button>
          </div>
        );
      })}
      <div className="muted" style={{ fontSize: 12, marginTop: 10 }}>SELL FROM CONVOY</div>
      {c.convoy.length === 0 && <div className="muted">Empty</div>}
      {c.convoy.map((it, i) => {
        const p = sellPrice(it);
        return (
          <div key={i} className="row" style={{ gap: 6 }}>
            <span className="grow" style={{ fontSize: 13 }}>{itemLabel(it)}</span>
            <span className="muted" style={{ fontSize: 12 }}>{p || '—'}</span>
            <button className="btn small" disabled={!p} onClick={() => sell(i)}>
              Sell
            </button>
          </div>
        );
      })}
    </div>
  );
}

function Bonds() {
  const c = useCampaign();
  const live = new Set(activeRoster(c).map((u) => u.charId));
  const pairs = SUPPORTS.filter((s) => live.has(s.a) && live.has(s.b));
  return (
    <div className="col" style={{ gap: 8 }}>
      <div className="muted" style={{ fontSize: 13, lineHeight: 1.5 }}>Companions who fight side by side grow close. Each rank gives the pair +5 hit, +5 avoid and +2 crit per rank when within 3 tiles of each other.</div>
      {pairs.length === 0 && <div className="muted">No bonds yet.</div>}
      {pairs.map((s) => {
        const pk = pairKey(s.a, s.b);
        const st = c.supports[pk] ?? { points: 0, rank: 0 };
        const ready = supportReady(c, pk, s.ranks.length);
        const nextAt = SUPPORT_THRESHOLDS[Math.min(3, st.rank + 1)];
        return (
          <div key={pk} className="card row" style={{ gap: 8 }}>
            <Portrait id={s.a} className="mini-portrait" />
            <Portrait id={s.b} className="mini-portrait" />
            <div className="grow">
              <div>
                {CHARACTERS[s.a].name.split(' ')[0]} & {CHARACTERS[s.b].name.split(' ')[0]}
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                Rank {st.rank ? 'CBA'[st.rank - 1] : '—'} · {st.rank >= s.ranks.length ? 'complete' : `${st.points}/${nextAt}`}
              </div>
            </div>
            {ready > 0 && (
              <button className="btn small primary" onClick={() => viewSupport(s.a, s.b, ready)}>
                View {'CBA'[ready - 1]}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Journal() {
  const c = useCampaign();
  return (
    <div className="col" style={{ gap: 8 }}>
      <div className="muted" style={{ fontSize: 12 }}>TRUST</div>
      {(['crown', 'thorn', 'clans'] as const).map((f) => (
        <div key={f} className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}>
          <span>{f === 'crown' ? 'The Crown' : f === 'thorn' ? 'The Thorn (Elinor)' : 'The Frostmarch clans'}</span>
          <span className={c.trust[f] > 0 ? 'gold' : c.trust[f] < 0 ? '' : 'muted'} style={c.trust[f] < 0 ? { color: '#ff9a8a' } : undefined}>
            {c.trust[f] > 0 ? '+' : ''}
            {c.trust[f]}
          </span>
        </div>
      ))}
      <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>CHRONICLE</div>
      {c.journal.length === 0 && <div className="muted">Nothing written yet.</div>}
      {c.journal.map((j, i) => (
        <div key={i} style={{ fontFamily: 'var(--serif)', fontSize: 14, lineHeight: 1.45 }}>
          <span className="muted" style={{ fontSize: 12 }}>{CHAPTERS[j.chapter]?.label ?? ''} · </span>
          {j.text}
        </div>
      ))}
    </div>
  );
}
