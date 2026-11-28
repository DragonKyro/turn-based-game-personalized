import { useEffect, useRef } from 'react';
import { ENDINGS } from '@/content';
import { applyOps } from '@/game/progress';
import { sceneDone, toTitle, useFlow } from '@/store/flow';
import { activeCampaign, updateCampaign, useSave } from '@/store/saveStore';
import { useBattle } from '@/store/battleStore';
import { BattleScreen } from './screens/Battle';
import { CampScreen } from './screens/Camp';
import { PrepScreen } from './screens/Prep';
import { DefeatScreen, ResultsScreen } from './screens/Results';
import { ScenePlayer } from './screens/ScenePlayer';
import { TitleScreen } from './screens/Title';
import { SaveChoiceHost } from './shared/Cloud';

/** Counts play time on the active slot (saved every minute and on screen changes). */
function usePlayClock() {
  const screen = useFlow((f) => f.screen);
  const since = useRef(Date.now());
  useEffect(() => {
    const flush = () => {
      const now = Date.now();
      const dt = Math.min(now - since.current, 5 * 60000);
      since.current = now;
      if (useSave.getState().active !== null && dt > 1000) updateCampaign((c) => (c.playMs += dt));
    };
    const t = setInterval(flush, 60000);
    return () => {
      clearInterval(t);
      flush();
    };
  }, [screen.kind]);
}

export function App() {
  const screen = useFlow((f) => f.screen);
  const hasBattle = useBattle((b) => !!b.state);
  usePlayClock();
  let body: React.ReactNode = null;
  switch (screen.kind) {
    case 'title':
      body = <TitleScreen />;
      break;
    case 'scene':
      body = (
        <ScenePlayer
          key={screen.script}
          script={screen.script}
          label={screen.label}
          campaign={activeCampaign()}
          onDone={(ops) => {
            if (ops.length) updateCampaign((c) => ops.forEach((o) => applyOps(c, o, screen.chapterId)));
            sceneDone(screen.next);
          }}
        />
      );
      break;
    case 'prep':
      body = <PrepScreen chapterId={screen.chapterId} />;
      break;
    case 'battle':
      body = hasBattle ? <BattleScreen /> : null;
      break;
    case 'results':
      body = <ResultsScreen chapterId={screen.chapterId} summary={screen.summary} />;
      break;
    case 'defeat':
      body = <DefeatScreen chapterId={screen.chapterId} reason={screen.reason} />;
      break;
    case 'camp':
      body = <CampScreen />;
      break;
    case 'ending': {
      const e = ENDINGS.find((x) => x.id === screen.endingId)!;
      body = <ScenePlayer key={e.id} script={`@title ${e.title}\n${e.script}`} campaign={activeCampaign()} onDone={() => toTitle()} />;
      break;
    }
  }
  return (
    <>
      {body}
      <SaveChoiceHost />
    </>
  );
}
