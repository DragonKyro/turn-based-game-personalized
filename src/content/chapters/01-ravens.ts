import type { ChapterDef } from '@/game/types';

export const ch1: ChapterDef = {
  id: 'ch1',
  kind: 'main',
  label: 'Chapter 1',
  title: 'Ravens at Dusk',
  route: 'common',
  where: { name: "Marrow's Crossing", x: 38, y: 26 },
  summary: 'The king is dead. Brigands paid in Choir silver fall on the Greywatch supply depot.',
  music: 'battle',
  gold: 600,
  intro: `
@bg fort_dusk
@music tension
> Three days later.
> The king's courier arrives at last: on foot, his horse dead under him two miles back, an arrow snapped off in his shoulder.
messenger (hurt): Commander Holt... by order of the Lord Regent...
brann: Regent? Sit down, man, before you fall down. Mira, water.
messenger (sad): The king is dead. King Aldric is dead. Eight days ago.
rowan (surprised): Dead? How?
messenger: Murdered. In his bed. And Princess Elinor fled the palace the same night. On a griffon, they say.
messenger: The council has named Lord Varic Hale as Regent. He commands every garrison of the realm to swear the Oath of Regency, and to arrest the princess on sight.
mira (surprised): Arrest her? For what?
messenger: For the murder of her father.
> Silence on the wall. Below, the evening bell begins to ring.
brann (determined): Who shot you, son?
messenger: Brigands on the Marrow road. Thirty of them, maybe more. Heading for the depot.
rowan (angry): Marrow's Crossing. There are only two men posted there.
brann: Then we'd better be quick. Rowan, take the field. Oaths can wait an hour.
`,
  outro: `
@bg depot_night
@music camp
> The depot is saved. Most of it.
gareth: Sir Gareth Blackwood, of the Thornguard reserve. My thanks, Captain.
rowan: The Thornguard? What is a royal knight doing guarding flour on the border?
gareth (sad): Penance.
tobias (happy): And I'm Tobias! Acolyte Tobias Wren, of the Dawn Choir, sent north to bless the border garrisons. I've blessed one so far. This one. It caught fire.
mira (smirk): Seems to have worked. You're not dead, are you?
> Brann crouches over the brigand chief's body and comes up with a purse. He weighs it, then pours it out on the table. New silver, bright as fish scales, every coin stamped with the rising sun of the Dawn Choir.
brann (angry): Choir silver. Fresh from the mint.
tobias (surprised): That can't be. The Choir doesn't pay brigands!
brann: Somebody paid this one.
> Later. The courier's scroll lies open on the depot table: the Oath of Regency, sealed in the Regent's black wax.
brann: Every garrison, it says. Swear by moonrise, or be counted traitors.
gareth: It is lawful. The council has the right to name a Regent while the heir is... absent.
mira: Absent. That's a polite word for "accused of murder."
brann: It's your oath, Rowan. You're captain of the Greywatch now, in everything but my grumbling. The men will do what you do.
? What does Rowan do?
* Swear the Oath of Regency. The realm needs order. :: set swore_regency; trust crown +1; journal Rowan swore the Oath of Regency at once. -> swear
* Ask to see the dead king's own seal first. :: set asked_seal; trust thorn +1; support rowan gareth +6; journal Rowan would not swear until he had seen the king's seal. -> seal
= swear
rowan (determined): The king is dead, and someone has to hold the realm together. I'll swear.
> He kneels and speaks the words, and oath-light flickers over his skin like frost catching the sun.
gareth (happy): Well spoken, Captain.
brann: Hm.
-> end
= seal
rowan (determined): The realm needs order. But I swore my oath to the king and to his heir. I'll swear to a Regent when I see the king's seal on this, not only Lord Hale's.
gareth (surprised): That is a very careful answer.
gareth (smirk): The Thornguard could use more careful men. Fewer of them would hang.
brann (happy): That's my lad.
mira: You know they'll call it stalling.
rowan: Let them. An oath is the only thing a person truly owns. I won't spend mine blind.
`,
  map: {
    name: "Marrow's Crossing",
    biome: 'autumn',
    rows: [
      'TT^^T...~~...TTT^^',
      'T^^T....~~....TT^^',
      'TT..H.H.~~..h...T^',
      'T..F...r==rrr....T',
      '..H..F.r~~...h....',
      '....H..r~~..TT..F.',
      'TT.....r~~.TTT....',
      'T..V...r~~......h.',
      '......rr~~..h..TTT',
      '..T..r..ww...T.TT^',
      'TT..r...~~.......^',
      '.T.r..T.~~..TT..^^',
      '...r..TT~~.TTT.^^^',
    ],
  },
  objective: { type: 'boss' },
  deploy: { max: 5, tiles: [[3, 11], [2, 11], [4, 11], [3, 12], [4, 12], [2, 12]], forced: ['rowan'] },
  joins: [
    { char: 'gareth', x: 3, y: 3 },
    { char: 'tobias', x: 5, y: 4 },
  ],
  units: [
    { class: 'brigand', level: 2, x: 11, y: 3 },
    { class: 'brigand', level: 2, x: 12, y: 4 },
    { class: 'archer', level: 2, x: 13, y: 2, name: 'Brigand Archer', ai: { mode: 'guard', aggro: 5 } },
    { class: 'fighter', level: 3, x: 11, y: 6, items: ['iron_axe', 'hand_axe'] },
    { class: 'brigand', level: 2, x: 12, y: 8 },
    { class: 'brigand', level: 3, x: 13, y: 9, ai: { mode: 'guard', aggro: 6 } },
    { class: 'brigand', level: 2, x: 10, y: 10, items: ['iron_axe', 'vulnerary'], drops: true },
    {
      class: 'fighter', level: 5, x: 16, y: 5, name: 'Haldor', cast: 'haldor', tag: 'haldor', boss: true,
      items: ['steel_axe', 'hand_axe'], ai: { mode: 'boss' }, bonus: { hp: 4, def: 2 },
      quote: 'Greywatch? They told me you lot were all old men and oath-sworn fools. Let us see if they lied.',
      death: 'Should have... asked for more silver...',
    },
  ],
  events: [
    {
      id: 'ch1-start',
      on: { start: true },
      scene: `
gareth (determined): Stay behind me, boy. And if you know any prayers, now is the time.
tobias (surprised): I know all of them! I just can't remember any!
gareth: Then mend me when I bleed. That's a prayer too.
> Gareth and Tobias are yours to command. Tobias can heal with his Mend staff but cannot fight. Knights shrug off steel, but magic finds them out.
`,
    },
    {
      id: 'ch1-reinforce',
      on: { turn: 3, phase: 'enemy' },
      scene: `
villager [Brigand]: Haldor said double silver to whoever burns the depot! Come on!
`,
      spawn: [
        { class: 'brigand', level: 2, x: 5, y: 0 },
        { class: 'brigand', level: 2, x: 7, y: 0 },
      ],
    },
    {
      id: 'ch1-village',
      on: { visit: [3, 7] },
      scene: `
villager [Ferrywoman]: You're from the Greywatch? Bless you. They took the ferry rope and two of my goats.
villager [Ferrywoman]: Here, the depot's pay chest. I hid it under the hay when the shouting started. Better you have it than them.
`,
      reward: { gold: 500 },
    },
  ],
  next: [{ to: 'ch2' }],
};
