import type { ChapterDef } from '@/game/types';

export const ch4: ChapterDef = {
  id: 'ch4',
  kind: 'main',
  label: 'Chapter 4',
  title: 'The Fugitive Princess',
  route: 'common',
  where: { name: 'Ashwood Chapel', x: 33, y: 37 },
  summary: "A royal griffon falls out of a storm into the Ashwood, carrying the princess accused of her father's murder — and the Regent's knights are close behind.",
  music: 'battle',
  gold: 900,
  intro: `
@bg forest
@music tension
> Four days later. A storm comes off the mountains, and on the wind, a scream that isn't human.
lyra [Rider] (hurt): Down, Pell, down — gently — oh, Thorn, your wing—
> Something enormous crashes through the canopy of the Ashwood and does not get up.
mira (surprised): That was a griffon. Rowan, a royal griffon. Look at the harness — that's the King's Wing.
@bg chapel
> In the ruined chapel at the heart of the wood, a woman in a torn riding cloak kneels over a wounded griffon, a staff glowing in her hands. A girl in courier's leathers stands guard with a lance she can barely lift.
elinor [Hooded Woman]: Hold still, Pell. It's only a scratch. It's only a very large scratch.
lyra [Rider]: My lady, there are riders behind us. Thornguard. A lot of them.
rowan (surprised): Who are you?
lyra [Rider] (angry): Stay back! I'm a royal courier and I'll — I'll courier you!
elinor [Hooded Woman]: Lyra. It's all right.
> The hood comes down. Every soldier of the Greywatch has seen that face, on the new coins.
gareth (surprised): Princess Elinor.
elinor (determined): I didn't kill my father. I know what they're saying. I didn't. And in about ten minutes Dame Odessa Harrow is going to come through those trees with forty knights and drag me back to Highcrest to hang for it.
brann: Then we have ten minutes to decide what we are.
rowan: I'm sworn to the crown. And she's — the crown is—
brann (determined): She's a girl alone in a wood with a hurt animal. Whatever's true, it won't be settled by Odessa Harrow's lance in the next hour. We hold this chapel till dark. Then we talk.
rowan: That's not your call, Commander.
brann (smirk): No. It's yours. So call it.
rowan (determined): ...We hold till dark.
`,
  outro: `
@bg camp_night
@music camp
> Dusk. Odessa's horns sound the recall, and the Thornguard melt back into the trees.
if spoke_odessa -> spoke
-> fire
= spoke
> Before she goes, Odessa Harrow turns in her saddle, finds Rowan across the clearing, and inclines her head. One soldier to another.
= fire
> That night, around a fire they don't dare make too large, the princess tells them everything.
elinor: My father was a scholar before he was a king. He read everything. Last spring he found Queen Isolde's own journals, sealed in the vaults beneath the palace.
elinor: The Covenant isn't a blessing. It's a chain. Isolde bound something under the earth — the Deep Wyrm, Morvaun — and Oathfire is what she draws out of it. Every oath sworn in Ardane keeps the chain tight.
tobias (surprised): That's — that's heresy, Highness.
elinor (sad): It's in her handwriting, Tobias. And the white rot in the north — the journals describe it exactly. It's what happens when the Wyrm begins to die.
if alive:yssa -> yssa
-> king
= yssa
yssa (determined): The wyrd-speakers have said so for twenty years. Nobody south of the wall would listen.
elinor (sad): I'm listening now. I'm sorry it took a princess to make anyone hear it.
= king
elinor (determined): My father meant to break the Covenant. Let the Wyrm wake and heal, and the land with it. He was going to announce it at the Midwinter council.
elinor (sad): He died eleven days before Midwinter. I found him. There was a priest of the Dawn Choir in the corridor, walking away. And before the body was cold, Lord Varic had declared that I'd done it.
brann (determined): So the Regent is either a murderer, or covering for one.
gareth (sad): Or mistaken.
brann: Gareth, I've been alive fifty-six years. I have never once seen a man "mistaken" onto a throne.
elinor: I'm going west, to the Thornwood, where the wyrdkin live. The journals say they remember the time before the chain. If there's a way to free the Wyrm without destroying Ardane, they'll know it.
rowan: And until then?
elinor (smirk): Until then, I'd very much like not to be hanged.
lyra (happy): And Pell would like not to be hanged either. I'm staying with her. With both of them. Sir.
do: journal Princess Elinor told them the Covenant is a chain on the Deep Wyrm, and the blight is its death.
`,
  map: {
    name: 'The Ashwood',
    biome: 'forest',
    rows: [
      'TTTT..TT....TTT..TTT',
      'TT....T..TT...T....T',
      'T..TT....TT..TT..TTT',
      '..TTT..x.....T...TT.',
      'T....TT..x__x..T....',
      'TT...T..x____x..TT.T',
      'T.......x_|__x....TT',
      '..TT....x____x..T...',
      '.TTT..T..x__x....TT.',
      'T.......T.....T....T',
      'TT..TT.....TT...TTTT',
      'T..TTT..r.....TT...T',
      '..TT....r..TT.....TT',
      'TT.....r..TTT..TTTTT',
      'TTTT..r......TTTTTTT',
    ],
  },
  objective: { type: 'survive', turns: 8 },
  loseText: 'Elinor falls',
  bonus: [{ id: 'nolosses', text: 'Nobody falls', check: 'nolosses', reward: { item: 'might_tonic' } }],
  deploy: { max: 7, tiles: [[6, 14], [7, 13], [5, 14], [8, 12], [7, 12], [6, 13], [8, 11]], forced: ['rowan'] },
  joins: [
    { char: 'elinor', x: 11, y: 6, vital: true },
    { char: 'lyra', x: 9, y: 6 },
  ],
  units: [
    {
      class: 'knight', level: 5, x: 8, y: 1, name: 'Lieutenant Brask', cast: 'brask', tag: 'brask', items: ['steel_lance', 'javelin'], ai: { mode: 'charge', wakeTurn: 2 }, bonus: { hp: 3 },
      quote: 'Stand aside, border-men. The Regent wants the girl, not you. Not yet.',
      death: 'The Regent... will hear of this...',
    },
    { class: 'knight', level: 3, x: 4, y: 1, name: 'Thornguard Knight', ai: { mode: 'charge', wakeTurn: 2 } },
    { class: 'soldier', level: 3, x: 11, y: 0, name: 'Thornguard Pikeman', ai: { mode: 'charge' } },
    { class: 'soldier', level: 3, x: 16, y: 1, name: 'Thornguard Pikeman', ai: { mode: 'charge' } },
    { class: 'cavalier', level: 4, x: 16, y: 3, name: 'Thornguard Rider', ai: { mode: 'charge', wakeTurn: 2 } },
    { class: 'archer', level: 3, x: 1, y: 3, name: 'Thornguard Archer', ai: { mode: 'charge' } },
    { class: 'acolyte', level: 3, x: 12, y: 1, name: 'Choir Sister', ai: { mode: 'healer' } },
    { class: 'mage', level: 3, x: 3, y: 0, name: 'Choir Purifier', items: ['glimmer'], ai: { mode: 'charge', wakeTurn: 2 } },
    { class: 'knight', level: 4, x: 14, y: 3, name: 'Thornguard Knight', ai: { mode: 'charge', wakeTurn: 3 }, hard: true },
    {
      char: 'odessa', team: 'enemy', x: 10, y: 0, tag: 'odessa', retreats: true, ai: { mode: 'guard', wakeTurn: 4 },
      quote: 'I do not enjoy this, Greywatch. Lay down your arms and I will see you are not hanged with her.',
      death: 'Enough. You fight well, for traitors. We will meet again.',
    },
  ],
  events: [
    {
      id: 'ch4-start',
      on: { start: true },
      scene: `
> Hold out until the end of turn 8. If Elinor falls, the battle is lost.
> Lyra rides a griffon: she flies over forest and ruins, but arrows hit her for double might. Elinor heals with her staff.
`,
    },
    {
      id: 'ch4-odessa',
      on: { turn: 4, phase: 'enemy' },
      scene: `
odessa: Princess Elinor Thornwright! By order of the Lord Regent, you are under arrest for the murder of King Aldric.
elinor (angry): Odessa. You taught me to ride. You held me up on my first pony.
odessa (sad): I did, Highness. And I will bring you home on a horse, not across one, if you'll let me.
`,
    },
    {
      id: 'ch4-yssa',
      on: { turn: 3, phase: 'player' },
      if: 'yssa_freed',
      scene: `
yssa: Cousin! The Vor pay their debts. I followed you south — I heard horns.
rowan (surprised): Yssa?
yssa (smirk): Do not look so pleased. It is unbecoming in a knight. Where do you want me?
`,
      spawn: [{ char: 'yssa', team: 'player', x: 0, y: 9 }],
    },
    {
      id: 'ch4-reinforce1',
      on: { turn: 5, phase: 'enemy' },
      spawn: [
        { class: 'cavalier', level: 4, x: 19, y: 3, name: 'Thornguard Rider' },
        { class: 'cavalier', level: 4, x: 19, y: 4, name: 'Thornguard Rider' },
      ],
    },
    {
      id: 'ch4-reinforce2',
      on: { turn: 6, phase: 'enemy' },
      scene: `
> More riders, from the west. Dusk is still two hours off.
`,
      spawn: [
        { class: 'soldier', level: 4, x: 0, y: 3, name: 'Thornguard Pikeman' },
        { class: 'archer', level: 4, x: 0, y: 5, name: 'Thornguard Archer' },
        { class: 'soldier', level: 4, x: 0, y: 4, name: 'Thornguard Pikeman', hard: true },
      ],
    },
    {
      id: 'ch4-talk-odessa',
      on: { talk: ['rowan', 'odessa'] },
      scene: `
rowan: Dame Odessa. Rowan Ashford, captain of the Greywatch.
odessa: I know who you are. Brann Holt's boy. He taught you to hold a sword like a shovel, I see.
rowan (determined): He taught me to keep my oaths. I'm trying. I swore to protect the heir. You did too, once.
odessa (sad): I swore to protect the crown. The Regent wears it now.
rowan: He holds it. That isn't the same thing. You know it isn't.
odessa: ...You have a very honest face, Captain. That will get you killed in Highcrest.
odessa (determined): I will do my duty until sundown. But I will remember that you asked me as a knight, and not as a rebel.
`,
      do: 'set spoke_odessa; trust crown +1',
    },
    {
      id: 'ch4-talk-elinor-lyra',
      on: { talk: ['elinor', 'lyra'] },
      scene: `
elinor: Lyra, you're shaking.
lyra (sad): Pell's hurt and there are forty knights and I've never — I'm a courier, Highness. I carry letters.
elinor (happy): You carried me. Out of a window, three hundred feet up, in the dark. I think you can carry a lance for an hour.
lyra (determined): ...For an hour. Yes. Right. Pell, did you hear that? An hour.
`,
      do: 'support elinor lyra +6',
    },
  ],
  next: [{ to: 'ch5' }],
  unlocks: [{ tale: 'tale_sera', if: 'alive:sera' }],
};
