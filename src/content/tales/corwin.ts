import type { ChapterDef } from '@/game/types';

export const taleCorwin: ChapterDef = {
  id: 'tale_corwin',
  kind: 'tale',
  hero: 'corwin',
  expires: 'ch6',
  label: 'Tale',
  title: "A Thief's Inheritance",
  route: 'common',
  where: { name: 'Vell Manor', x: 44, y: 45 },
  summary: 'Corwin has one last job in mind: the manor of Baron Osric Vell, toll-lord of the Sallow road. He insists it belongs to him. He insists on a lot of things.',
  music: 'battle',
  gold: 500,
  intro: `
@bg camp_night
@music camp
corwin: Captain. A proposition. There's a manor two days south of here — Vell Manor, on the Sallow road. Strongroom, guards, the lot.
rowan (smirk): You want us to help you rob a baron.
corwin (smirk): I want you to help me collect an inheritance. Baron Osric Vell is my father.
mira (surprised): You said your father was a duke. Last week he was a sea captain.
corwin: Last week I was lying. This week I'm also lying, but less. My mother was his chambermaid. When she got sick he threw us out in the snow, and she died of it that winter.
corwin (sad): He's grown rich since, charging tolls on the only road south. Nobody asks where all the silver comes from. I'd like to.
brann: And if the guards object?
corwin (happy): Oh, they'll object. Loudly. That's what you're for.
`,
  outro: `
@bg castle_hall
@music tension
> In the strongroom, under the gold, Corwin finds a ledger bound in red calfskin. He reads it, and the smile goes out of his face.
corwin (sad): Names. Dates. "Twelve vagrants, delivered to Sallowmere Abbey. Payment received in Choir silver." Pages of them. Years of them.
tobias (surprised): Sallowmere? That's a Choir house. A hospice. They take in the poor—
corwin (angry): And somebody pays my father for each one. What does a hospice want with a cartload of beggars, Tobias? Every month?
vell: Put that down, boy. You've no idea what you're holding.
corwin (smirk): Father. You haven't changed. Still in your nightshirt at the worst moments.
vell (angry): That book is the Archbishop's business. Do you understand? Hers. Burn it and walk away, and I'll let you live.
corwin: I think I'll keep it. Call it my inheritance.
> Baron Vell flees through a servants' door. By the time they find the stables, his fastest horse is gone.
do: set vell_ledger; journal Corwin took a ledger from his father's strongroom: prisoners sold to Sallowmere Abbey for Choir silver.
`,
  map: {
    name: 'Vell Manor',
    biome: 'night',
    rows: [
      'TTTT..TT....TT..TTTT',
      'T..################T',
      'T..#____#____#____#T',
      '...#_|__#_cc_#__|_#.',
      '...#____#_cc_#____#.',
      '...##_####cc####_##.',
      '...#______cc______#.',
      '...#_|____cc____|_#.',
      '...#______cc______#.',
      'T..#______cc______#T',
      'TT.#######GG#######T',
      'T.........rr......TT',
      'TT...T....rr...T...T',
      'TTT.......rr.......T',
    ],
  },
  objective: { type: 'boss' },
  bonus: [{ id: 'chests', text: 'Open all four chests', check: 'chests>=4', reward: { item: 'swift_boots' } }],
  deploy: { max: 6, tiles: [[10, 12], [11, 12], [9, 12], [12, 12], [10, 13], [11, 13]], forced: ['corwin', 'rowan'] },
  chests: [
    { x: 11, y: 2, gold: 2500 },
    { x: 4, y: 2, item: 'lucky_coin' },
    { x: 17, y: 2, item: 'swift_feather' },
    { x: 4, y: 9, gold: 800 },
  ],
  units: [
    {
      class: 'knight', level: 6, x: 10, y: 2, name: "Vell's Captain", boss: true, items: ['steel_lance', 'javelin'], ai: { mode: 'boss' }, bonus: { hp: 4, def: 2 },
      quote: "The baron doesn't pay me to ask who you are. He pays me to make sure nobody finds out.",
      death: "Should've... asked for... a raise...",
    },
    { class: 'knight', level: 4, x: 10, y: 6, name: 'Manor Guard', ai: { mode: 'guard', aggro: 4 } },
    { class: 'soldier', level: 4, x: 6, y: 7, name: 'Manor Guard', ai: { mode: 'guard', aggro: 5 } },
    { class: 'soldier', level: 4, x: 14, y: 7, name: 'Manor Guard', ai: { mode: 'guard', aggro: 5 } },
    { class: 'archer', level: 4, x: 5, y: 3, name: 'Manor Archer', ai: { mode: 'guard', aggro: 4 } },
    { class: 'mercenary', level: 5, x: 15, y: 3, name: 'Hired Blade', ai: { mode: 'guard', aggro: 4 } },
    { class: 'mage', level: 4, x: 12, y: 8, name: 'House Magister', items: ['cinder'], ai: { mode: 'guard', aggro: 5 } },
    { class: 'fighter', level: 4, x: 7, y: 9, name: 'Manor Guard', ai: { mode: 'guard', aggro: 5 } },
    { class: 'thief', level: 4, x: 16, y: 9, name: 'Rival Thief', ai: { mode: 'charge' }, items: ['iron_sword', 'chest_key'], drops: true },
    { class: 'soldier', level: 4, x: 4, y: 6, name: 'Manor Guard', hard: true },
  ],
  events: [
    {
      id: 'tc-start',
      on: { start: true },
      scene: `
corwin: Thieves can open chests without a key. Move onto one and choose Open Chest. Everyone else needs a Chest Key.
corwin (smirk): The strongroom is upstairs in the middle. Try not to break anything I'll want to sell.
`,
    },
    {
      id: 'tc-riders',
      on: { turn: 4, phase: 'enemy' },
      scene: `
> Hooves on the gravel. The baron's riders have come back from the road.
`,
      spawn: [
        { class: 'cavalier', level: 4, x: 0, y: 11, name: 'Vell Rider' },
        { class: 'cavalier', level: 4, x: 19, y: 11, name: 'Vell Rider' },
      ],
    },
  ],
};
