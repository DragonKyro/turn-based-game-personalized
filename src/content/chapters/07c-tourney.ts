import type { ChapterDef, UnitSpawn } from '@/game/types';

const order = (cls: string, x: number, y: number, level = 6, extra: Partial<UnitSpawn> = {}): UnitSpawn => ({
  class: cls,
  level,
  x,
  y,
  name: cls === 'archer' ? 'Order Crossbow' : cls === 'mage' ? 'Masked Sorcerer' : 'Silent Order Knife',
  ai: { mode: 'charge', focus: 'varic' },
  ...extra,
});

export const ch7c: ChapterDef = {
  id: 'ch7c',
  kind: 'main',
  label: 'Chapter 7',
  title: 'The Tourney of Oaths',
  route: 'crown',
  where: { name: 'Highcrest', x: 52, y: 84 },
  summary: 'Highcrest, white and gold. Rowan is to be knighted at the Tourney of Oaths — until assassins in the princess\'s colours come out of the stands for the Regent.',
  music: 'battle',
  gold: 1500,
  intro: `
@bg castle_hall
@music camp
> Highcrest. Two weeks after the Greywatch.
> The capital is white stone and banners, and every street is full of people swearing oaths — to guilds, to lords, to the Regent, to the Dawn. Criers on every corner read the Choir's new decree: on Midwinter's Eve, all Ardane will swear the Great Swearing together.
aurelian: Welcome to Highcrest, Captain. Try not to look so horrified. It's only a city.
rowan: Everyone is swearing something.
aurelian (sad): It's the fashion. Father says frightened people need something to hold on to.
varic: Captain Ashford.
rowan: My lord Regent.
varic: You let the princess go.
rowan (determined): I did. She'd have hanged before she ever reached the council. I'd do it again.
varic: An honest answer. You'll find those are rare in this city.
varic (determined): Tomorrow, at the Tourney of Oaths, you will be knighted Oathknight before all Highcrest. I need men whose oaths mean something, Ashford. Even when they inconvenience me.
odessa: My lord. The Silent Order has been seen in the lower city.
varic (smirk): Then the tourney will be interesting.
@bg village
@music battle
`,
  outro: `
@bg castle_hall
@music camp
> The sand of the lists is dark with blood, and none of it is the Regent's.
varic: Kneel, Captain.
> Before all Highcrest, Varic Hale lays a sword across Rowan's shoulder: old steel, black as a thorn, warm as a hearth. Queen Isolde's own blade.
varic: Rise, Sir Rowan Ashford, Oathknight of Ardane. Keep your oaths. Even the ones that cost you.
do: promote rowan oathknight; give rowan oathbrand; journal Rowan was knighted Oathknight by the Regent, with Queen Isolde's sword.
odessa (smirk): Well. Brann Holt's boy, an Oathknight. He'd have laughed himself sick.
if alive:sera -> sera
-> after
= sera
sera: Captain. The dead ones. Look at their wrists.
> On each wrist, small as a freckle, a tattooed quill.
sera (determined): Silent Order. In the princess's colours. The Order doesn't work for princesses, Captain. It works for whoever pays the Choir's tithe.
rowan (surprised): The Choir? Why would the Choir want the Regent dead?
sera: I don't know. That's what frightens me.
= after
aurelian (sad): Father thanked you. Do you know how rarely he thanks anyone?
rowan: He didn't flinch. Not once, with knives coming at him from every side.
aurelian: No. He never does. That's what frightens me.
`,
  map: {
    name: 'The Lists of Highcrest',
    biome: 'grass',
    rows: [
      'TTT#######SS#######TTT',
      'TT.#__|___cc___|__#.TT',
      'T..#______cc______#..T',
      '...####___cc___####...',
      '..H.......rr.......H..',
      '.HH..ssssssssssss..HH.',
      '.H...s....ss....s...H.',
      '.H...s....ss....s...H.',
      '.HH..ssssssssssss..HH.',
      '..H.......rr.......H..',
      'T.........rr.........T',
      '..A...A...rr...A...A..',
      '..........rr..........',
      'TT....A...rr...A....TT',
      'TTT.......rr.......TTT',
    ],
  },
  objective: { type: 'rout' },
  loseText: 'Regent Varic falls',
  bonus: [{ id: 'guards', text: 'Both royal guards survive', check: 'count:royalguard>=2', reward: { item: 'thornseal' } }],
  deploy: { max: 9, tiles: [[10, 12], [11, 12], [9, 12], [12, 12], [10, 13], [11, 13], [8, 12], [13, 12], [9, 11]], forced: ['rowan'] },
  joins: [{ char: 'odessa', x: 11, y: 4 }],
  units: [
    { class: 'lord_regent', level: 6, team: 'ally', x: 10, y: 1, name: 'Regent Varic', cast: 'varic', tag: 'varic', vital: true, ai: { mode: 'hold' }, items: ['silver_sword'] },
    { class: 'knight', level: 6, team: 'ally', x: 8, y: 2, name: 'Royal Guard', tag: 'royalguard', ai: { mode: 'guard' } },
    { class: 'knight', level: 6, team: 'ally', x: 13, y: 2, name: 'Royal Guard', tag: 'royalguard', ai: { mode: 'guard' } },
    order('thief', 2, 6),
    order('thief', 19, 6),
    order('mercenary', 2, 1, 6, { name: 'Order Blade' }),
    order('mercenary', 19, 1, 6, { name: 'Order Blade' }),
    order('archer', 3, 4, 6, { ai: { mode: 'charge' } }),
    order('archer', 18, 4, 6, { ai: { mode: 'charge' } }),
    order('assassin', 20, 9, 2, { name: 'Order Executioner', bonus: { hp: 3 }, quote: 'For the true queen! Death to the usurper!', death: 'The Quill... will have... your...' }),
    order('mage', 1, 9, 5, { items: ['levin'] }),
    order('thief', 4, 12, 6, { hard: true }),
  ],
  events: [
    {
      id: 'c7-start',
      on: { start: true },
      scene: `
> The crowd roars. Banners snap. And from the stands on either side, men and women in the princess's green and gold vault the rails with knives in their hands.
knife: For Queen Elinor! Death to the usurper!
odessa (determined): Thornguard, to the Regent! Captain Ashford — the lists are yours!
> Rout the assassins. If Regent Varic (green) falls, the battle is lost.
`,
    },
    {
      id: 'c7-wave2',
      on: { turn: 2, phase: 'enemy' },
      spawn: [order('thief', 0, 5), order('mercenary', 21, 5, 6, { name: 'Order Blade' })],
    },
    {
      id: 'c7-wave3',
      on: { turn: 4, phase: 'enemy' },
      scene: `
> More of them, from the rooftops behind the royal box.
`,
      spawn: [order('thief', 21, 1, 7), order('archer', 0, 1, 7)],
    },
    {
      id: 'c7-talk',
      on: { talk: ['rowan', 'varic'] },
      scene: `
rowan: My lord, fall back to the gate! We can't hold both flanks!
varic (smirk): And be seen running from a mob of knives in borrowed colours? No, Captain. Ardane needs to watch its Regent not flinch. That is worth more than my life today.
`,
    },
  ],
  next: [{ to: 'ending' }],
};
