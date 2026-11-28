import type { Stats } from '../types';

const s = (hp: number, str: number, mag: number, skl: number, spd: number, lck: number, def: number, res: number): Stats => ({ hp, str, mag, skl, spd, lck, def, res });

/** A playable (recruitable) character as they join the army. */
export interface CharacterDef {
  id: string;
  name: string;
  /** Short epithet shown on the roster. */
  title: string;
  classId: string;
  level: number;
  stats: Stats;
  growths: Stats;
  items: string[];
  accessory?: string;
  skills: string[];
  /** Extra personal art on top of the class art. */
  arts?: string[];
  /** Command aura radius for leaders. */
  aura?: number;
  bio: string;
}

const list: CharacterDef[] = [
  {
    id: 'rowan', name: 'Rowan', title: 'Knight-Captain of the Greywatch', classId: 'squire', level: 1,
    stats: s(20, 6, 1, 7, 8, 6, 6, 3), growths: s(80, 50, 10, 50, 50, 45, 35, 25),
    items: ['ashford_blade', 'vulnerary'], skills: ['steadfast'], arts: ['rally'], aura: 2,
    bio: 'Twenty-two, sworn to the crown at fourteen, raised on the Greywatch wall by Brann Holt after his parents died in the Hollowford fever. Believes an oath is the only thing a person truly owns.',
  },
  {
    id: 'brann', name: 'Brann Holt', title: 'Commander of the Greywatch', classId: 'paladin', level: 6,
    stats: s(34, 13, 2, 12, 10, 7, 12, 6), growths: s(40, 20, 0, 20, 15, 20, 20, 10),
    items: ['silver_lance', 'steel_sword', 'vulnerary'], accessory: 'brann_badge', skills: ['mentor', 'old_wolf'], aura: 2,
    bio: 'Thirty years on the northern border. Gruff, kind, and tired. He has buried more of his soldiers than he can name, and he names them anyway.',
  },
  {
    id: 'mira', name: 'Mira Vance', title: 'Hollowford Huntress', classId: 'archer', level: 2,
    stats: s(18, 6, 0, 8, 7, 6, 4, 2), growths: s(65, 45, 5, 60, 55, 50, 20, 25),
    items: ['iron_bow', 'vulnerary'], skills: ['keen_eye'],
    bio: 'Rowan’s oldest friend; a miller’s daughter who can split a reed at sixty paces. Laughs loudly and often, mostly at Rowan. Her younger brother Davin vanished north a year ago.',
  },
  {
    id: 'gareth', name: 'Gareth Blackwood', title: 'The Kneeling Knight', classId: 'knight', level: 3,
    stats: s(23, 8, 0, 5, 3, 2, 12, 1), growths: s(90, 50, 0, 40, 25, 30, 55, 15),
    items: ['iron_lance', 'javelin'], skills: ['iron_vow'],
    bio: 'A devout knight of the Thornguard reserve, posted to the depot at Marrow’s Crossing as punishment for an unknown offence. Speaks of oaths the way other men speak of their mothers.',
  },
  {
    id: 'tobias', name: 'Tobias Wren', title: 'Acolyte of the Dawn Choir', classId: 'acolyte', level: 1,
    stats: s(16, 0, 4, 3, 5, 7, 1, 7), growths: s(45, 5, 55, 35, 45, 60, 15, 55),
    items: ['mend', 'vulnerary'], skills: ['miracle'],
    bio: 'Sixteen, sent north by the Choir to bless the border garrisons. Terrified of everything except the sick, whom he tends without a flinch.',
  },
  {
    id: 'corwin', name: 'Corwin Sallow', title: 'Gentleman of Fortune', classId: 'thief', level: 3,
    stats: s(17, 4, 0, 6, 11, 5, 3, 1), growths: s(60, 35, 5, 45, 65, 45, 20, 20),
    items: ['iron_sword', 'vulnerary'], skills: ['opportunist'],
    bio: 'A charming, light-fingered drifter who claims to be the disinherited son of a southern lord. The claim changes every time he tells it. It might even be true.',
  },
  {
    id: 'sera', name: 'Sera Kade', title: 'The Quiet Blade', classId: 'mercenary', level: 5,
    stats: s(22, 7, 0, 11, 12, 4, 5, 2), growths: s(70, 40, 5, 60, 60, 30, 25, 20),
    items: ['mist_edge', 'steel_sword'], skills: ['duelist'],
    bio: 'A sellsword with no past she will discuss. Moves like a cat, fights like a nightmare, and pays her debts to the copper. Once of the Silent Order, the crown’s secret knives.',
  },
  {
    id: 'yssa', name: 'Yssa Vor', title: 'Daughter of the Frostmarch', classId: 'shaman', level: 4,
    stats: s(19, 0, 7, 5, 6, 3, 3, 6), growths: s(55, 10, 60, 40, 40, 25, 25, 45),
    items: ['thorncall', 'vulnerary'], skills: ['wyrdblood'],
    bio: 'Wyrd-speaker of the Vor clan and sister to its chieftain, Kaelen. Proud, sharp-tongued, and carrying the weight of a people who are starving because the land is dying.',
  },
  {
    id: 'lyra', name: 'Lyra Fenwick', title: 'Royal Courier', classId: 'griffon_rider', level: 4,
    stats: s(19, 6, 1, 8, 11, 7, 4, 6), growths: s(55, 40, 10, 50, 60, 55, 20, 40),
    items: ['iron_lance', 'javelin'], skills: ['quick_wings'],
    bio: 'The youngest rider of the King’s Wing, and the one who flew the princess out of Highcrest on the night the king died. Talks to her griffon, Pell, more than to people.',
  },
  {
    id: 'elinor', name: 'Elinor Thornwright', title: 'Princess of Ardane', classId: 'priestess', level: 5,
    stats: s(19, 1, 7, 5, 7, 9, 3, 9), growths: s(50, 10, 60, 40, 45, 60, 15, 60),
    items: ['mend', 'glimmer'], skills: ['royal_grace'], aura: 2,
    bio: 'Only child of King Aldric IV, accused of his murder. Scholarly, stubborn, and frightened of what she found in her father’s papers: that the Covenant which keeps Ardane safe is killing it.',
  },
  {
    id: 'aurelian', name: 'Aurelian Hale', title: 'The Regent’s Son', classId: 'mage', level: 6,
    stats: s(20, 1, 9, 7, 7, 4, 3, 7), growths: s(55, 10, 65, 50, 45, 35, 20, 45),
    items: ['hale_tome', 'cinder', 'vulnerary'], skills: ['arcane_focus'],
    bio: 'Varic Hale’s only son: a brilliant, prickly scholar who wants very badly to believe his father is a good man.',
  },
  {
    id: 'odessa', name: 'Odessa Harrow', title: 'Captain of the Thornguard', classId: 'paladin', level: 8,
    stats: s(32, 12, 1, 11, 10, 6, 11, 7), growths: s(60, 45, 5, 45, 35, 30, 40, 30),
    items: ['thornguard_lance', 'steel_sword', 'vulnerary'], skills: ['charge'],
    bio: 'The Regent’s sword. Twenty years a Thornguard, unbeaten in the lists, unbending in her duty. Duty, lately, has started to ask things of her that she does not like.',
  },
  {
    id: 'fenn', name: 'Fenn', title: 'Child of the Thornwood', classId: 'songweaver', level: 3,
    stats: s(17, 3, 3, 5, 8, 10, 3, 7), growths: s(45, 25, 35, 40, 55, 70, 20, 50),
    items: ['vulnerary'], skills: [],
    bio: 'A wyrdkin of the deep forest who looks about twelve and has looked about twelve for a very long time. Hears the Wyrm dreaming, and sings back.',
  },
  {
    id: 'kaelen', name: 'Kaelen Vor', title: 'The Unbowed', classId: 'berserker', level: 10,
    stats: s(40, 16, 0, 10, 13, 5, 9, 3), growths: s(80, 55, 0, 40, 45, 25, 30, 15),
    items: ['vor_greataxe', 'hand_axe'], skills: ['unbowed'], aura: 2,
    bio: 'Chieftain of the Vor, the largest of the Frostmarch clans. Broke his oath of peace with the crown when the crown let his people starve. Has never once knelt, and says so.',
  },
  {
    id: 'hilde', name: 'Hilde Ironsong', title: 'Shieldmaiden of the Vor', classId: 'soldier', level: 8,
    stats: s(27, 9, 0, 7, 6, 4, 10, 3), growths: s(80, 45, 0, 40, 30, 35, 45, 25),
    items: ['steel_lance', 'javelin'], skills: ['shieldwall'],
    bio: 'Kaelen’s shield-sister and the Vor’s war-singer. Built like a door, sings like a bell, and has an opinion about everything.',
  },
];

export const CHARACTERS: Record<string, CharacterDef> = Object.fromEntries(list.map((c) => [c.id, c]));
export const CHARACTER_ORDER = list.map((c) => c.id);
