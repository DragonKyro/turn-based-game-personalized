import type { ChapterDef } from '@/game/types';

export const taleSera: ChapterDef = {
  id: 'tale_sera',
  kind: 'tale',
  hero: 'sera',
  expires: 'ch6',
  label: 'Tale',
  title: 'Debts of the Silent Order',
  route: 'common',
  where: { name: 'Market Ashby', x: 42, y: 30 },
  summary: 'A folded note under Sera\'s bedroll, sealed with a quill drawn in ink: "Ashby. Midnight. Come alone, or don\'t come at all."',
  music: 'tension',
  gold: 600,
  intro: `
@bg camp_night
@music tension
sera: I'm going to Ashby tonight. Don't follow me.
rowan: Sera. What's in Ashby?
sera (sad): My old teacher. The Silent Order doesn't let its knives retire, Captain. It sends a note, and you come, and you don't come back.
rowan (determined): Then don't go alone.
sera: It says alone.
mira (smirk): Notes say a lot of things.
sera (smirk): ...You're all idiots. Fine. Stay out of the light, and if you see a woman with ink on her fingers, don't let her get behind you.
@bg village
@music battle
`,
  outro: `
@bg village
@music sorrow
> In the fountain square, the Quill kneels in the water with Sera's blade at her throat. She's smiling.
quill: You were always the best of them, girl. Too soft for the work, but the best.
sera: Why now? Six years I've been gone.
quill: Because someone paid for you. The same someone who paid for the king.
sera (surprised): The king. That was the Order?
quill (smirk): A knife in a library, on a cold night. One of ours. Beautiful work. I'm not ashamed of it.
? Sera's old teacher kneels in the fountain. Sera's blade is steady.
* "The Order never forgives. Neither do I." :: set quill_slain; journal Sera killed the Quill, her old teacher, in the fountain at Ashby. -> kill
* "Go. And never send me another note." :: set quill_spared; journal Sera spared the Quill, who admitted the Silent Order killed King Aldric. -> spare
= kill
> It is very quick, and very quiet. That was always the Order's way.
sera (sad): ...I thought I'd feel something.
rowan: Do you?
sera: Not yet.
-> after
= spare
sera: Go. And never send me another note.
quill (surprised): Mercy? From you? Hah. They'll kill me for this, you know.
quill: ...A gift, then, for a gift. The silver that bought the king came through Sallowmere Abbey. Ask the Archbishop's almoners where their alms go.
> She is gone into the dark before anyone can stop her.
= after
> Among the Order's packs, Sera finds her own old blade, the one she left behind six years ago.
do: give sera killing_edge
`,
  map: {
    name: 'Market Ashby',
    biome: 'night',
    rows: [
      'HH..HHH..rr..HHH..HH',
      'H....H...rr...H....H',
      '..HH.....rr.....HH..',
      '..HH..V..rr..V..HH..',
      '......rrrrrrrr......',
      'HHH...r......r...HHH',
      'H.....r..|...r.....H',
      'H.....r......r.....H',
      'HHH...rrrrrrrr...HHH',
      '..HH......rr....HH..',
      '..HH..H...rr..H.HH..',
      '.......H..rr.H......',
      'TT........rr.......T',
      'TTT.......rr......TT',
    ],
  },
  objective: { type: 'boss' },
  deploy: { max: 6, tiles: [[10, 12], [11, 12], [9, 12], [12, 12], [10, 13], [11, 13]], forced: ['sera', 'rowan'] },
  units: [
    {
      class: 'assassin', level: 4, x: 10, y: 6, name: 'The Quill', cast: 'quill', tag: 'quill', boss: true, retreats: true, items: ['steel_sword', 'vulnerary'], ai: { mode: 'boss' }, bonus: { hp: 6, def: 1 },
      quote: 'Little Sera. You brought friends. How unlike you.',
      death: 'Ah — well struck. I yield, girl. I yield.',
    },
    { class: 'thief', level: 5, x: 4, y: 1, name: 'Order Knife', ai: { mode: 'charge', focus: 'sera' } },
    { class: 'thief', level: 5, x: 16, y: 1, name: 'Order Knife', ai: { mode: 'charge', focus: 'sera' } },
    { class: 'thief', level: 5, x: 2, y: 6, name: 'Order Knife', ai: { mode: 'guard', aggro: 5 } },
    { class: 'mercenary', level: 5, x: 17, y: 6, name: 'Order Blade', ai: { mode: 'guard', aggro: 5 } },
    { class: 'mercenary', level: 5, x: 8, y: 2, name: 'Order Blade', ai: { mode: 'guard', aggro: 4 } },
    { class: 'archer', level: 5, x: 12, y: 2, name: 'Order Crossbow', ai: { mode: 'guard', aggro: 5 } },
    { class: 'archer', level: 5, x: 5, y: 10, name: 'Order Crossbow', ai: { mode: 'guard', aggro: 5 } },
    { class: 'thief', level: 5, x: 18, y: 11, name: 'Order Knife', ai: { mode: 'charge' } },
    { class: 'mercenary', level: 6, x: 1, y: 11, name: 'Order Blade', hard: true },
  ],
  events: [
    {
      id: 'ts-start',
      on: { start: true },
      scene: `
sera: The knives will come for me first. Use that.
`,
    },
    {
      id: 'ts-v1',
      on: { visit: [6, 3] },
      scene: `
villager [Old Fence]: Sera Kade. Thought you were dead, girl. Here — you left this with me, the night you ran. Said you'd want it if you ever stopped running.
`,
      reward: { item: 'hunters_ring' },
    },
    {
      id: 'ts-v2',
      on: { visit: [13, 3] },
      scene: `
villager [Apothecary]: Shutters closed, lights out, that's how we live in Ashby when the Order's in town. Take this and go away, please.
`,
      reward: { item: 'elixir' },
    },
    {
      id: 'ts-more',
      on: { turn: 3, phase: 'enemy' },
      spawn: [
        { class: 'thief', level: 5, x: 0, y: 4, name: 'Order Knife', ai: { mode: 'charge', focus: 'sera' } },
        { class: 'thief', level: 5, x: 19, y: 4, name: 'Order Knife', ai: { mode: 'charge', focus: 'sera' } },
      ],
    },
  ],
};
