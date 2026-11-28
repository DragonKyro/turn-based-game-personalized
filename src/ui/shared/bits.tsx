import { useMemo, type ReactNode } from 'react';
import { CAST } from '@/content/cast';
import { portraitUrl, type Expression } from '@/art/portrait';
import { spriteFor } from '@/art/sprites';
import { getClass } from '@/game/data/classes';
import { getItem } from '@/game/data/items';
import { ARTS, SKILLS } from '@/game/data/skills';
import { growthsOf } from '@/game/leveling';
import { canWield, effStats, equippedIndex, movOf, unitArts, allSkills } from '@/game/stats';
import { STAT_KEYS, STAT_LABEL, type BUnit, type ItemStack, type Team, type UnitData } from '@/game/types';

export function Portrait({ id, expr = 'neutral', className, style }: { id: string; expr?: Expression; className?: string; style?: React.CSSProperties }) {
  const c = CAST[id];
  if (!c?.portrait) return <div className={className} style={{ ...style, background: '#1a1520' }} />;
  return <img className={className} style={{ ...style, background: c.portrait.bg ?? '#1a1520' }} src={portraitUrl(id, c.portrait, expr)} alt={c.name} draggable={false} />;
}

const iconCache = new Map<string, string>();
export function SpriteIcon({ classId, team = 'player', charId, size = 32 }: { classId: string; team?: Team; charId?: string; size?: number }) {
  const url = useMemo(() => {
    const k = `${classId}|${team}|${charId ?? ''}`;
    let u = iconCache.get(k);
    if (!u) {
      u = spriteFor({ classId, team, charId }).frames[0].toDataURL();
      iconCache.set(k, u);
    }
    return u;
  }, [classId, team, charId]);
  const sp = spriteFor({ classId, team, charId });
  return <img className="sprite-icon" src={url} width={(size * sp.w) / 16} height={(size * sp.h) / 16} alt="" draggable={false} />;
}

export function Bar({ value, max, color }: { value: number; max: number; color?: string }) {
  const k = Math.max(0, Math.min(1, value / max));
  return (
    <div className="bar">
      <div style={{ width: `${k * 100}%`, background: color ?? (k > 0.5 ? '#6fe06a' : k > 0.25 ? '#f0c040' : '#f05040') }} />
    </div>
  );
}

export function Modal({ children, onClose, wide }: { children: ReactNode; onClose?: () => void; wide?: boolean }) {
  return (
    <div className="modal-back" onPointerDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="panel modal scroll" style={wide ? { width: 'min(820px, 94vw)' } : undefined} onPointerDown={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export function itemLabel(s: ItemStack): string {
  const it = getItem(s.id);
  return s.uses !== undefined ? `${it.name} (${s.uses})` : it.name;
}

export function weaponLine(id: string): string {
  const it = getItem(id);
  if (it.kind === 'weapon') return `${it.wtype} ${it.rank} · Mt ${it.mt} · Hit ${it.hit} · Crit ${it.crit} · Wt ${it.wt} · Rng ${it.range![0]}${it.range![1] !== it.range![0] ? `–${it.range![1]}` : ''}`;
  if (it.kind === 'staff') return `staff ${it.rank} · range ${it.staffRange}`;
  return it.kind;
}

/** Full stat sheet: stats with growth hints, weapons, skills, arts. */
export function UnitSheet({ u, battle }: { u: UnitData | BUnit; battle?: boolean }) {
  const c = getClass(u.classId);
  const st = effStats(u);
  const g = u.charId ? growthsOf(u) : null;
  const eq = equippedIndex(u);
  const hp = 'hp' in u ? (u as BUnit).hp : u.stats.hp;
  return (
    <div className="col" style={{ gap: 12, minWidth: battle ? 'min(560px, 86vw)' : undefined }}>
      <div className="row" style={{ gap: 14, alignItems: 'flex-start' }}>
        {u.charId || (battle && (u as BUnit).cast) ? <Portrait id={u.charId ?? (u as BUnit).cast!} className="mini-portrait" style={{ width: 96, height: 112 }} /> : <SpriteIcon classId={u.classId} team={(u as BUnit).team ?? 'player'} size={64} />}
        <div className="col grow" style={{ gap: 4 }}>
          <h2>{u.name}</h2>
          <div className="gold">
            {c.name} · Lv {u.level} <span className="muted">· EXP {u.exp}</span>
          </div>
          <div className="muted" style={{ fontSize: 13 }}>{c.desc}</div>
          <div className="row" style={{ marginTop: 4 }}>
            <span style={{ width: 60 }}>HP {hp}/{u.stats.hp}</span>
            <div className="grow">
              <Bar value={hp} max={u.stats.hp} />
            </div>
          </div>
          <div className="muted" style={{ fontSize: 13 }}>
            Move {movOf(u)} · Build {c.con} · {c.moveType} {c.tags.length ? `· ${c.tags.join(', ')}` : ''}
          </div>
        </div>
      </div>
      <div className="row" style={{ alignItems: 'flex-start', gap: 22, flexWrap: 'wrap' }}>
        <div className="stat-grid" style={{ minWidth: 200 }}>
          {STAT_KEYS.filter((k) => k !== 'hp').map((k) => (
            <StatLine key={k} label={STAT_LABEL[k]} value={st[k]} cap={c.caps[k]} growth={g?.[k]} />
          ))}
        </div>
        <div className="col grow" style={{ gap: 4, minWidth: 220 }}>
          <div className="muted" style={{ fontSize: 12 }}>ITEMS</div>
          {u.items.length === 0 && <div className="muted">—</div>}
          {u.items.map((it, i) => {
            const d = getItem(it.id);
            const usable = (d.kind === 'weapon' || d.kind === 'staff') && !canWield(u, d);
            return (
              <div key={i} title={`${weaponLine(it.id)}\n${d.desc}`} style={{ opacity: usable ? 0.5 : 1 }}>
                {i === eq ? '⚔ ' : '· '}
                {itemLabel(it)}
                <span className="muted" style={{ fontSize: 12 }}> {d.kind === 'weapon' ? `Mt ${d.mt} Hit ${d.hit}` : ''}</span>
              </div>
            );
          })}
          {u.accessory && <div className="gold">◆ {getItem(u.accessory).name} <span className="muted" style={{ fontSize: 12 }}>{getItem(u.accessory).desc}</span></div>}
          <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>WEAPON RANKS</div>
          <div style={{ fontSize: 13 }}>{Object.entries(c.weapons).map(([w, r]) => `${w} ${r}`).join(' · ') || '—'}</div>
        </div>
      </div>
      <div className="col" style={{ gap: 4 }}>
        <div className="muted" style={{ fontSize: 12 }}>SKILLS & ARTS</div>
        {allSkills(u).filter((s) => !s.startsWith('art:')).map((s) => (
          <div key={s} style={{ fontSize: 13 }}>
            <span className="gold">{SKILLS[s]?.name ?? s}</span> <span className="muted">— {SKILLS[s]?.desc}</span>
          </div>
        ))}
        {unitArts(u).map((a) => (
          <div key={a} style={{ fontSize: 13 }}>
            <span style={{ color: '#9cc0ff' }}>{ARTS[a]?.name}</span> <span className="muted">— {ARTS[a]?.desc} (every {ARTS[a]?.cooldown} turns)</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatLine({ label, value, cap, growth }: { label: string; value: number; cap: number; growth?: number }) {
  return (
    <>
      <span className="muted">{label}</span>
      <div className="bar" style={{ width: 110 }}>
        <div style={{ width: `${Math.min(100, (value / cap) * 100)}%` }} />
      </div>
      <span>
        {value}
        {growth !== undefined && <span className="muted" style={{ fontSize: 11, marginLeft: 6 }} title="growth rate">{growthStars(growth)}</span>}
      </span>
    </>
  );
}

function growthStars(g: number): string {
  return g >= 70 ? '★★★' : g >= 45 ? '★★' : g >= 25 ? '★' : '·';
}
