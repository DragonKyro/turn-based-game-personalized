import type { ChapterDef } from '@/game/types';

export const prologue: ChapterDef = {
  id: 'prologue',
  kind: 'main',
  label: 'Prologue',
  title: 'The Greywatch',
  route: 'common',
  where: { name: 'Fort Greywatch', x: 50, y: 18 },
  summary: 'Starving raiders from the Frostmarch strike the mill road below the northern wall.',
  music: 'battle',
  gold: 400,
  intro: `
@bg black
@music title
> Three hundred years ago, the Long Winter came to Ardane, and did not leave.
> Queen Isolde Thornwright went down into the dark beneath Highcrest, and came back wearing a crown of thorns.
> The winter broke. The fields bloomed. And every oath sworn in Ardane since has been one more thorn in her crown.
> Keep your oath, and the kingdom keeps you.
> Break it, and you carry the mark.
@title Prologue | The Greywatch
@bg fort_dawn
@music camp
> The Greywatch: Ardane's northern wall. The last week of autumn.
brann: Wall's still standing, then.
rowan (happy): It always is, Commander. Every morning. I check.
brann (smirk): Thirty years I've been up here, lad, and it's never once fallen down while I slept. Still. Good to have someone checking.
rowan: The king's courier is a week late.
brann: Mm. Roads are bad this time of year. Or the courier is.
brann (sad): Or the news is.
> A shout from below. Running feet on the stairs.
mira (surprised): Rowan! Commander! Smoke on the mill road. Raiders, out of the north. Six, maybe seven of them.
rowan (determined): Clansmen? This far south, this early?
mira: They went straight past the village. They're after the grain carts.
brann: Then they're hungry, not clever. Hungry is worse. Rowan, you have the field.
rowan (surprised): Me?
brann: You're the captain. I'm the old man who rides next to you and tells you you're doing it wrong. Go on.
`,
  outro: `
@bg mill_field
@music sorrow
> The last raider falls in the frost-stiff grass.
mira (sad): Rowan. Look at them.
> The grain sacks are half empty. In the nearest cart, under a horse blanket, two small children stare up at the soldiers.
rowan (sad): These aren't raiders. They're families.
brann: They're both. Hunger makes raiders out of shepherds. I've seen it before. Never this early in the year, though.
mira: The one with the beard said something, before the end. "The white rot."
brann (determined): Old clan story. A frost that kills the crops and turns the wolves mad. There's been talk of it up north for years. Nobody in Highcrest believes a word.
rowan: Do you?
brann: I believe they were starving.
brann: Get the children inside. Hot food, dry blankets. The garrison can spare that much.
rowan: And the king's courier?
brann (sad): Still late.
do: journal Starving raiders from the Frostmarch struck the mill road. Their chief spoke of "the white rot."
`,
  map: {
    name: 'The Mill Road',
    biome: 'autumn',
    rows: [
      '#######G########',
      '..F...r.....TT^^',
      '......r..V..TT^^',
      'TT....r.......h^',
      'TTh...r.,.....~~',
      'T.....rrrrr..~~.',
      '..T.......r.~~..',
      '.TTT..h...r.~...',
      'TTT.......r~~..T',
      'T^h...,...r~...T',
      '^^TT......r~..TT',
      '^^^TT.....r~.TTT',
    ],
  },
  objective: { type: 'rout' },
  deploy: { max: 3, tiles: [[6, 1], [7, 1], [5, 1]], forced: ['rowan', 'brann', 'mira'] },
  units: [
    { class: 'brigand', level: 1, x: 4, y: 8, name: 'Raider' },
    { class: 'brigand', level: 1, x: 7, y: 9, name: 'Raider' },
    { class: 'archer', level: 1, x: 1, y: 7, name: 'Raider Bowman', ai: { mode: 'guard' } },
    { class: 'clansman', level: 2, x: 5, y: 10, name: 'Raider' },
    {
      class: 'clansman', level: 3, x: 3, y: 11, name: 'Orm', tag: 'orm', cast: 'orm', items: ['iron_axe', 'vulnerary'], drops: true,
      ai: { mode: 'guard' }, aura: 0,
      quote: 'Southlanders. Good. You have food. We have axes. Shall we trade?',
      death: 'Tell your king... the white rot... it is coming south...',
    },
  ],
  events: [
    {
      id: 'pro-tips',
      on: { start: true },
      scene: `
> Click a unit to see where it can move (blue) and attack (red). Click a blue tile to move there, then choose an action.
> Swords beat axes, axes beat lances, lances beat swords. Bows strike from two tiles away, but can't hit back up close.
> Forests give +20 avoid. Rowan's Command aura gives allies within 2 tiles +10 hit and +10 avoid.
> If Rowan falls, the battle is lost.
`,
    },
    {
      id: 'pro-turn2',
      on: { turn: 2 },
      scene: `
brann: A word, Captain. I'm strong, but I'm old and I'm not getting stronger. Let the young ones take the kills.
brann (smirk): And stand them near me. Mentor: anyone within two tiles of me learns half again as fast.
mira: The mill at the top of the road is still standing. Someone should check on the miller — he might have supplies for us.
> Move a unit onto a village and choose Visit.
`,
    },
    {
      id: 'pro-mill',
      on: { visit: [9, 2] },
      scene: `
villager [Miller Hob]: Captain! Thank the Thorn. They didn't even stop here, did they — went straight for the carts.
villager [Miller Hob]: Here. My wife's salve. It's done more good than any priest I've met.
`,
      reward: { item: 'vulnerary' },
    },
  ],
  next: [{ to: 'ch1' }],
};
