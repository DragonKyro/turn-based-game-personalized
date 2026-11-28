import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CAST } from '@/content/cast';
import { labelIndex, parseScript, type ChoiceOption, type Step } from '@/content/script';
import { backdropUrl } from '@/art/backdrops';
import { portraitUrl, type Expression } from '@/art/portrait';
import { evalCond } from '@/game/cond';
import { applyOps } from '@/game/progress';
import type { Campaign } from '@/game/types';
import { usePrefs } from '@/store/prefsStore';
import { playMusic } from '@/audio/music';
import { sfx } from '@/audio/sfx';

interface Slot {
  who: string;
  expr: Expression;
}

interface View {
  bg: string | null;
  L: Slot | null;
  R: Slot | null;
  speaking: 'L' | 'R' | null;
  name: string | null;
  text: string;
  choices: ChoiceOption[] | null;
  prompt?: string;
  title: { text: string; sub?: string } | null;
  shake: number;
  flash: number;
}

const SPEED = { slow: 26, normal: 15, fast: 6, instant: 0 };

export function ScenePlayer({ script, overlay, campaign, onDone, label }: { script: string; overlay?: boolean; campaign?: Campaign | null; onDone: (ops: string[]) => void; label?: string }) {
  const steps = useMemo(() => parseScript(script), [script]);
  const draft = useRef<Campaign | null>(campaign ? (JSON.parse(JSON.stringify(campaign)) as Campaign) : null);
  const ops = useRef<string[]>([]);
  const pc = useRef(0);
  const lastSide = useRef<'L' | 'R' | null>(null);
  const done = useRef(false);
  const [view, setView] = useState<View>({ bg: null, L: null, R: null, speaking: null, name: null, text: '', choices: null, title: null, shake: 0, flash: 0 });
  const [shown, setShown] = useState(0);
  const textSpeed = usePrefs((p) => p.textSpeed);

  const cond = useCallback((c?: string) => (draft.current ? evalCond(draft.current, c) : !c), []);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    onDone(ops.current);
  }, [onDone]);

  const viewRef = useRef(view);
  const commit = useCallback((v: View) => {
    viewRef.current = v;
    setView(v);
  }, []);

  /** Run non-blocking steps from pc until something needs the player. */
  const run = useCallback(() => {
    const v: View = { ...viewRef.current };
    for (let guard = 0; guard < 2000; guard++) {
      if (pc.current >= steps.length) {
        commit(v);
        finish();
        return;
      }
      const st: Step = steps[pc.current++];
      switch (st.t) {
        case 'bg':
          v.bg = st.id;
          break;
        case 'music':
          playMusic(st.id === 'none' ? null : st.id);
          break;
        case 'fx':
          if (st.id === 'shake') v.shake = Date.now();
          else if (st.id === 'flash') v.flash = Date.now();
          break;
        case 'clear':
          v.L = null;
          v.R = null;
          v.speaking = null;
          lastSide.current = null;
          break;
        case 'side': {
          const other = st.side === 'L' ? 'R' : 'L';
          if (v[other]?.who === st.who) v[other] = null;
          v[st.side] = { who: st.who, expr: 'neutral' };
          break;
        }
        case 'label':
          break;
        case 'goto':
          if (!st.if || cond(st.if)) pc.current = labelIndex(steps, st.label);
          break;
        case 'do':
          ops.current.push(st.ops);
          if (draft.current) applyOps(draft.current, st.ops);
          break;
        case 'title':
          commit({ ...v, title: { text: st.text, sub: st.sub }, choices: null });
          return;
        case 'choice':
          commit({ ...v, choices: st.options.filter((o) => cond(o.if)), prompt: st.prompt });
          return;
        case 'line': {
          const who = st.who;
          v.choices = null;
          v.title = null;
          if (!who || !CAST[who]?.portrait) {
            v.speaking = null;
            v.name = who ? st.name ?? CAST[who]?.name ?? who : null;
          } else {
            const expr = (st.expr ?? 'neutral') as Expression;
            let side: 'L' | 'R';
            if (v.L?.who === who) side = 'L';
            else if (v.R?.who === who) side = 'R';
            else side = lastSide.current === 'L' ? 'R' : 'L';
            v[side] = { who, expr };
            v.speaking = side;
            lastSide.current = side;
            v.name = st.name ?? CAST[who].name;
          }
          v.text = st.text;
          commit(v);
          setShown(0);
          return;
        }
      }
    }
  }, [steps, cond, finish, commit]);

  const started = useRef(false);
  useEffect(() => {
    // Guard against StrictMode's double effect: the script cursor lives in a ref.
    if (started.current) return;
    started.current = true;
    run();
  }, [run]);

  // Typewriter.
  useEffect(() => {
    const ms = SPEED[textSpeed];
    if (!view.text) return;
    if (ms === 0) {
      setShown(view.text.length);
      return;
    }
    if (shown >= view.text.length) return;
    const t = setTimeout(() => setShown((n) => Math.min(view.text.length, n + 2)), ms * 2);
    return () => clearTimeout(t);
  }, [view.text, shown, textSpeed]);

  const advance = useCallback(() => {
    if (done.current) return;
    if (view.choices) return;
    if (view.title) {
      commit({ ...viewRef.current, title: null });
      run();
      return;
    }
    if (shown < view.text.length) {
      setShown(view.text.length);
      return;
    }
    sfx('text');
    run();
  }, [view.choices, view.title, view.text, shown, run, commit]);

  const choose = (o: ChoiceOption) => {
    sfx('select');
    if (o.ops) {
      ops.current.push(o.ops);
      if (draft.current) applyOps(draft.current, o.ops);
    }
    if (o.goto) pc.current = labelIndex(steps, o.goto);
    commit({ ...viewRef.current, choices: null });
    run();
  };

  /** Skip to the next choice (or the end), applying effects on the way. */
  const skip = () => {
    for (let guard = 0; guard < 5000 && pc.current < steps.length; guard++) {
      const st = steps[pc.current];
      if (st.t === 'choice') break;
      pc.current++;
      if (st.t === 'goto' && (!st.if || cond(st.if))) pc.current = labelIndex(steps, st.label);
      else if (st.t === 'do') {
        ops.current.push(st.ops);
        if (draft.current) applyOps(draft.current, st.ops);
      } else if (st.t === 'bg') viewRef.current = { ...viewRef.current, bg: st.id };
      else if (st.t === 'music') playMusic(st.id);
    }
    commit({ ...viewRef.current, title: null, text: '' });
    run();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'z') {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advance]);

  const slot = (side: 'L' | 'R') => {
    const s = view[side];
    if (!s) return null;
    const c = CAST[s.who];
    if (!c?.portrait) return null;
    return (
      <div key={side + s.who} className={`portrait ${side} ${view.speaking && view.speaking !== side ? 'dim' : ''}`}>
        <img src={portraitUrl(s.who, c.portrait, s.expr)} alt="" draggable={false} />
      </div>
    );
  };

  const narration = !view.name;
  return (
    <div className={`screen scene ${overlay && !view.bg ? 'overlay' : ''} ${view.shake ? 'shake' : ''}`} key={view.shake} onClick={advance} style={{ zIndex: overlay ? 20 : undefined }}>
      {view.bg && <img className="scene-bg" src={backdropUrl(view.bg)} alt="" draggable={false} />}
      {slot('L')}
      {slot('R')}
      {view.flash ? <div className="flash" key={view.flash} /> : null}
      {view.text && !view.title && (
        <div className={`panel textbox ${narration ? 'narration' : ''}`}>
          {view.name && <div className="panel name">{view.name}</div>}
          {view.text.slice(0, shown)}
          {shown >= view.text.length && !view.choices && <span className="more">▼</span>}
        </div>
      )}
      {view.choices && (
        <div className="choices" onClick={(e) => e.stopPropagation()}>
          {view.prompt && <div className="panel" style={{ padding: '10px 16px', fontFamily: 'var(--serif)', fontSize: 18, textAlign: 'center' }}>{view.prompt}</div>}
          {view.choices.map((o, i) => (
            <button key={i} className="btn" onClick={() => choose(o)}>
              {o.label}
            </button>
          ))}
        </div>
      )}
      {view.title && (
        <div className="title-banner">
          <h1>{view.title.text}</h1>
          {view.title.sub && <h2>{view.title.sub}</h2>}
        </div>
      )}
      <div className="scene-skip" style={overlay ? { top: 52 } : undefined} onClick={(e) => e.stopPropagation()}>
        {label && <span className="tag" style={{ alignSelf: 'center' }}>{label}</span>}
        <button className="btn small" onClick={skip} title="Skip to the next choice">
          Skip ▸▸
        </button>
      </div>
    </div>
  );
}
