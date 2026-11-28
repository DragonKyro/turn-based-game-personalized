// Endings: the first whose condition holds is shown when the campaign reaches 'ending'.
// Until Acts II–III are playable, the campaign stops at the end of the written chapters
// with an "act end" card that reflects the route chosen.

export interface EndingDef {
  id: string;
  title: string;
  if?: string;
  script: string;
}

export const ENDINGS: EndingDef[] = [
  {
    id: 'act_end_crown',
    title: 'To Be Continued — The Iron Oath',
    if: 'route:crown',
    script: `
@bg road_south
@music sorrow
> That night Sir Rowan Ashford, Oathknight of Ardane, stands on the walls of Highcrest with Isolde's sword at his hip and the whole white city swearing beneath him.
> Somewhere far to the west, a griffon carries a princess toward the Thornwood.
> His oath holds. It always holds.
> He is no longer sure that is the same thing as being right.
> Act II continues on the Crown route: the Siege of Vorhold, Sallowmere Abbey, and the Princess on Trial.
`,
  },
  {
    id: 'act_end_thorn',
    title: 'To Be Continued — The Broken Oath',
    if: 'route:thorn',
    script: `
@bg road_forest
@music sorrow
> That night, under the great tree at the heart of the Thornwood, Fenn sings, and for the first time since the Greywatch the thorn-brand on Rowan's hand stops hurting.
> Far beneath them, something enormous turns over in its sleep.
> Three Thornspires. Three anchors. One oathbreaker, and a princess who wants to set a monster free.
> Act II continues on the Thorn route: the Clanmoot, the Drowned Shrine, and Odessa's Pursuit.
`,
  },
  {
    id: 'act_end',
    title: 'To Be Continued',
    script: `
@bg black
> The story continues in Act II.
`,
  },
];
