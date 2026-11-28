# Oath of Thorns

A story-driven, turn-based tactics RPG in the spirit of **Fire Emblem**, **Langrisser** and **Disgaea**, set in a medieval-fantasy kingdom held together by a three-hundred-year-old oath — one that is slowly killing the land. Runs in the browser (GitHub Pages) and syncs saves through Firebase.

> *Every oath is a thorn. Swear enough of them, and you can hold anything.*

## What's in it

- **Story:** the full story bible is in [STORY.md](STORY.md): three acts, two routes (Crown / Thorn), five endings and twelve companion tales. **Act I is playable**: the Prologue, Chapters 1–6 and three tales, plus the first Act II chapter of each route: 7C on the Crown route, 7T on the Thorn route. That's 12 battles with intro and outro scenes and 14 support pairs with C/B/A conversations. The rest of Act II and Act III are written as outlines in STORY.md.
- **Branching:** choices in scenes (swear or question the Regent's oath; execute, imprison or free a captured clan leader; the final oath) and in battles (save every house, reach Brann at the ford before he falls, talk the clan chieftain into a truce) set flags. The flags change later scenes, who joins or leaves, and which route and ending you get.
- **Battles:** grid tactics with terrain (defence, avoid, healing forts, blight that drains HP), a weapon triangle, effective weapons (bows vs fliers, armorslayers vs knights), double attacks, two-roll hit chances and crits. Also: Langrisser-style **command auras**, active **arts** with cooldowns, passive skills (Sol, Luna, Pavise, Canto, Vantage…), talk-to-recruit, villages, chests, steal, enemy reinforcements, three-way fights with monsters, and a danger-zone overlay.
- **Units:** 15 playable characters, 49 classes (with monsters and enemy-only ranks) with branching promotions (route-specific ones for the hero), growth-rate level-ups, 70+ items and accessories, a convoy, a market, support conversations that grant bonuses, and Classic (permadeath) or Casual mode.
- **Art and sound:** all generated in code. Pixel-art sprites and terrain on a canvas, SVG portraits with expressions, SVG backdrops, a close-up battle scene, and a WebAudio synth for music and sound effects. There are no image or audio files.
- **Lightweight:** the map canvas only redraws when something changes, and idle animation ticks twice a second. Battle animations can be switched to Map or Off, and idle animation can be turned off entirely.

## Play

- Hosted: `https://dragonkyro.github.io/turn-based-game-personalized/` (deployed by GitHub Actions on every push to `main`; enable Pages → "GitHub Actions" in the repo settings once).
- Local: `npm install`, then `npm run dev` and open the URL Vite prints.

**Controls:** click a unit, then a blue tile to move, then pick an action. Click an enemy to see its range. Drag to scroll, and right-click or Esc to cancel. Keys: arrows + Enter, Esc, `E` end turn, `D` danger zone, `W` switch weapon in the forecast.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Typecheck + production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run test:run` | Unit tests, content validation, and an AI-vs-AI playthrough of every chapter |
| `npm run validate` | Lint all story content (`-- --maps` prints every map with units) |
| `npm run typecheck` | TypeScript only |
| `npm run fix-lock` | Rewrite mirror URLs in `package-lock.json` (run after any `npm install`) |
| `npm run deploy:rules` | Deploy `firestore.rules` to the shared Firebase project (ask first: the project is shared) |

Dev shortcuts (dev server only): `?dev=ch3` jumps straight into a chapter's battle with a test army; `?dev=ch3&at=intro` / `&at=prep`; `?dev=camp`. `node scripts/drive.mjs <outDir> <steps…>` drives a headless browser and takes screenshots (see the file header).

## Tech

TypeScript, Vite, React 19, Zustand, Vitest. Firebase (Google sign-in + Firestore Lite) loads lazily, only when you sign in. See [CLAUDE.md](CLAUDE.md) for the architecture.
