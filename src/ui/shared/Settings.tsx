import { setPrefs, usePrefs, type Prefs } from '@/store/prefsStore';
import { setMusicVolume } from '@/audio/music';
import { Modal } from './bits';

function Choice<K extends keyof Prefs>({ k, label, options }: { k: K; label: string; options: [Prefs[K], string][] }) {
  const v = usePrefs((p) => p[k]);
  return (
    <div className="row" style={{ justifyContent: 'space-between', gap: 14 }}>
      <span>{label}</span>
      <div className="row" style={{ gap: 4 }}>
        {options.map(([val, text]) => (
          <button key={String(val)} className={`btn small ${v === val ? 'active' : ''}`} onClick={() => setPrefs({ [k]: val } as Partial<Prefs>)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

function Slider({ k, label }: { k: 'music' | 'sfx'; label: string }) {
  const v = usePrefs((p) => p[k]);
  return (
    <div className="row" style={{ justifyContent: 'space-between', gap: 14 }}>
      <span>{label}</span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={v}
        onChange={(e) => {
          const n = Number(e.target.value);
          setPrefs({ [k]: n });
          if (k === 'music') setMusicVolume(n);
        }}
      />
    </div>
  );
}

export function Settings({ onClose }: { onClose: () => void }) {
  return (
    <Modal onClose={onClose}>
      <h2 style={{ marginBottom: 12 }}>Settings</h2>
      <div className="col" style={{ gap: 10, minWidth: 'min(460px, 84vw)' }}>
        <Choice k="battleAnims" label="Battle animations" options={[['full', 'Full'], ['map', 'Map'], ['off', 'Off']]} />
        <Choice k="speed" label="Game speed" options={[['normal', 'Normal'], ['fast', 'Fast']]} />
        <Choice k="textSpeed" label="Text speed" options={[['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast'], ['instant', 'Instant']]} />
        <Choice k="autoEnd" label="Auto-end turn" options={[[true, 'On'], [false, 'Off']]} />
        <Choice k="showGrid" label="Grid lines" options={[[true, 'On'], [false, 'Off']]} />
        <Choice k="hpBars" label="HP bars on map" options={[[true, 'On'], [false, 'Off']]} />
        <Choice k="idleAnim" label="Idle map animation" options={[[true, 'On'], [false, 'Off']]} />
        <Slider k="music" label="Music" />
        <Slider k="sfx" label="Sound effects" />
        <div className="muted" style={{ fontSize: 12 }}>For the lightest load on a slow machine: battle animations Map or Off, idle map animation Off.</div>
      </div>
      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 14 }}>
        <button className="btn primary" onClick={onClose}>
          Done
        </button>
      </div>
    </Modal>
  );
}
