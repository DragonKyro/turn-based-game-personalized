import type { ChapterDef } from '@/game/types';

export const ch3: ChapterDef = {
  id: 'ch3',
  kind: 'main',
  label: 'Chapter 3',
  title: 'The White Rot',
  route: 'common',
  where: { name: 'Vor Refugee Camp', x: 62, y: 9 },
  summary: 'The raiders came from a refugee camp in the Frostmarch — where the snow itself is rotting, and the wolves have gone mad.',
  music: 'battle',
  gold: 800,
  intro: `
@bg snowfield
@music tension
> Three days north of the Greywatch the snow comes early. The raiders' trail climbs into the Frostmarch foothills.
gareth: Tracks. Dozens of them. Small ones among them.
brann (sad): Children's feet.
mira: There. Smoke past the pines. A camp.
@bg refugee_camp
> It is not a war camp. It is a hundred tents and a thousand frightened people, and the snow around it is the wrong colour: dead white, cracked like old paint, and it smells of nothing at all.
tobias (surprised): What is that? The ground is rotting. Snow doesn't rot!
yssa (angry) [Clan Wyrd-Speaker]: Southlanders. You followed the raiders here? Good. Then you can watch what you came for.
yssa (angry) [Clan Wyrd-Speaker]: Warriors of the Vor! Hold the tents. If the wolves come again, the wolves first. Then the knights.
rowan (surprised): Wolves?
> A howl rises from the dead snow to the north-east. Then three more.
brann (determined): Blightwolves. I've heard the stories. Never seen one.
brann: Everyone in this valley wants to kill everyone else, Rowan. Pick your fights.
`,
  outro: `
@bg refugee_camp
@music sorrow
> The wolves are dead or fled. The Vor warriors throw down their axes when their wyrd-speaker falls.
yssa (hurt): Well? Finish it, southlander. That is what your oaths are for, isn't it?
rowan: Who are you?
yssa: Yssa Vor. Daughter of Hakon, sister of Kaelen, wyrd-speaker of the Vor. And you are the dog the Regent sends to guard his wall.
> Her eyes fall to the pendant at Rowan's throat, and something in her face goes very still.
yssa (surprised): Where did you get that?
rowan: It was my mother's.
yssa (sad): That is a Vor wyrd-stone. A speaker's stone. There are nine in the world.
yssa: Who was your mother, knight?
rowan (surprised): Her name was Aenor. She lived in Hollowford.
yssa (sad): Aenor. My mother's sister was named Aenor. She left the clan for a southern soldier the year before I was born, and we never spoke her name again.
> Silence. The snow keeps falling.
if refugees_saved -> saved
> Too many of the refugees are dead. The survivors watch Rowan from behind the tent-flaps.
-> rot
= saved
> The refugees gather at the tent-flaps, watching. Most of them are alive because of the Greywatch, and they know it.
= rot
yssa (determined): You saw the white rot. That is why we came south. It is eating the Frostmarch valley by valley. The crops die. The beasts go mad. Then the people, slowly. We call them husks.
yssa: The wyrd-speakers say it is the Wyrm under the world, dying. Laugh, if you like.
brann: Nobody's laughing.
gareth (sad): The Regent's law is clear, Captain. Clan raiders taken under arms are to be hanged, and their leaders sent to Highcrest for judgment.
? What does Rowan do with Yssa Vor?
* Execute her, as the Regent's law demands. :: set yssa_executed; trust crown +2; trust clans -3; journal Rowan executed Yssa Vor under the Regent's law. -> execute
* Send her to Highcrest in chains, to be judged. :: set yssa_prisoner; trust crown +1; journal Rowan sent Yssa Vor south to Highcrest as a prisoner. -> prison
* Set her free, and her people with her. :: set yssa_freed; trust clans +2; trust thorn +1; journal Rowan set Yssa Vor free in the snow. -> free
= execute
rowan (sad): I'm sorry. The law is the law. If it bends for me, it bends for everyone.
yssa (angry): Then may your oaths keep you warm, cousin.
> It is done quickly, at the edge of the dead snow. The Vor do not weep where southlanders can see them.
mira (sad): Rowan...
brann: Not now, Mira.
-> end
= prison
rowan: You'll go to Highcrest. The Regent will judge you. I'll write that you fought for your people, not for plunder.
yssa (smirk): A letter. How kind. The Regent will use it to light his pipe.
gareth: It is lawful, and it is merciful. That is a rare pairing, Captain.
-> end
= free
rowan (determined): Go. Take your people and go north, away from the rot if you can. Nobody hangs today.
gareth (surprised): Captain! The law—
rowan: The law was written by men who've never seen white snow. I'll answer for it.
yssa (surprised): You are a strange southlander, cousin.
yssa: The Vor remember every debt and every gift. I will not forget this one.
brann (happy): Well. That'll be a fun report to write.
`,
  map: {
    name: 'The Frostmarch Foothills',
    biome: 'snow',
    rows: [
      '^^^**TT***bb**TT^^^^^^',
      '^^**TTT**bbb***T*^^^^^',
      '^***TT**A*A*b****TT^^^',
      '**TT***A***A**bb**TT^^',
      '*TT*****A*A****b***T*^',
      '*T**TT*********bb***TT',
      '****TT***TT*******b***',
      '**hh*****TT****TT*****',
      '*hh**TT*******TTT***TT',
      '**********r**********T',
      'TT****TT*r***TT*****TT',
      'TTT*****r****TT***TTTT',
      'TTTT***r***********TTT',
      'TTTTT*r*****TTT***TTTT',
    ],
  },
  objective: { type: 'boss' },
  bonus: [{ id: 'refugees', text: 'Keep at least three refugees alive', check: 'count:refugee>=3', flag: 'refugees_saved', reward: { item: 'elixir' } }],
  deploy: { max: 7, tiles: [[6, 13], [7, 12], [5, 13], [6, 12], [8, 12], [5, 12], [8, 11]], forced: ['rowan'] },
  units: [
    {
      char: 'yssa', team: 'enemy', x: 9, y: 3, tag: 'yssa', boss: true, retreats: true, ai: { mode: 'hold' }, items: ['thorncall', 'vulnerary'], bonus: { hp: 4, def: 2 },
      quote: 'You will not touch the tents, southlander. Not while I stand.',
      death: 'Enough... I yield. Spare the children, at least.',
    },
    { class: 'clansman', level: 3, x: 6, y: 5, ai: { mode: 'guard', aggro: 5 }, name: 'Vor Warrior' },
    { class: 'clansman', level: 3, x: 12, y: 6, ai: { mode: 'guard', aggro: 5 }, name: 'Vor Warrior' },
    { class: 'archer', level: 3, x: 8, y: 6, ai: { mode: 'guard', aggro: 5 }, name: 'Vor Hunter' },
    { class: 'clansman', level: 4, x: 8, y: 7, ai: { mode: 'guard', aggro: 4 }, name: 'Vor Warrior', items: ['iron_axe', 'hand_axe'] },
    { class: 'shaman', level: 2, x: 10, y: 5, ai: { mode: 'guard', aggro: 4 }, name: 'Vor Chanter' },
    { class: 'clansman', level: 4, x: 3, y: 8, ai: { mode: 'guard', aggro: 4 }, name: 'Vor Warrior', hard: true },
    {
      char: 'sera', team: 'enemy', x: 4, y: 6, tag: 'sera', ai: { mode: 'guard', aggro: 3 },
      quote: "I'd rather not kill you. But I was paid to keep you away from those tents.",
    },
    { class: 'villager', x: 7, y: 2, team: 'enemy', tag: 'refugee', name: 'Refugee', ai: { mode: 'idle' } },
    { class: 'villager', x: 9, y: 2, team: 'enemy', tag: 'refugee', name: 'Refugee', ai: { mode: 'idle' } },
    { class: 'villager', x: 12, y: 3, team: 'enemy', tag: 'refugee', name: 'Refugee', ai: { mode: 'idle' } },
    { class: 'villager', x: 9, y: 4, team: 'enemy', tag: 'refugee', name: 'Refugee', ai: { mode: 'idle' } },
    { class: 'villager', x: 6, y: 3, team: 'enemy', tag: 'refugee', name: 'Refugee', ai: { mode: 'idle' } },
    { class: 'blight_wolf', level: 3, x: 13, y: 1, team: 'other', name: 'Blightwolf' },
    { class: 'blight_wolf', level: 3, x: 16, y: 2, team: 'other', name: 'Blightwolf' },
    { class: 'blight_wolf', level: 4, x: 15, y: 4, team: 'other', name: 'Blightwolf' },
    { class: 'blight_wolf', level: 3, x: 17, y: 6, team: 'other', name: 'Blightwolf' },
  ],
  events: [
    {
      id: 'ch3-start',
      on: { start: true },
      scene: `
> Three sides in one battle. The Vor (red) hold the tents. Blightwolves (purple) attack anyone they reach — you, the Vor, and the refugees.
> Your soldiers won't harm civilians. Blight tiles drain 10% HP each turn from anyone standing on them, except monsters.
`,
    },
    {
      id: 'ch3-wolves',
      on: { turn: 2, phase: 'other' },
      scene: `
> More howls. The rot has brought the whole pack.
`,
      spawn: [
        { class: 'blight_wolf', level: 4, x: 19, y: 3, team: 'other', name: 'Blightwolf' },
        { class: 'blight_wolf', level: 3, x: 20, y: 6, team: 'other', name: 'Blightwolf' },
        { class: 'blight_wolf', level: 4, x: 21, y: 9, team: 'other', name: 'Blightwolf', hard: true },
      ],
    },
    {
      id: 'ch3-husks',
      on: { turn: 4, phase: 'other' },
      scene: `
tobias (surprised): Those aren't wolves. Those are — those were people.
yssa (sad) [Clan Wyrd-Speaker]: Husks. Our own dead, walking. Do not let them touch you.
`,
      spawn: [
        { class: 'husk', level: 3, x: 11, y: 0, team: 'other', name: 'Husk' },
        { class: 'husk', level: 3, x: 16, y: 5, team: 'other', name: 'Husk' },
      ],
    },
    {
      id: 'ch3-talk-sera',
      on: { talk: ['rowan', 'sera'] },
      scene: `
sera: Knight. You're the one leading this?
rowan: I am. Who are you?
sera: The sword the Vor hired to keep the wolves off their children. Not to kill Greywatch soldiers. Not for this price.
rowan (determined): Then don't. Help us drive the wolves off. When it's done, we talk. Nobody else has to die here.
sera (smirk): An honest man. I'd heard there were a few left. Fine. My contract was for the children, and you seem to want the same thing.
`,
      do: 'recruit sera',
    },
    {
      id: 'ch3-talk-mira',
      on: { talk: ['mira', 'sera'] },
      scene: `
mira: You! You're not Vor. Why are you fighting for them?
sera: Coin. Same as anyone.
mira (angry): Our captain doesn't want those children hurt either. Talk to him. Please.
sera: ...I'll think about it. Send your captain over, if he's brave enough.
`,
    },
  ],
  next: [{ to: 'ch4' }],
  unlocks: [{ tale: 'tale_mira', if: 'alive:mira' }],
};
