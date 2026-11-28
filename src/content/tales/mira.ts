import type { ChapterDef } from '@/game/types';

export const taleMira: ChapterDef = {
  id: 'tale_mira',
  kind: 'tale',
  hero: 'mira',
  expires: 'ch6',
  label: 'Tale',
  title: 'The Brother Who Went North',
  route: 'common',
  where: { name: 'Hunter\'s Hollow', x: 70, y: 12 },
  summary: "Word from the clans: a Vor scouting party is camped in Hunter's Hollow, and one of them has red hair and a southern accent.",
  music: 'battle',
  gold: 400,
  intro: `
@bg snowfield
@music tension
mira: A clan trader at the Greywatch gate. He says there's a southern boy riding with the Vor scouts at Hunter's Hollow. Red hair. Talks too much.
rowan: Davin.
mira (sad): It has to be. Rowan, I know there's a war on. I know we have — everything. But it's half a day.
rowan (determined): Then we'll be back by supper.
mira (happy): ...Thank you.
> At Hunter's Hollow the snow is trampled and red. Black-cloaked riders are closing on a little ring of tents from every side.
davin (surprised): Mira?! What are you — get down! They're Ulric's men! They've been hunting us for a week!
mira (angry): Davin Vance, you are in so much trouble.
`,
  outro: `
@bg refugee_camp
@music camp
if !davin_saved -> lost
davin (sad): You came all the way out here. For me.
mira (angry): A year, Davin! Not one letter! Father thought you were dead! I thought you were dead!
davin: I know. I'm sorry. But you saw it, Mira — the white snow. The Vor are dying up here and nobody south of the wall cares. Somebody had to.
mira (sad): ...You're not coming home, are you.
davin: Not yet. They need hunters. They need someone who can talk to southerners without spitting.
davin (happy): Here. I made it for you, last winter. I was going to send it with a letter, but I didn't know what to write.
> It's a bow of pale northern ash, carved along the grip with little running hares. Mira's name is cut into the back, misspelled.
mira (happy): You spelled it wrong.
davin (smirk): I spelled it northern.
do: give mira davin_bow; journal Mira found her brother Davin with the Vor scouts. He stayed north, and gave her the bow he made for her.
-> end
= lost
> They bury Davin Vance under the pines at Hunter's Hollow, with his bow in his hands, facing south.
mira (sad): He never wrote. And now he can't.
rowan (sad): Mira...
mira: Don't. Just — walk with me for a while. Don't say anything.
do: journal Davin Vance died at Hunter's Hollow. Mira buried him facing south.
`,
  map: {
    name: "Hunter's Hollow",
    biome: 'snow',
    rows: [
      'TT**TTT****TTT**TTTT',
      'T****TT*hh*TT******T',
      '**TT****hh****TT****',
      '*TTT**********TTT***',
      '**T****A*A******T***',
      '******T*****T*******',
      '*TT*********TT***TT*',
      '****TT**TT*******T**',
      '*******TT****TT*****',
      'TT*********r********',
      'T****TT***r***TT***T',
      'TT******r*****TT**TT',
      'TTT****r*********TTT',
      'TTTT**r*******TTTTTT',
    ],
  },
  objective: { type: 'rout' },
  bonus: [{ id: 'davin', text: 'Davin survives', check: 'alive:davin', flag: 'davin_saved' }],
  deploy: { max: 6, tiles: [[6, 13], [7, 12], [5, 13], [8, 11], [7, 13], [8, 12]], forced: ['mira', 'rowan'] },
  units: [
    { class: 'archer', level: 5, team: 'ally', x: 8, y: 4, name: 'Davin', cast: 'davin', tag: 'davin', ai: { mode: 'hold' }, items: ['iron_bow', 'vulnerary'], bonus: { hp: 4 } },
    { class: 'clansman', level: 4, team: 'ally', x: 8, y: 3, name: 'Vor Scout', ai: { mode: 'guard' } },
    { class: 'clansman', level: 3, team: 'ally', x: 6, y: 5, name: 'Vor Scout', ai: { mode: 'guard' } },
    { class: 'mercenary', level: 5, x: 17, y: 3, name: 'Black-Cloak', ai: { mode: 'charge', focus: 'davin' } },
    { class: 'brigand', level: 5, x: 18, y: 5, name: 'Black-Cloak', ai: { mode: 'charge', focus: 'davin' } },
    { class: 'fighter', level: 5, x: 16, y: 7, name: 'Black-Cloak', ai: { mode: 'charge' }, items: ['iron_axe', 'hand_axe'] },
    { class: 'brigand', level: 4, x: 1, y: 2, name: 'Black-Cloak', ai: { mode: 'charge', focus: 'davin' } },
    { class: 'mercenary', level: 5, x: 2, y: 5, name: 'Black-Cloak', ai: { mode: 'charge' } },
    { class: 'archer', level: 4, x: 15, y: 2, name: 'Black-Cloak Archer', ai: { mode: 'charge', focus: 'davin' } },
    { class: 'brigand', level: 4, x: 3, y: 8, name: 'Black-Cloak', ai: { mode: 'charge' } },
    { class: 'mercenary', level: 7, x: 18, y: 1, name: 'Black-Cloak Sergeant', ai: { mode: 'guard', aggro: 5 }, items: ['steel_sword', 'vulnerary'], drops: true, bonus: { hp: 3 } },
  ],
  events: [
    {
      id: 'tm-start',
      on: { start: true },
      scene: `
> Davin (green) holds his ground between the tents. Keep him alive — the Black-Cloaks are hunting him first.
`,
    },
    {
      id: 'tm-reinforce',
      on: { turn: 3, phase: 'enemy' },
      spawn: [
        { class: 'brigand', level: 5, x: 10, y: 0, name: 'Black-Cloak', ai: { mode: 'charge', focus: 'davin' } },
        { class: 'archer', level: 4, x: 9, y: 0, name: 'Black-Cloak Archer' },
      ],
    },
  ],
};
