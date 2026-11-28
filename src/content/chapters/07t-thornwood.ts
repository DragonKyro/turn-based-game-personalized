import type { ChapterDef, UnitSpawn } from '@/game/types';

const warden = (cls: string, x: number, y: number, level = 5, name = 'Thornwood Warden'): UnitSpawn => ({
  class: cls,
  level,
  x,
  y,
  team: 'other',
  tag: 'wyrd',
  name,
  cast: 'warden',
  ai: { mode: 'guard', aggro: 3 },
});

export const ch7t: ChapterDef = {
  id: 'ch7t',
  kind: 'main',
  label: 'Chapter 7',
  title: 'Into the Thornwood',
  route: 'thorn',
  where: { name: 'The Thornwood', x: 16, y: 52 },
  summary: 'Branded and hunted, Rowan follows the princess into the forest even the King\'s surveyors would not enter. Something old is waiting at its heart.',
  music: 'tension',
  gold: 1500,
  intro: `
@bg road_forest
@music tension
> Rowan's hand has not stopped hurting since the Greywatch. The thorn-brand throbs in time with his heart, and in the dark, sometimes, he could swear it is singing.
elinor: The Thornwood. My father's maps stop at its edge. Even the King's surveyors wouldn't go in.
lyra: Pell won't fly over it. She says it's watching us.
mira: Griffons can't talk, Lyra.
lyra (smirk): Pell can. You just don't listen.
> Behind them, far off and getting closer, a horn: the Thornguard, still following.
if alive:yssa -> yssa
-> go
= yssa
yssa (determined): The wyrd is thick here, cousin. Thick as smoke. Something old is awake in these trees.
= go
rowan (determined): Into the trees. Whatever's in there can't be worse than forty knights.
@bg forest
@music battle
`,
  outro: `
@bg forest
@music camp
> The wardens of the Thornwood melt back into the briars. The Thornguard do not follow; no horse will take that road.
fenn: My name is Fenn. I'm the — well, there isn't a word in your tongue. Listener. I listen to him.
elinor (surprised): To the Wyrm. You can hear the Wyrm.
fenn (sad): Everyone could, once, before the thorns. Now only us, and the wyrd-speakers, and him.
> Fenn points at Rowan's branded hand.
fenn: Your oath-scar is singing his song. It's very loud. Didn't anyone tell you?
rowan: Nobody tells oathbreakers anything.
fenn (smirk): Well, I will. The chain has three anchors. Your queen called them Thornspires. One in the drowned temple in the hills. One at Greyhollow. And the last one under your capital, inside the crown.
fenn (determined): Break the first two and his dream gets lighter, and the white rot slows. Break the third, and he wakes.
elinor: And when he wakes?
fenn: That depends on what you say to him, I should think. Nobody has spoken to him in three hundred years. He might be glad of the company. He might eat you. I really can't say.
mira (surprised): That's not comforting.
fenn (happy): It wasn't meant to be! I'm coming with you. Someone has to translate.
do: set met_fenn; journal In the heart of the Thornwood, the wyrdkin Fenn told them of the three Thornspires that anchor the chain.
`,
  map: {
    name: 'The Heart of the Thornwood',
    biome: 'forest',
    rows: [
      'TTTTTttTTTTTTTTttTTTTT',
      'TTt...TT..tt..TT...tTT',
      'Tt.....T........T...tT',
      'TT..t...x.x..x.x...tTT',
      'T......x..........x..T',
      'T..TT.x....__....x....',
      '...TT.x...__M__...x...',
      'T..TT.x....__....x....',
      'T......x..........x..T',
      'TT..t...x.x..x.x...tTT',
      'Tt.....T........T.....',
      'TTt...TT..tt..TT......',
      'TTTT..TTT.....TT......',
      'TTTTTttTTTTTTTTT......',
      'TTTTTTTTTTTTTTTTTT....',
    ],
  },
  objective: { type: 'boss' },
  bonus: [{ id: 'mercy', text: 'Win Fenn over without felling a single warden', check: 'bflag:fenn_joined & !bflag:harmed', flag: 'spared_wardens', reward: { item: 'wyrmscale_cloak' } }],
  deploy: { max: 9, tiles: [[19, 12], [20, 12], [18, 12], [19, 13], [20, 13], [21, 13], [20, 14], [21, 14], [19, 11]], forced: ['rowan', 'elinor'] },
  units: [
    { char: 'fenn', team: 'other', x: 11, y: 6, tag: 'fenn', ai: { mode: 'idle' } },
    warden('archer', 8, 4),
    warden('archer', 15, 4),
    warden('shaman', 7, 6, 5, 'Thorn Speaker'),
    warden('mercenary', 16, 6, 5, 'Briar Knight'),
    warden('shaman', 10, 8, 5, 'Thorn Speaker'),
    warden('mercenary', 13, 2, 5, 'Briar Knight'),
    warden('archer', 4, 7),
    warden('mercenary', 9, 10, 6, 'Briar Knight'),
  ],
  events: [
    {
      id: 't7-start',
      on: { start: true },
      scene: `
> The briars move. Shapes rise out of the green — tall, thin, antlered, holding bows of living wood.
warden: Thorn-bearers. Chain-makers. You do not come into the heart.
> The wardens of the Thornwood (purple) attack anyone in their grove. A child stands under the great tree at the centre, watching. Rowan or Elinor can talk to them.
`,
    },
    {
      id: 't7-harm',
      on: { defeat: 'wyrd' },
      do: 'bflag harmed',
    },
    {
      id: 't7-pursuit',
      on: { turn: 3, phase: 'enemy' },
      scene: `
> Hoofbeats behind. The Thornguard have found the trail.
`,
      spawn: [
        { class: 'cavalier', level: 5, x: 21, y: 10, name: 'Thornguard Rider' },
        { class: 'cavalier', level: 5, x: 21, y: 11, name: 'Thornguard Rider' },
        { class: 'soldier', level: 5, x: 21, y: 12, name: 'Thornguard Pikeman' },
      ],
    },
    {
      id: 't7-tarne',
      on: { turn: 4, phase: 'enemy' },
      scene: `
tarne: Oathbreaker! By the Regent's warrant you are attainted, and your life is forfeit. Surrender the princess and die cleanly.
rowan (determined): Come and take her, Sir Tarne.
`,
      spawn: [
        { class: 'paladin', level: 3, x: 21, y: 13, name: 'Sir Tarne', cast: 'tarne', tag: 'tarne', boss: true, items: ['silver_lance', 'javelin'], bonus: { hp: 4 }, quote: 'I trained half the knights at the Greywatch, boy. I will not need long with you.', death: 'An oathbreaker... with a true sword arm. What a waste...' },
        { class: 'knight', level: 6, x: 20, y: 14, name: 'Thornguard Knight' },
        { class: 'archer', level: 6, x: 21, y: 14, name: 'Thornguard Archer' },
        { class: 'cavalier', level: 6, x: 21, y: 12, name: 'Thornguard Rider', hard: true },
      ],
    },
    {
      id: 't7-talk-rowan',
      on: { talk: ['rowan', 'fenn'] },
      scene: `
fenn: You're loud. All of you. Your feet are loud and your swords are loud, and that — that is very loud.
rowan: The thorn-brand?
fenn: It's singing. Can't you hear it? The same song he sings, under everything.
rowan: Who sings?
fenn (smirk): Morvaun, of course. The big one. He's been dreaming for three hundred years and it is a very bad dream.
fenn (happy): Wardens! Stop that. These ones are friends. Probably.
`,
      do: 'recruit fenn; retreat wyrd; bflag fenn_joined',
    },
    {
      id: 't7-talk-elinor',
      on: { talk: ['elinor', 'fenn'] },
      scene: `
fenn: You smell of thorns. Old thorns. You're one of hers, aren't you? Isolde's.
elinor (sad): Her great-great — a great many greats — granddaughter. I've come to undo what she did, if I can.
fenn (surprised): Undo it? Nobody's ever wanted to undo it. They only ever want more.
fenn (happy): Wardens! Put your bows down. This one wants to help him.
`,
      do: 'recruit fenn; retreat wyrd; bflag fenn_joined',
    },
  ],
  next: [{ to: 'ending' }],
};
