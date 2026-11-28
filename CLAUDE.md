# CLAUDE.md

Context for Claude working in this repo. Keep this file current as systems land.

## What this is

**Oath of Thorns**: a story-driven tactics RPG (Fire Emblem / Langrisser / Disgaea school) for GitHub Pages (`https://dragonkyro.github.io/turn-based-game-personalized/`), with cloud saves in Firestore. Medieval fantasy. The story bible is `STORY.md` — content is written from it; if they disagree, fix one.

**Status:** Act I is playable end to end (Prologue, Chapters 1–6, tales for Corwin / Mira / Sera) plus the first chapter of each route (`07c-tourney.ts` Crown, `07t-thornwood.ts` Thorn; Chapter 6's `next` branches on `route:`). After Chapter 7 the campaign shows a route-specific "to be continued" ending (`src/content/endings.ts`), and Continue then returns to camp. The rest of Act II and Act III exist only as outlines in STORY.md §4–§8. 14 support pairs are written (`supports.ts`; canon they introduced is listed in STORY.md §10).

## Tech stack

- TypeScript, Vite 6, React 19, Zustand, Vitest. Path alias `@/` → `src/`.
- Firebase (Auth with Google + Firestore Lite), lazy-loaded on sign-in only (main bundle has only the config strings).
- Battle map: one `<canvas>`; **no image or audio assets** — sprites, tiles, portraits, backdrops and music are generated in code.

## Commands

- `npm run dev` · `npm run build` (tsc + vite build) · `npm run preview`
- `npm run test:run`: unit tests (`src/game/combat.test.ts`), branching scenarios (`src/game/scenarios.test.ts`: Brann's fate, Kaelen's truce, raiders, recruits, civilians), the content validator (`src/content/validate.test.ts`) and `src/game/sim.test.ts`, which auto-plays **every chapter** with the AI on both sides (catches crashes, impossible maps, broken events; prints each outcome).
- `npm run validate` (`-- --maps` prints maps with units: `@` deploy, `J` joins, `E` enemy, `B` boss, `A` ally, `O` other).
- `npm run fix-lock`: **run after any `npm install` that changes package-lock.json.** This machine installs through a corporate Artifactory mirror; GitHub Actions can't reach it. The lockfile must contain no `drwholdings` URLs.
- `npm run deploy:rules` deploys `firestore.rules`. **Confirm with the user first (shared project).**
- Browser checks: run the dev server (e.g. `npx vite --port 5317`), then `node scripts/drive.mjs playtests/x shot:a "text:New game" tile:6,1 …` (steps in the file header; `QUERY="?dev=ch3"` env picks the URL). It uses its own headless Edge/Chrome on a random debug port and fails on console errors. Screenshots land in `playtests/` (gitignored). `perf:5000` prints main-thread busy time while idle (measured Nov 2026: ~0.6% on a battle map, ~0.4% on the title).
- React StrictMode double-mounts in dev: anything async in the battle controller is tied to an attach `epoch` and bails if it changed; notices are peeked and only removed once shown. Keep that pattern for new async UI flows.
- Dev URL shortcuts (DEV only, `devStart` in `src/store/flow.ts`): `?dev=<chapterId>` (battle with a test army), `&at=intro|prep`, `?dev=camp`, `&roster=id,id`. In battle, `window.__oath` exposes `tile(x,y)`, `controller`, `state()`.

## Architecture

Import directions: `ui → store → game / content / art / audio`. `game/` never imports `content/` (chapters are passed in). `net` is used by `main.tsx` and the UI only.

- **`src/game/`: pure rules** (no DOM). Everything JSON-serializable; battles mutate a `BattleState` in place.
  - `types.ts`: all shapes — stats, classes, items, `UnitData` (roster) / `BUnit` (on the map), `ChapterDef`, `BattleState`, `Campaign` (a save slot), `Notice` (what the UI should show next).
  - `data/`: `terrain.ts` (def/avo/heal/harm, cost per move type, ASCII legend), `classes.ts` (tier 1/2, bases, caps, class growth mods, weapon ranks, skills, art, promotions, sprite hints; `route` locks Rowan's promotions), `items.ts` (weapons/staves/consumables/seals/accessories + `SHOP_STOCK`), `skills.ts` (passives + `ARTS`), `characters.ts` (the 15 recruitables: join stats, growths, items, personal skills, auras).
  - `stats.ts`: effective stats, equipping (first wieldable weapon = equipped), attack speed, **auras** (`auraFor`: Command +10 hit/avo, Thornward, Guardian, Shieldwall, supports, Steadfast, Duelist…), generic enemy stats.
  - `pathing.ts`: Dijkstra reach (bucket queue), stop tiles, ranges, threat tiles, distance fields for the AI.
  - `combat.ts`: `forecast` (pure) and `resolveCombat` (rolls). Formulas in the header. Effective = ×2 Mt; crit ×3; doubling at AS +4; two-roll hit.
  - `battle.ts`: the state machine — `createBattle` (resolves campaign conditions once: spawns/events with `if` are filtered at creation), actions (`moveUnit`, `attack`, `useStaff`, `useSupportArt`, `useItem`, `talk`, `visit`, `openChest`, `steal`, `sing`, `seize`, `escape`, `waitUnit`), `nextPhase`/`startPhase` (heal/blight ticks, buffs, cooldowns, AI waking, turn events; a team with no units still gets its phase when a turn event is due, so reinforcements arrive), events (`fireEvent`, battle ops `recruit/ally/enemy/retreat/slay/wake/bflag/win`; any other op is queued in `campaignOps` for victory), `checkOutcome`, `checkBonus` (battle conditions: `bflag:x`, `fell:x`, `alive:tag`, `count:tag>=n`, `villages>=n`, `razed<=n`, `chests>=n`, `turn<=n`, `nolosses`).
  - `ai.ts`: `planUnit` (modes charge/guard/hold/boss/raider/healer/flee/idle, aggro radius, wake turn, focus target; scores attacks by expected damage, kills, counter damage, terrain) and `actingOrder`.
  - `leveling.ts`: EXP, level-ups (no empty levels), promotion, `unitFromCharacter`.
  - `progress.ts`: `newCampaign`, `applyOp` (scene/campaign effects: `set/unset/trust/join/leave/return/kill/gold/item/give/route/support/promote/journal`), `finishBattle` (roster write-back, recruits, fallen, campaign ops, supports, bonus objectives → flags; battle flags copied as `<chapter>.<flag>`), `advance` (next chapter + tale unlocks), `taleAvailable`, support thresholds.
  - `cond.ts`: condition language (`flag`, `!x`, `&`, `|`, `alive:` `dead:` `gone:` `met:` `trust:x>=n` `route:` `done:` `support:a-b>=n` `diff:` `mode:`).
- **`src/content/`: the story as data.**
  - `chapters/NN-*.ts` and `tales/*.ts` (`ChapterDef`: intro/outro scripts, ASCII map, deploy tiles, joins, units, events, chests, bonus objectives, next/unlocks), registered in `index.ts` (`CHAPTER_LIST`).
  - `script.ts`: the scene-script language (syntax in its header: `@bg`, `> narration`, `speaker (expr) [Name]: line`, `? prompt` + `* option :: ops -> label`, `= label`, `-> label`, `if cond -> label`, `do: ops`).
  - `cast.ts`: every speaker → name + portrait spec. `supports.ts`: pairs × C/B/A scripts. `endings.ts`: first matching ending wins. `validate.ts`: the linter.
- **`src/art/`**: `palette.ts` (team + biome colours), `sprites.ts` (ASCII pixel templates: bodies, heads, weapons; recoloured per team/character; 2 idle frames + greyed + white-flash canvases, cached), `tiles.ts` (procedural 16×16 terrain painted once into a map buffer; roads link to neighbours; villages repaint when visited/razed), `portrait.ts` (parametric SVG busts, 8 expressions), `backdrops.ts` (static layered SVG scenes).
- **`src/audio/`**: `sfx.ts` (WebAudio blips; context created on first gesture), `music.ts` (procedural chord/arp/lead loops per track id).
- **`src/store/`**: `storage.ts` (prefix `oathOfThorns.`), `saveStore.ts` (3 slots + endings seen; `SAVE_VERSION`, `normalize()`), `prefsStore.ts` (device settings), `battleStore.ts` (battle in progress, suspended to localStorage after every action, device-only), `flow.ts` (screen state machine: title → scene → prep → battle → results → outro → camp; `pendingOutro` makes outros survive reloads; dev shortcuts).
- **`src/net/`**: `firebaseConfig.ts`, `cloud.ts` (lazy Firebase, Google popup sign-in, whole-save reconcile with a "which save?" prompt, debounced pushes).
- **`src/ui/`**: `App.tsx` (screen switch, play clock), `screens/` (Title, ScenePlayer, Prep, Battle, Results/Defeat, Camp), `battle/` (`renderer.ts` canvas, `controller.ts` input → actions → animations → AI phases, `uiStore.ts`, `Hud.tsx` menus/forecast/panels, `CombatScene.tsx` close-up fights), `camp/` (world map, inventory/promotion, market ops), `shared/` (portraits, sprite icons, stat sheet, modal, settings, cloud chip).

## How a player action flows

UI click → `controller` → `game/battle.ts` mutates state and pushes `Notice`s → controller animates (map lunges or `CombatScene`), shows EXP / level-ups, then `processNotices()` plays event scenes, quotes, toasts and spawns in order → `touchBattle()` (re-render + suspend save) → `checkEnd()` hands victory/defeat to `flow.ts`. Enemy/ally/other phases loop `actingOrder` → `planUnit` → same actions.

## Performance rules (the user's browser must not lag)

- The canvas redraws only on change or while an animation runs; idle animation is a 520 ms timer (off in settings → fully static). Terrain is pre-rendered once.
- No CSS filters / backdrop blur; HUD panels are plain DOM; the combat scene's static backdrop is painted once per fight.
- Don't add per-frame React renders. Ember particles on the title are transform-only CSS.

## Data and Firebase (shared project)

Project `github-games-e7c7d` is shared with Bridge Master, BlackJack, Poker, dating-sim and others. This app's Firebase web app is **"Oath of Thorns"** (`appId 1:879254296864:web:ad66d1221d70c4768f1f45`).

- Data is **prefixed**: Firestore collection `oathOfThorns`, localStorage keys `oathOfThorns.*`.
- `firestore.rules` is the **whole project's** rule set, copied from `dating-sim/firestore.rules` plus the `oathOfThorns` block. **Not yet deployed** — until it is (and the other repos' copies get the same block), cloud saves will be rejected by Firestore. Change all copies, deploy from any one, **after asking the user**.
- Document `oathOfThorns/{uid}` = `{ save, version, updated }` (the rules enforce exactly those keys); `save` = `{ version, updatedAt, slots: [Campaign|null ×3], endings }`.
- Google sign-in is enabled with `dragonkyro.github.io` under Authorized domains.

## Adding content

1. New chapter: copy a chapter file, register it in `content/index.ts`, point the previous chapter's `next` at it. Maps are ASCII rows (legend in `game/data/terrain.ts`).
2. Run `npm run validate` (0 errors) and `npm run test:run` (the AI must be able to finish it).
3. Look at it: `?dev=<id>` + `scripts/drive.mjs` screenshots.
4. Changing a shape: update `game/types.ts`, the engine, `content/validate.ts` and (for saves) `SAVE_VERSION` + `normalize()` together. Never silently break a save.

## Conventions

- Game logic stays pure and JSON-serializable.
- Art is code: extend the generators instead of adding image files.
- Pronouns: Rowan he/him; see STORY.md §2 for everyone else (Fenn is they/them).
- Don't commit or push unless asked. Pushing `main` deploys (`.github/workflows/deploy.yml`: tests, build, Pages).
