import type { ChapterDef } from '@/game/types';

export const ch2: ChapterDef = {
  id: 'ch2',
  kind: 'main',
  label: 'Chapter 2',
  title: 'Hollowford Burning',
  route: 'common',
  where: { name: 'Hollowford', x: 57, y: 27 },
  summary: "Mira's home village is burning, house by house, while a black-cloaked captain watches from the hill.",
  music: 'battle',
  gold: 700,
  intro: `
@bg road_south
@music tension
> Two days after the depot. Rowan's patrol rides south along the Greyrun with the morning mist.
mira: Smoke. Over the hills. There, and there.
rowan (surprised): That's Hollowford.
mira (surprised): That's home. Rowan, that's home.
brann (determined): How many?
gareth: I count four fires. Riders on the north road. And a man in a black cloak on the hill, not moving. Watching.
brann: Watching is a commander's job. Burning is a brigand's. Those two don't usually travel together.
tobias (sad): There are people in those houses.
rowan (determined): Then we get to the houses first. Every door you reach is one they can't burn. Mira — with me.
mira (angry): Try and stop me.
@bg village_burning
@music battle
`,
  outro: `
@bg village_burning
@music sorrow
> By noon the fires are out. Hollowford's people come back out of the root cellars and the woods, counting each other.
if hollowford_saved -> saved
> Two houses are ash. A third will need a new roof before the snow.
-> after
= saved
> Every house still stands. Somebody's grandmother, soot to the elbows, kisses Rowan on both cheeks and will not be stopped.
= after
maud: Mira Vance. Look at you. And — Thorn bless me, that's Aenor's boy. Rowan Ashford.
rowan (surprised): You knew my mother?
maud (happy): Everybody knew your mother, child. She sang at every wedding in this valley. Sang them in her own tongue, northern, and nobody understood a word, and everybody cried.
mira: Maud. Where's Davin?
maud (sad): Gone north, love. Last spring. Took his bow and went with a clan trading party, the white-haired ones. Said the timber camps were for fools. Said the clans were starving and somebody ought to help.
mira (sad): He never wrote.
maud: Clans don't have post-riders, dear.
if ulric_writ -> writ
-> end_writ
= writ
> Brann unrolls the scroll taken from Ulric's body. The seal is the Choir's rising sun.
brann (angry): "The bearer acts with the blessing of the Dawn Choir. Such disorder as he causes in the north will make the Great Swearing a mercy to all who suffer it."
tobias (surprised): The Great Swearing? I've never heard of it. I've never heard of any of this!
gareth (determined): A Church writ. Paying men to burn villages.
rowan: Why? What does the Choir gain from burning Hollowford?
brann: Frightened people swear whatever oath they're handed. Remember that.
do: journal Ulric Black-Cloak carried a Choir writ that spoke of "the Great Swearing."
= end_writ
if alive:corwin -> corwin
-> end
= corwin
corwin (smirk): So. You're the heroes. Splendid. I've always wanted to meet some. Do you pay?
brann: We feed. Badly.
corwin (happy): Close enough. Corwin Sallow, at your service. And your purses.
do: journal A thief named Corwin Sallow joined the Greywatch, mostly out of curiosity.
`,
  map: {
    name: 'Hollowford',
    biome: 'autumn',
    rows: [
      'TTT^^hh....TTT..^^TT',
      'TT.....r.......h^^^T',
      'T..H...r..V.....hh^T',
      '...H..rr.......r..hT',
      '.V....r..H..H..r....',
      '......rrrrrrrrrr..T.',
      '....H.r....V....rr..',
      'T.....r..H...H....TT',
      'TT..V.r..........TTT',
      '.T....rr....h.....TT',
      '......,r.....hh....T',
      'TT.....r..........TT',
      'TTT....r.......TTTTT',
      'TTTT...r....TTTTTTTT',
    ],
  },
  objective: { type: 'rout' },
  bonus: [
    { id: 'houses', text: 'Save every house', check: 'razed<=0', flag: 'hollowford_saved', reward: { gold: 600 } },
    { id: 'ulric', text: 'Defeat Ulric before he flees', check: 'fell:ulric' },
  ],
  deploy: { max: 6, tiles: [[7, 12], [6, 12], [8, 12], [7, 11], [6, 11], [8, 11]], forced: ['rowan'] },
  units: [
    { class: 'brigand', level: 2, x: 8, y: 0, ai: { mode: 'raider' }, name: 'Raider' },
    { class: 'brigand', level: 2, x: 12, y: 1, ai: { mode: 'raider' }, name: 'Raider' },
    { class: 'brigand', level: 3, x: 19, y: 4, ai: { mode: 'raider' }, name: 'Raider', items: ['iron_axe', 'vulnerary'], drops: true },
    { class: 'brigand', level: 2, x: 19, y: 6, ai: { mode: 'raider' }, name: 'Raider' },
    { class: 'fighter', level: 3, x: 14, y: 2, ai: { mode: 'guard', aggro: 5 }, name: 'Black-Cloak Mercenary', items: ['iron_axe', 'hand_axe'] },
    { class: 'mercenary', level: 3, x: 16, y: 7, ai: { mode: 'guard', aggro: 6 }, name: 'Black-Cloak Mercenary' },
    { class: 'archer', level: 3, x: 16, y: 2, ai: { mode: 'guard', aggro: 4 }, name: 'Black-Cloak Archer' },
    { class: 'brigand', level: 3, x: 13, y: 9, ai: { mode: 'charge' }, name: 'Raider', hard: true },
    {
      char: 'corwin', team: 'enemy', x: 2, y: 3, tag: 'corwin', ai: { mode: 'guard', aggro: 2 }, items: ['iron_sword', 'vulnerary'],
      quote: "Steady on! I'm only borrowing. Everyone's borrowing today.",
    },
    {
      class: 'mercenary', level: 6, x: 18, y: 3, name: 'Ulric Black-Cloak', cast: 'ulric', tag: 'ulric', items: ['steel_sword', 'vulnerary'],
      ai: { mode: 'hold' }, bonus: { hp: 4, skl: 2, def: 1 }, drops: true,
      quote: "The Greywatch. You're a long way from your wall, little knight. Go home, and swear what you're told.",
      death: 'The Choir... pays... well...',
    },
  ],
  events: [
    {
      id: 'ch2-start',
      on: { start: true },
      scene: `
> Raiders head for the houses. A unit standing on a village when a raider ends its move there can't stop it burning — get there first and Visit to bar the door.
> Ulric watches from the hill to the north-east. He won't stay forever.
`,
    },
    {
      id: 'ch2-reinforce',
      on: { turn: 3, phase: 'enemy' },
      scene: `
ulric: More torches! Hollowford burns by sundown, or none of you get paid.
`,
      spawn: [
        { class: 'brigand', level: 2, x: 19, y: 5, ai: { mode: 'raider' }, name: 'Raider' },
        { class: 'brigand', level: 3, x: 19, y: 9, ai: { mode: 'raider' }, name: 'Raider' },
      ],
    },
    {
      id: 'ch2-ulric-flees',
      on: { turn: 7, phase: 'enemy' },
      when: 'alive:ulric',
      scene: `
ulric (smirk): That's enough work for one day. Burn the rest without me.
> Ulric Black-Cloak spurs his horse over the hill and is gone.
`,
      do: 'retreat ulric; bflag ulric_fled',
    },
    {
      id: 'ch2-ulric-down',
      on: { defeat: 'ulric' },
      do: 'set ulric_writ',
    },
    {
      id: 'ch2-talk-mira',
      on: { talk: ['mira', 'corwin'] },
      scene: `
mira (angry): Corwin Sallow! Put that candlestick down. That's the Harlows' candlestick!
corwin (surprised): Mira Vance? Little Mira, from the mill? You've grown. Terrifyingly.
mira: You were in the stocks when I left. For the chicken.
corwin (smirk): Liberated chicken. And here I am, liberating again. The Harlows won't need candlesticks if their house is ash, will they?
mira: Then help us keep it standing. You're fast and you know every back alley in this village.
corwin: And in return?
mira (smirk): I don't shoot you.
corwin (happy): You drive a hard bargain. Done.
`,
      do: 'recruit corwin',
    },
    {
      id: 'ch2-talk-rowan',
      on: { talk: ['rowan', 'corwin'] },
      scene: `
rowan (determined): You. Thief. Put it down and pick up a sword. Hollowford needs every blade it can get.
corwin (smirk): A knight! Asking me for help. My dear old mother would weep.
rowan: Is that a yes?
corwin (happy): It's a "why not." Which is the same thing, on a good day.
`,
      do: 'recruit corwin',
    },
    {
      id: 'ch2-v1',
      on: { visit: [10, 2] },
      scene: `
maud (surprised): Aenor's boy! You've her chin. Come in, come in — no, stay out, there's fighting.
maud: Wait. Your mother left this with me the winter she took sick. Said it kept the cold out. I never knew what she meant.
`,
      reward: { item: 'ward_charm' },
    },
    {
      id: 'ch2-v2',
      on: { visit: [1, 4] },
      scene: `
villager [Miller Vance]: Mira? Mira! Oh, my girl. I'm fine, I'm fine, they never got past the millrace.
villager [Miller Vance]: Take your grandfather's bow. Steel-backed. He'd want it used on men like these.
`,
      reward: { item: 'steel_bow' },
    },
    {
      id: 'ch2-v3',
      on: { visit: [11, 6] },
      scene: `
villager [Innkeeper]: Greywatch colours! Here — the tithe box. Better you spend it than they steal it.
`,
      reward: { gold: 800 },
    },
    {
      id: 'ch2-v4',
      on: { visit: [4, 8] },
      scene: `
villager [Smith]: You'll be meeting armour before long, the way the world's going. This one's for opening tin cans.
`,
      reward: { item: 'armorslayer' },
    },
  ],
  next: [{ to: 'ch3' }],
  unlocks: [{ tale: 'tale_corwin', if: 'alive:corwin' }],
};
