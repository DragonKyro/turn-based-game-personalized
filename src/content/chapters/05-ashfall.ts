import type { ChapterDef, UnitSpawn } from '@/game/types';

const clan = (x: number, y: number, level = 4, extra: Partial<UnitSpawn> = {}): UnitSpawn => ({
  class: 'clansman',
  level,
  x,
  y,
  tag: 'clans',
  name: 'Vor Warrior',
  ai: { mode: 'charge', wakeTurn: 2 },
  ...extra,
});

export const ch5: ChapterDef = {
  id: 'ch5',
  kind: 'main',
  label: 'Chapter 5',
  title: 'Ashfall at the Ford',
  route: 'common',
  where: { name: 'The Greyrun Ford', x: 50, y: 34 },
  summary: 'The Vor come south across the Greyrun. Brann holds the old ford alone while Hollowford\'s people flee — and the Choir arrives to burn everyone.',
  music: 'boss',
  gold: 1000,
  intro: `
@bg fort_dusk
@music tension
> The Greywatch, three days later. Lyra's griffon can fly again, just. The princess sleeps in Brann's own bed, and Brann does not sleep at all.
soldier: Commander! Riders out of the north. The Vor — hundreds — with half the Frostmarch behind them. They're making for the Greyrun.
if yssa_executed -> vengeance
brann: Driven south by the rot. And Hollowford is right in their road.
-> plan
= vengeance
soldier (sad): They're flying white banners, sir. The Vor raise white for a blood-feud. Their chieftain swore it on his sister's name.
rowan (sad): Yssa.
brann: You knew there'd be a price, lad. Here's the bill.
= plan
brann (determined): Here's how it goes. Hollowford's people cross the Greyrun tonight and keep walking south. The clans will hit the old ford and the bridge both.
brann: I'll take the rearguard to the ford. Rowan, you hold the bridge and get those people south.
rowan (surprised): You can't hold the ford alone.
brann (smirk): I won't be alone. I'll have a very large horse.
elinor: Commander Holt—
brann: Your Highness. With respect: it's my wall. Go.
@bg river_ford
@music boss
`,
  outro: `
@bg river_ford
@music sorrow
> The fields along the Greyrun burn into the night.
if dead:brann -> fallen
-> lives
= fallen
> They find Brann Holt at the ford at dawn, where the water runs shallow over the stones. His horse stands over him and will let no one near until Rowan comes.
> There are eleven clansmen in the river. Not one of them crossed.
rowan (sad): ...
mira (sad): Rowan.
rowan (sad): He told me not to make speeches.
> So he doesn't. He takes the captain's badge from Brann's coat and pins it to his own, and goes to do the next thing.
do: item brann_badge; journal Brann Holt died holding the ford at the Greyrun. Not one clansman crossed.
-> after
= lives
> They find Brann at the ford at dawn, sitting on a rock with his boots in the river, bleeding from four places and complaining about all of them.
brann (hurt): Took you long enough.
rowan (happy): You're alive.
brann (smirk): Don't sound so surprised. I'm old, not stupid. Mostly.
do: set brann_lives; journal Brann Holt held the ford at the Greyrun — and lived, because Rowan came back for him.
= after
if kaelen_truce -> truce
-> malcor
= truce
yssa: My brother has gone north again. He gave his word: no raids on the Greywatch while I ride with you.
rowan: Can he be trusted?
yssa (smirk): He is Kaelen the Unbowed. He has never once broken an oath. He only refuses to swear most of them.
= malcor
> At noon a column comes up the south road under the Regent's black banner and the Choir's rising sun.
> At its head rides a young man in scholar's robes — and beside him Inquisitor Malcor Venn, his arm in a sling, smiling.
malcor (smirk): Captain Ashford. The Regent's son and I have come for the princess. Do make yourselves comfortable tonight. It may be your last in your own beds.
`,
  map: {
    name: 'The Greyrun',
    biome: 'autumn',
    rows: [
      '^^TT..TT....TT....TT^^',
      '^TT....T..h...TT....T^',
      'TT...h....TT......h..T',
      'T..TT.......T..TT.....',
      '...T...hh......T...T..',
      '..........TT..........',
      '~~~ww~~~~~~~~~~~=~~~~~',
      '~~~ww~~~~~~~~~~~=~~~~~',
      '...........TT.........',
      'T..h...TT......h...TT.',
      'TT....F.....TT.....TTT',
      'T...T.....r......TT..T',
      '..TT....rr.rr...T.....',
      'TT....rr.....rr...TT..',
      'TTTT.r.........r..TTTT',
    ],
  },
  objective: { type: 'survive', turns: 8 },
  bonus: [
    { id: 'refugees', text: 'Every refugee escapes', check: 'count:refugee>=5', reward: { gold: 1000 } },
    { id: 'brann', text: 'Reach Brann at the ford by turn 5', check: 'bflag:brann_reached' },
  ],
  deploy: { max: 8, tiles: [[13, 9], [12, 9], [14, 9], [11, 9], [14, 10], [15, 10], [16, 9], [10, 9]], forced: ['rowan', 'elinor'] },
  units: [
    { char: 'brann', team: 'ally', x: 4, y: 8, tag: 'brann', ai: { mode: 'hold' } },
    { class: 'villager', team: 'ally', x: 8, y: 10, tag: 'refugee', name: 'Refugee', ai: { mode: 'flee', goal: [5, 14] } },
    { class: 'villager', team: 'ally', x: 9, y: 10, tag: 'refugee', name: 'Refugee', ai: { mode: 'flee', goal: [15, 14] } },
    { class: 'villager', team: 'ally', x: 10, y: 10, tag: 'refugee', name: 'Refugee', ai: { mode: 'flee', goal: [15, 14] } },
    { class: 'villager', team: 'ally', x: 7, y: 11, tag: 'refugee', name: 'Refugee', ai: { mode: 'flee', goal: [5, 14] } },
    { class: 'villager', team: 'ally', x: 11, y: 10, tag: 'refugee', name: 'Refugee', ai: { mode: 'flee', goal: [15, 14] } },
    { class: 'soldier', level: 3, team: 'ally', x: 12, y: 11, name: 'Hollowford Militia', if: 'hollowford_saved', ai: { mode: 'guard' } },
    { class: 'archer', level: 3, team: 'ally', x: 13, y: 11, name: 'Hollowford Militia', if: 'hollowford_saved', ai: { mode: 'guard' } },
    {
      char: 'kaelen', team: 'enemy', x: 10, y: 1, tag: 'kaelen', retreats: true, if: '!yssa_executed', ai: { mode: 'charge', wakeTurn: 3 }, items: ['vor_greataxe', 'hand_axe'],
      quote: 'Southlander. Step aside. My people are walking south whether your wall likes it or not.',
      death: 'Hah... you hit like a Vor. We will finish this another day.',
    },
    {
      char: 'kaelen', team: 'enemy', x: 10, y: 1, tag: 'kaelen', retreats: true, if: 'yssa_executed', ai: { mode: 'charge', wakeTurn: 2, focus: 'rowan' }, items: ['vor_greataxe', 'hand_axe'], bonus: { str: 2, spd: 1 },
      quote: 'You. The knight who hanged my sister in the snow. I have walked four hundred miles to meet you.',
      death: 'Not... today. But I will come back for you, oathsworn. Every winter of your life.',
    },
    clan(5, 3),
    clan(7, 2),
    clan(14, 3),
    clan(18, 4, 5),
    clan(8, 4, 4, { class: 'brigand', name: 'Vor Raider' }),
    clan(12, 4),
    clan(2, 2, 4, { class: 'archer', name: 'Vor Hunter' }),
    clan(16, 2, 3, { class: 'shaman', name: 'Vor Chanter' }),
    clan(20, 3, 5, { hard: true }),
  ],
  events: [
    {
      id: 'ch5-start',
      on: { start: true },
      scene: `
> Survive 8 turns. The refugees (green) make for the south road on their own.
> Brann holds the ford in the west. Reach him by the end of turn 5, or he will not come back.
`,
    },
    {
      id: 'ch5-kaelen',
      on: { turn: 2, phase: 'enemy' },
      scene: `
kaelen: Vor! The river is low and the south is soft. Cross!
`,
    },
    {
      id: 'ch5-brann-reached',
      on: { area: [3, 7, 5, 9], who: 'player' },
      when: 'alive:brann',
      scene: `
brann (hurt): You came back for me. You absolute fool.
rowan (determined): You can scold me later. Fall back with us, Commander — that's an order.
brann (smirk): An order. From you. All right, Captain. I'll allow it, just this once.
`,
      do: 'bflag brann_reached; recruit brann',
    },
    {
      id: 'ch5-brann-falls',
      on: { turn: 6, phase: 'player' },
      when: '!bflag:brann_reached & alive:brann',
      scene: `
> At the ford, the clansmen come on and on, and the old man on the white horse does not move back a single step.
brann (hurt): Thirty years. Hah. Not a bad wall, was it?
@fx flash
> When the next wave crosses, Brann Holt is no longer there to meet it.
`,
      do: 'slay brann',
    },
    {
      id: 'ch5-malcor',
      on: { turn: 4, phase: 'other' },
      scene: `
malcor (smirk): Heretics, heathens and traitors, all in one field. The Choir is generous today.
malcor: Purify them. All of them. The Regent can sort out which ones he wanted.
tobias (surprised): Those are Choir robes! They're attacking the refugees!
`,
      spawn: [
        { class: 'inquisitor', level: 2, x: 0, y: 12, team: 'other', name: 'Inquisitor Malcor', cast: 'malcor', tag: 'malcor', retreats: true, items: ['radiance', 'mend'], quote: 'Kneel, border-dog. The Dawn forgives the kneeling.', death: 'You... you will burn for this...' },
        { class: 'soldier', level: 4, x: 1, y: 12, team: 'other', name: 'Choir Templar' },
        { class: 'soldier', level: 4, x: 0, y: 11, team: 'other', name: 'Choir Templar' },
        { class: 'mage', level: 3, x: 1, y: 13, team: 'other', name: 'Choir Purifier', items: ['glimmer'] },
        { class: 'archer', level: 4, x: 0, y: 13, team: 'other', name: 'Choir Archer', hard: true },
      ],
    },
    {
      id: 'ch5-talk-kaelen',
      on: { talk: ['yssa', 'kaelen'] },
      scene: `
kaelen (surprised): Yssa? Yssa! They told me you were taken. They told me the southlanders—
yssa: The southlanders let me go, brother. That one — my cousin, it turns out — let me walk away in the snow.
kaelen: Cousin.
yssa (determined): Aenor's son. And he is holding a bridge so that Hollowford's children don't die in the river. Exactly what you're doing, you great fool, from the other side.
kaelen (sad): ...The rot ate Skarfell last week. All of it. I did not know where else to take them.
rowan: Then don't take them through us. Go east along the river, to the old Hollin pastures. No one has farmed them in twenty years. I'll send grain when I can.
kaelen (determined): A knight's promise. My grandfather said those were worth exactly nothing.
kaelen: ...But you let my sister go. Vor! Pull back! We go east!
`,
      do: 'retreat kaelen; retreat clans; set kaelen_truce; trust clans +2; bflag truce',
    },
  ],
  next: [{ to: 'ch6' }],
};
