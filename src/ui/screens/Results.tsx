import { getChapter } from '@/content';
import { CHARACTERS } from '@/game/data/characters';
import type { FinishSummary } from '@/game/progress';
import { playOutro, retryChapter, toTitle } from '@/store/flow';
import { playMusic } from '@/audio/music';
import { useEffect } from 'react';

export function ResultsScreen({ chapterId, summary }: { chapterId: string; summary: FinishSummary }) {
  const ch = getChapter(chapterId);
  useEffect(() => playMusic('camp'), []);
  return (
    <div className="screen title-screen">
      <div className="panel title-card" style={{ textAlign: 'left' }}>
        <div className="muted" style={{ fontSize: 12 }}>VICTORY</div>
        <h1 className="gold" style={{ fontSize: 30, marginBottom: 10 }}>
          {ch.label}: {ch.title}
        </h1>
        {summary.gold > 0 && <div>+{summary.gold} gold</div>}
        {summary.recruited.map((id) => (
          <div key={id} style={{ color: '#9cc0ff' }}>
            {CHARACTERS[id]?.name ?? id} joined the army.
          </div>
        ))}
        {summary.fallen.map((id) => (
          <div key={id} style={{ color: '#ff9a8a' }}>
            {CHARACTERS[id]?.name ?? id} has fallen.
          </div>
        ))}
        {summary.bonus.map((b) => (
          <div key={b.text} style={{ color: b.ok ? '#8ff08a' : '#a89e8c' }}>
            {b.ok ? '✦' : '✧'} {b.text} {b.ok ? '— achieved' : '— missed'}
          </div>
        ))}
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
          <button className="btn primary" onClick={() => playOutro(chapterId)}>
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}

export function DefeatScreen({ chapterId, reason }: { chapterId: string; reason: string }) {
  const ch = getChapter(chapterId);
  useEffect(() => playMusic('sorrow'), []);
  return (
    <div className="screen title-screen">
      <div className="panel title-card">
        <h1 style={{ color: '#ff8a7a', fontSize: 34 }}>Defeat</h1>
        <div className="tagline" style={{ marginTop: 8 }}>{reason}</div>
        <div className="muted" style={{ fontSize: 13 }}>
          {ch.label}: {ch.title}
        </div>
        <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
          <button className="btn" onClick={toTitle}>
            Title
          </button>
          <button className="btn primary" onClick={() => retryChapter(chapterId)}>
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}
