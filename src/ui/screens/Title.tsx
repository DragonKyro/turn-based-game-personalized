import { useEffect, useMemo, useState } from 'react';
import { getChapter, CHAPTERS } from '@/content';
import type { Campaign } from '@/game/types';
import { continueGame, newGame } from '@/store/flow';
import { useSave, writeSlot } from '@/store/saveStore';
import { clearSuspended } from '@/store/battleStore';
import { playMusic } from '@/audio/music';
import { CloudChip } from '../shared/Cloud';
import { Modal } from '../shared/bits';
import { Settings } from '../shared/Settings';

function slotLine(c: Campaign): string {
  const ch = c.chapter === 'ending' ? null : CHAPTERS[c.chapter];
  const where = c.ending ? 'Story complete' : ch ? `Next: ${ch.label} — ${ch.title}` : 'Act end';
  const mins = Math.round(c.playMs / 60000);
  return `${where} · ${c.difficulty === 'hard' ? 'Hard' : 'Normal'}/${c.mode === 'classic' ? 'Classic' : 'Casual'} · ${mins} min`;
}

export function TitleScreen() {
  const doc = useSave((s) => s.doc);
  const [pick, setPick] = useState<number | null>(null);
  const [settings, setSettings] = useState(false);
  const embers = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ left: `${(i * 37) % 100}%`, dur: 9 + ((i * 7) % 8), delay: -((i * 13) % 17) })), []);
  useEffect(() => {
    playMusic('title');
  }, []);

  return (
    <div className="screen title-screen">
      {embers.map((e, i) => (
        <div key={i} className="ember" style={{ left: e.left, animationDuration: `${e.dur}s`, animationDelay: `${e.delay}s` }} />
      ))}
      <div className="panel title-card">
        <ThornCrown />
        <div className="logo">Oath of Thorns</div>
        <div className="tagline">Every oath is a thorn. Swear enough of them, and you can hold anything.</div>
        {doc.slots.map((c, i) => (
          <div key={i} className="slot">
            <div className="grow">
              <h3>{c ? `Chronicle ${i + 1}` : `Empty chronicle ${i + 1}`}</h3>
              <div className="muted" style={{ fontSize: 13 }}>{c ? slotLine(c) : 'Begin a new story.'}</div>
            </div>
            {c && (
              <button className="btn primary" onClick={() => continueGame(i)}>
                Continue
              </button>
            )}
            <button className="btn" onClick={() => setPick(i)}>
              {c ? 'New' : 'New game'}
            </button>
          </div>
        ))}
        <div className="row" style={{ justifyContent: 'space-between', marginTop: 12 }}>
          <CloudChip />
          <button className="btn small" onClick={() => setSettings(true)}>
            Settings
          </button>
        </div>
        {doc.endings.length > 0 && <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>Endings seen: {doc.endings.length}</div>}
      </div>
      {pick !== null && <NewGame slot={pick} existing={doc.slots[pick]} onClose={() => setPick(null)} />}
      {settings && <Settings onClose={() => setSettings(false)} />}
    </div>
  );
}

function NewGame({ slot, existing, onClose }: { slot: number; existing: Campaign | null; onClose: () => void }) {
  const [difficulty, setDifficulty] = useState<Campaign['difficulty']>('normal');
  const [mode, setMode] = useState<Campaign['mode']>('casual');
  return (
    <Modal onClose={onClose}>
      <h2 style={{ marginBottom: 6 }}>New Chronicle</h2>
      {existing && <div style={{ color: '#ff9a8a', fontSize: 13, marginBottom: 8 }}>This will overwrite Chronicle {slot + 1} ({getChapter('prologue') && slotLine(existing)}).</div>}
      <div className="col" style={{ gap: 12, minWidth: 'min(480px, 84vw)' }}>
        <div>
          <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>DIFFICULTY</div>
          <div className="row">
            <button className={`btn ${difficulty === 'normal' ? 'active' : ''}`} onClick={() => setDifficulty('normal')}>
              Normal
            </button>
            <button className={`btn ${difficulty === 'hard' ? 'active' : ''}`} onClick={() => setDifficulty('hard')}>
              Hard
            </button>
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>{difficulty === 'hard' ? 'Enemies are three levels stronger, and some extra foes appear.' : 'The intended challenge.'}</div>
        </div>
        <div>
          <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>MODE</div>
          <div className="row">
            <button className={`btn ${mode === 'casual' ? 'active' : ''}`} onClick={() => setMode('casual')}>
              Casual
            </button>
            <button className={`btn ${mode === 'classic' ? 'active' : ''}`} onClick={() => setMode('classic')}>
              Classic
            </button>
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
            {mode === 'casual' ? 'Fallen companions retreat and return after the battle.' : 'Fallen companions are gone for good, and the story remembers them.'}
          </div>
        </div>
      </div>
      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
        <button className="btn" onClick={onClose}>
          Cancel
        </button>
        <button
          className="btn primary"
          onClick={() => {
            if (existing) {
              writeSlot(slot, null);
              clearSuspended(slot);
            }
            newGame(slot, difficulty, mode);
          }}
        >
          Begin
        </button>
      </div>
    </Modal>
  );
}

function ThornCrown() {
  return (
    <svg viewBox="0 0 200 90" width="200" height="90" style={{ display: 'block', margin: '0 auto' }}>
      <defs>
        <linearGradient id="tc" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3236" />
          <stop offset="1" stopColor="#141014" />
        </linearGradient>
      </defs>
      <path d="M30 74 L40 30 L62 56 L80 14 L100 50 L120 14 L138 56 L160 30 L170 74 Q100 60 30 74 Z" fill="url(#tc)" stroke="#c9a45a" strokeWidth="2" />
      <path d="M32 74 Q100 58 168 74 Q100 86 32 74 Z" fill="#241c20" stroke="#c9a45a" strokeWidth="2" />
      {[44, 66, 88, 112, 134, 156].map((x, i) => (
        <path key={x} d={`M${x} ${72 - (i % 2) * 3} l-6 -7 M${x} ${72 - (i % 2) * 3} l6 -7`} stroke="#c9a45a" strokeWidth="1.6" />
      ))}
      <circle cx="100" cy="66" r="5" fill="#c43c4e" stroke="#f2d27a" strokeWidth="1.5" />
      <path d="M40 30 l-3 -8 M80 14 l0 -9 M120 14 l0 -9 M160 30 l3 -8" stroke="#c9a45a" strokeWidth="2" />
    </svg>
  );
}
