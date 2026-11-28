import type { ChapterDef } from '@/game/types';

export const ch6: ChapterDef = {
  id: 'ch6',
  kind: 'main',
  label: 'Chapter 6',
  title: 'The Oath at Greywatch',
  route: 'common',
  where: { name: 'Fort Greywatch', x: 50, y: 18 },
  summary: 'Night inside the Greywatch. The Choir comes for the princess with fire and Oathfire — and at dawn, Rowan must choose what his oath is worth.',
  music: 'boss',
  gold: 1200,
  intro: `
@bg fort_night
@music tension
> That night the Greywatch is very quiet. Aurelian Hale has taken rooms in the gatehouse. Malcor's inquisitors have taken the stables, and the chapel bell, and the courtyard well.
tobias (sad): I went to say evening prayers in the chapel. They've barred it. From the outside. Sir — the princess is in there.
gareth (angry): Barred? On whose authority?
tobias: They said, "the Dawn's."
mira: Rowan. The inquisitors in the courtyard are lighting torches. Lots of torches.
rowan (determined): Wake the garrison. Quietly. Nobody sets fire to my chapel.
if alive:brann -> brann
-> go
= brann
brann (hurt): Help me up. No — help me up, I said. I've got one more fight in me, and I'm choosing this one.
= go
@bg castle_hall
@music boss
`,
  outro: `
@bg fort_night
@music sorrow
> Malcor Venn flees into the dark, bleeding and cursing in the old Choir tongue. He leaves eleven dead inquisitors behind, and the chapel door split in two.
aurelian: Captain Ashford, I presume. Aurelian Hale.
rowan: Hale. The Regent's son.
aurelian (sad): Yes. I know what that's worth to you tonight. I came north with Malcor under my father's seal to bring the princess home for a fair trial. Not this. I swear to you, not this.
elinor (angry): A fair trial. In the Cathedral of the Dawn Choir, judged by the people who murdered my father.
aurelian (surprised): You don't know that.
elinor: I saw a Choir priest outside his door, Aurelian. We used to argue history in that library for hours. Look at me and tell me I'm lying.
aurelian (sad): ...I can't. I don't know what's true any more. But I know my father. He's hard. He isn't wicked.
aurelian (determined): Captain. His offer, in his own words: bring the princess to Highcrest and she'll be judged by the full council, not by the Choir. The Greywatch will be rebuilt at the crown's expense, and you'll command it, with a knight's chain.
elinor: And my offer, Rowan, is a cold road west and probably a noose at the end of it. Come with me to the Thornwood. Help me find the truth about the Wyrm, before the blight eats the north.
if alive:brann -> brann
-> others
= brann
brann (sad): Don't look at me, lad. I won't make this one for you. Whatever you choose, I'll be beside you, telling you you're doing it wrong.
= others
gareth (determined): Captain. An oath means nothing if you only keep it when it's easy.
mira: And it means nothing if you keep it when it's wrong. Sorry, Gareth.
@clear
> The whole garrison has gathered in the courtyard. Every soldier of the Greywatch is watching their captain.
? Rowan swore his oath to the throne of Ardane. Its heir stands in front of him, accused of murder. Its steward has sent his son with an offer.
* "My oath is to the throne. We go to Highcrest, and the truth will be found there." :: route crown; trust crown +3; journal Rowan kept his oath, and rode for Highcrest under the Regent's banner. -> crown
* "An oath to a lie is no oath. I'm with you, Princess." :: route thorn; trust thorn +3; journal Rowan broke his oath before the whole Greywatch, and the thorn-brand burned his hand. -> thorn
= crown
rowan (determined): My oath is to the throne. I won't break it on a suspicion — not even yours, Highness. We go to Highcrest. If you're innocent, I'll stand beside you in that council chamber and say so.
elinor (sad): I believe you would. That's the worst part.
> In the grey hour before dawn, a griffon lifts off from the Greywatch wall with two riders, and turns west. Nobody raises the alarm. Rowan watches it go until it's gone.
do: leave elinor; leave lyra; join aurelian
if alive:yssa -> crown_yssa
-> crown_end
= crown_yssa
yssa: I go with the princess, cousin. Highcrest has a cell with my name on it. Watch your back among your own kind.
do: leave yssa
= crown_end
aurelian (happy): Thank you, Captain. You won't regret this.
mira (sad): I hope he's right.
-> end
= thorn
rowan (determined): An oath to a lie is no oath. I swore to protect Ardane — its people and its heir. Not the man who stole her throne. I'm with you, Princess.
@fx flash
> He speaks the old words of unswearing in front of the whole garrison. The oath-light on his skin turns black, and the thorn-brand sears itself across the back of his hand.
rowan (hurt): Ah. That's... worse than they say.
elinor (sad): Rowan—
rowan (smirk): Don't. I chose it.
aurelian (sad): Then I'm sorry, Captain. My father will name you traitor by morning. I'll try to make him wait until noon.
if support:rowan-gareth>=1 | asked_seal -> gareth_stays
gareth (sad): I can't follow you, Captain. My oath is all I am. Forgive me — and be careful.
do: leave gareth
-> thorn_end
= gareth_stays
gareth (determined): I swore to protect the realm. I think you still do. I will come — and pray for both of us.
= thorn_end
mira (happy): Well. I always said you'd end up an outlaw.
`,
  map: {
    name: 'Fort Greywatch',
    biome: 'night',
    rows: [
      '####################',
      '#_____#__cSc__#____#',
      '#_|_|_#__ccc__#_|_|#',
      '#_____#|_ccc_|#____#',
      '#_____#__ccc__#____#',
      '###_####_ccc_###_###',
      '#........rr........#',
      '#..|.....rr.....|..#',
      '#..F.....rr.....F..#',
      '#........rr.........',
      '#..T.....rr.....T..#',
      '#..x.....rr.....x..#',
      '#........rr........#',
      '#########GG#########',
      'TT.......rr.......TT',
      'TTT......rr......TTT',
    ],
  },
  objective: { type: 'boss' },
  loseText: 'Elinor falls',
  deploy: { max: 9, tiles: [[9, 4], [10, 4], [8, 4], [11, 4], [9, 3], [10, 3], [8, 2], [11, 2], [10, 2]], forced: ['rowan'] },
  joins: [{ char: 'elinor', x: 3, y: 2, vital: true }],
  units: [
    {
      class: 'inquisitor', level: 5, x: 9, y: 13, name: 'Inquisitor Malcor', cast: 'malcor', tag: 'malcor', boss: true, retreats: true, items: ['radiance', 'mend'], ai: { mode: 'boss' }, bonus: { hp: 6, def: 2 }, aura: 2, skills: ['command'],
      quote: 'Border-dog. You barked at the wrong master. Kneel, and the Dawn may yet forgive you.',
      death: 'No — no! The Archbishop will hear of this! You are all ash, all of you!',
    },
    { class: 'soldier', level: 5, x: 4, y: 6, name: 'Choir Templar', items: ['steel_lance'] },
    { class: 'soldier', level: 5, x: 3, y: 4, name: 'Choir Templar', ai: { mode: 'charge', focus: 'elinor' } },
    { class: 'mage', level: 4, x: 2, y: 9, name: 'Choir Purifier', items: ['cinder'] },
    { class: 'soldier', level: 4, x: 15, y: 6, name: 'Choir Templar' },
    { class: 'archer', level: 4, x: 17, y: 9, name: 'Choir Archer' },
    { class: 'mage', level: 4, x: 14, y: 11, name: 'Choir Purifier', items: ['glimmer'] },
    { class: 'acolyte', level: 4, x: 10, y: 12, name: 'Choir Sister', ai: { mode: 'healer' } },
    { class: 'soldier', level: 5, x: 16, y: 2, name: 'Choir Templar', ai: { mode: 'charge' } },
    { class: 'thief', level: 4, x: 17, y: 1, name: 'Choir Agent', items: ['iron_sword'] },
    { class: 'knight', level: 4, x: 8, y: 12, name: 'Choir Warden', ai: { mode: 'guard', aggro: 3 } },
    { class: 'archer', level: 4, x: 11, y: 12, name: 'Choir Archer', ai: { mode: 'guard', aggro: 4 } },
    { class: 'mage', level: 5, x: 1, y: 11, name: 'Choir Purifier', items: ['cinder'], hard: true },
  ],
  events: [
    {
      id: 'ch6-start',
      on: { start: true },
      scene: `
malcor: The heretic princess is in the chapel. Bring her to me. Kill anyone wearing Greywatch grey.
elinor (determined) : Rowan! They've broken the bar — I'm coming out. I can heal from the doorway.
> Defeat Inquisitor Malcor at the gate. Elinor must not fall. Malcor's command aura sharpens every inquisitor near him.
`,
    },
    {
      id: 'ch6-breach',
      on: { turn: 2, phase: 'enemy' },
      scene: `
> Axes on the east postern. The wall gives.
`,
      spawn: [
        { class: 'soldier', level: 5, x: 19, y: 9, name: 'Choir Templar' },
        { class: 'fighter', level: 5, x: 19, y: 9, name: 'Choir Zealot' },
      ],
    },
    {
      id: 'ch6-aurelian',
      on: { turn: 3, phase: 'ally' },
      scene: `
aurelian (angry): Malcor! What is the meaning of this? My father's seal is on that princess's safe-conduct, not her death warrant!
malcor (smirk): Your father's seal is wax, boy. The Archbishop's word is the Dawn. Stand aside.
aurelian (determined): I don't think I will. Thornguard — to me! Arrest the inquisitor!
`,
      spawn: [
        { char: 'aurelian', team: 'ally', x: 9, y: 15, tag: 'aurelian' },
        { class: 'knight', level: 5, team: 'ally', x: 8, y: 15, name: 'Thornguard Knight' },
        { class: 'cavalier', level: 5, team: 'ally', x: 10, y: 15, name: 'Thornguard Rider' },
      ],
    },
    {
      id: 'ch6-reinforce',
      on: { turn: 5, phase: 'enemy' },
      spawn: [
        { class: 'soldier', level: 5, x: 19, y: 9, name: 'Choir Templar' },
        { class: 'mage', level: 5, x: 19, y: 9, name: 'Choir Purifier', items: ['cinder'] },
      ],
    },
    {
      id: 'ch6-talk-aurelian',
      on: { talk: ['rowan', 'aurelian'] },
      scene: `
aurelian: Captain. I had no idea. I swear it.
rowan: You're here now. Can you fight?
aurelian (smirk): I'm a Hale. We're terrible at most things, but we can all set people on fire.
`,
    },
  ],
  next: [
    { if: 'route:crown', to: 'ch7c' },
    { if: 'route:thorn', to: 'ch7t' },
  ],
};
