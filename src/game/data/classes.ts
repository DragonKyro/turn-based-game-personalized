import type { ClassDef, Stats } from '../types';

const s = (hp: number, str: number, mag: number, skl: number, spd: number, lck: number, def: number, res: number): Stats => ({ hp, str, mag, skl, spd, lck, def, res });

const CAP1 = s(40, 20, 20, 20, 20, 30, 20, 20);
const CAP2 = s(60, 27, 27, 28, 28, 30, 27, 27);
const cap = (base: Stats, d: Partial<Stats>): Stats => ({ ...base, ...d });

const list: ClassDef[] = [
  // ───────────── Tier 1 ─────────────
  {
    id: 'squire', name: 'Squire', tier: 1, moveType: 'foot', mov: 5, con: 7,
    base: s(18, 5, 1, 6, 7, 5, 5, 2), caps: CAP1, growth: s(10, 5, 0, 10, 10, 5, 5, 5),
    weapons: { sword: 'C' }, skills: ['command'], art: 'oathstrike', promotes: ['oathknight', 'thornblade'],
    tags: [], sprite: { body: 'foot', head: 'hair', weapon: 'sword', cape: true },
    desc: 'A sworn sword of the Greywatch. Leads from the front; allies near a commander fight sharper.',
  },
  {
    id: 'mercenary', name: 'Mercenary', tier: 1, moveType: 'foot', mov: 5, con: 8,
    base: s(18, 5, 0, 8, 8, 2, 4, 0), caps: CAP1, growth: s(10, 5, 0, 10, 10, 0, 0, 0),
    weapons: { sword: 'B' }, skills: [], art: 'wrath_strike', promotes: ['hero', 'swordmaster'],
    tags: [], sprite: { body: 'foot', head: 'hair', weapon: 'sword' },
    desc: 'A blade for hire. Quick, precise and unsentimental.',
  },
  {
    id: 'soldier', name: 'Soldier', tier: 1, moveType: 'foot', mov: 5, con: 8,
    base: s(20, 6, 0, 3, 3, 0, 6, 0), caps: CAP1, growth: s(15, 10, 0, 5, 0, 0, 10, 0),
    weapons: { lance: 'C' }, skills: [], art: 'tempest_lance', promotes: ['halberdier', 'sentinel'],
    tags: [], sprite: { body: 'foot', head: 'helm', weapon: 'lance' },
    desc: 'A levied spearman. Sturdy, cheap, and dangerous in a line.',
  },
  {
    id: 'fighter', name: 'Fighter', tier: 1, moveType: 'foot', mov: 5, con: 10,
    base: s(22, 7, 0, 2, 4, 0, 3, 0), caps: CAP1, growth: s(20, 15, 0, 0, 5, 0, 0, 0),
    weapons: { axe: 'C' }, skills: [], art: 'smash', promotes: ['warrior', 'berserker'],
    tags: [], sprite: { body: 'foot', head: 'bandana', weapon: 'axe' },
    desc: 'Big arms, big axe. Hits hard, misses often.',
  },
  {
    id: 'brigand', name: 'Brigand', tier: 1, moveType: 'highland', mov: 5, con: 10,
    base: s(21, 6, 0, 1, 4, 0, 3, 0), caps: CAP1, growth: s(20, 15, 0, 0, 5, 0, 0, 0),
    weapons: { axe: 'C' }, skills: [], art: 'smash', promotes: ['berserker'],
    tags: [], sprite: { body: 'foot', head: 'bandana', weapon: 'axe' },
    desc: 'Hill-raider. Crosses mountains as easily as roads.',
  },
  {
    id: 'clansman', name: 'Clansman', tier: 1, moveType: 'highland', mov: 5, con: 9,
    base: s(20, 6, 0, 4, 5, 1, 4, 1), caps: CAP1, growth: s(15, 10, 0, 5, 5, 0, 5, 0),
    weapons: { axe: 'C', lance: 'D' }, skills: [], art: 'smash', promotes: ['berserker', 'warrior'],
    tags: [], sprite: { body: 'foot', head: 'fur', weapon: 'axe' },
    desc: 'A warrior of the Frostmarch clans, at home in snow and stone.',
  },
  {
    id: 'archer', name: 'Archer', tier: 1, moveType: 'foot', mov: 5, con: 7,
    base: s(17, 5, 0, 6, 5, 0, 3, 1), caps: CAP1, growth: s(5, 5, 0, 15, 5, 5, 0, 0),
    weapons: { bow: 'C' }, skills: [], art: 'curved_shot', promotes: ['sniper', 'ranger'],
    tags: [], sprite: { body: 'foot', head: 'hood', weapon: 'bow' },
    desc: 'Strikes from two tiles away. Deadly against fliers, helpless up close.',
  },
  {
    id: 'knight', name: 'Knight', tier: 1, moveType: 'armor', mov: 4, con: 12,
    base: s(20, 7, 0, 3, 1, 0, 10, 1), caps: cap(CAP1, { def: 25, spd: 15 }), growth: s(15, 10, 0, 5, -5, 0, 15, 0),
    weapons: { lance: 'C' }, skills: [], art: 'brace', promotes: ['general', 'bastion'],
    tags: ['armored'], sprite: { body: 'armor', head: 'greathelm', weapon: 'lance' },
    desc: 'A wall of steel. Slow, and weak to magic and hammers.',
  },
  {
    id: 'cavalier', name: 'Cavalier', tier: 1, moveType: 'horse', mov: 7, con: 9,
    base: s(20, 6, 0, 5, 6, 0, 6, 1), caps: CAP1, growth: s(10, 5, 0, 5, 5, 0, 5, 0),
    weapons: { sword: 'D', lance: 'C' }, skills: ['canto'], art: 'lance_charge', promotes: ['paladin', 'great_knight'],
    tags: ['mounted'], sprite: { body: 'horse', head: 'helm', weapon: 'lance' },
    desc: 'A mounted knight. Moves again after acting (Canto).',
  },
  {
    id: 'griffon_rider', name: 'Griffon Rider', tier: 1, moveType: 'flier', mov: 7, con: 6,
    base: s(17, 4, 1, 6, 8, 3, 3, 5), caps: CAP1, growth: s(0, 0, 0, 5, 15, 5, 0, 10),
    weapons: { lance: 'C' }, skills: ['canto'], art: 'dive', promotes: ['griffon_knight', 'skywarden'],
    tags: ['flying', 'mounted'], sprite: { body: 'griffon', head: 'hair', weapon: 'lance' },
    desc: 'Rides a griffon over any terrain. Arrows bring it down hard.',
  },
  {
    id: 'mage', name: 'Mage', tier: 1, moveType: 'foot', mov: 5, con: 5,
    base: s(16, 0, 5, 3, 4, 0, 2, 4), caps: CAP1, growth: s(0, 0, 15, 5, 5, 0, 0, 10),
    weapons: { tome: 'C' }, skills: [], art: 'overcharge', promotes: ['sage', 'spellblade'],
    tags: [], sprite: { body: 'robe', head: 'hair', weapon: 'tome' },
    desc: 'Wields elemental tomes. Strikes at Resistance from 1–2 tiles.',
  },
  {
    id: 'acolyte', name: 'Acolyte', tier: 1, moveType: 'foot', mov: 5, con: 5,
    base: s(16, 0, 3, 2, 4, 4, 1, 6), caps: CAP1, growth: s(0, 0, 10, 0, 5, 5, 0, 15),
    weapons: { staff: 'C' }, skills: [], art: 'mend_all', promotes: ['bishop', 'warpriest'],
    tags: [], sprite: { body: 'robe', head: 'hood', weapon: 'staff' },
    desc: 'A healer of the Dawn Choir. Cannot fight, but keeps everyone else fighting.',
  },
  {
    id: 'thief', name: 'Thief', tier: 1, moveType: 'foot', mov: 6, con: 6,
    base: s(16, 3, 0, 3, 9, 0, 2, 0), caps: CAP1, growth: s(0, 0, 0, 10, 20, 10, 0, 0),
    weapons: { sword: 'D' }, skills: ['lockpick', 'steal'], art: 'swift_strikes', promotes: ['assassin', 'rogue'],
    tags: [], sprite: { body: 'foot', head: 'hood', weapon: 'dagger' },
    desc: 'Opens chests without keys and steals from slower foes.',
  },
  {
    id: 'shaman', name: 'Shaman', tier: 1, moveType: 'foot', mov: 5, con: 6,
    base: s(17, 0, 4, 2, 3, 0, 3, 4), caps: CAP1, growth: s(5, 0, 15, 5, 0, 0, 5, 5),
    weapons: { hex: 'C' }, skills: [], art: 'overcharge', promotes: ['hexer', 'druid'],
    tags: [], sprite: { body: 'robe', head: 'fur', weapon: 'tome' },
    desc: 'Speaks to the old wyrd of the north. Hex magic saps the target.',
  },
  {
    id: 'songweaver', name: 'Songweaver', tier: 1, moveType: 'foot', mov: 5, con: 5,
    base: s(16, 2, 2, 3, 6, 6, 2, 4), caps: CAP1, growth: s(0, 0, 0, 0, 10, 15, 0, 10),
    weapons: { sword: 'E' }, skills: ['song'], promotes: ['wyrdsinger'],
    tags: [], sprite: { body: 'robe', head: 'hair', weapon: 'none' },
    desc: 'Sings an ally back into action: they may move again this turn.',
  },
  {
    id: 'priestess', name: 'Thorn Priestess', tier: 1, moveType: 'foot', mov: 5, con: 5,
    base: s(17, 1, 5, 4, 6, 7, 2, 7), caps: CAP1, growth: s(0, 0, 15, 5, 5, 10, 0, 15),
    weapons: { staff: 'B', light: 'D' }, skills: ['thornward'], art: 'mend_all', promotes: ['thorn_sovereign'],
    tags: [], sprite: { body: 'robe', head: 'circlet', weapon: 'staff' },
    desc: 'Heir of House Thornwright. Her ward hardens allies against magic.',
  },
  {
    id: 'villager', name: 'Villager', tier: 1, moveType: 'foot', mov: 4, con: 5,
    base: s(14, 1, 0, 1, 2, 2, 1, 1), caps: CAP1, growth: s(0, 0, 0, 0, 0, 0, 0, 0),
    weapons: {}, skills: [], tags: [], sprite: { body: 'foot', head: 'hood', weapon: 'none' },
    desc: 'Ordinary folk caught in the fighting. Protect them.',
  },
  // Monsters of the blight.
  {
    id: 'blight_wolf', name: 'Blightwolf', tier: 1, moveType: 'beast', mov: 6, con: 8,
    base: s(18, 6, 0, 3, 8, 0, 3, 1), caps: CAP1, growth: s(20, 10, 0, 5, 10, 0, 5, 0),
    weapons: { fang: 'C' }, skills: [], art: 'rend', tags: ['monster'], sprite: { body: 'wolf' },
    desc: 'A wolf rotted through with the white blight. Fast, hungry, mindless.',
  },
  {
    id: 'husk', name: 'Husk', tier: 1, moveType: 'foot', mov: 4, con: 10,
    base: s(24, 7, 0, 1, 2, 0, 4, 0), caps: CAP1, growth: s(25, 10, 0, 0, 0, 0, 5, 0),
    weapons: { fang: 'C' }, skills: [], tags: ['monster'], sprite: { body: 'husk' },
    desc: 'What the blight leaves of a person. Slow, but it does not stop.',
  },
  {
    id: 'wraith', name: 'Blightwraith', tier: 1, moveType: 'flier', mov: 5, con: 4,
    base: s(18, 0, 6, 4, 6, 0, 1, 7), caps: CAP1, growth: s(10, 0, 10, 5, 5, 0, 0, 10),
    weapons: { hex: 'C' }, skills: [], tags: ['monster'], sprite: { body: 'wraith' },
    desc: 'A drifting shade of rot and frost. Physical blows land true; magic slides off.',
  },

  // ───────────── Tier 2 ─────────────
  {
    id: 'oathknight', name: 'Oathknight', tier: 2, moveType: 'horse', mov: 7, con: 10, route: 'crown',
    base: s(24, 8, 2, 9, 9, 6, 9, 5), caps: CAP2, growth: s(10, 5, 0, 10, 5, 5, 10, 5),
    weapons: { sword: 'S', lance: 'B' }, skills: ['command', 'canto', 'aegis'], art: 'oathstrike',
    tags: ['mounted'], sprite: { body: 'horse', head: 'hair', weapon: 'sword', cape: true },
    desc: 'A crown-sworn knight-commander on a warhorse, the Regent’s banner at his back.',
  },
  {
    id: 'thornblade', name: 'Thornblade', tier: 2, moveType: 'foot', mov: 6, con: 9, route: 'thorn',
    base: s(24, 8, 4, 10, 11, 6, 7, 6), caps: CAP2, growth: s(10, 5, 5, 10, 10, 5, 5, 5),
    weapons: { sword: 'S', hex: 'C' }, skills: ['command', 'sol'], art: 'oathstrike',
    tags: [], sprite: { body: 'foot', head: 'hair', weapon: 'sword', cape: true },
    desc: 'An oathbreaker who carries the thorn-brand as a weapon. Strikes drink life.',
  },
  {
    id: 'hero', name: 'Hero', tier: 2, moveType: 'foot', mov: 6, con: 10,
    base: s(24, 8, 0, 10, 9, 3, 7, 2), caps: CAP2, growth: s(15, 10, 0, 10, 5, 0, 5, 0),
    weapons: { sword: 'A', axe: 'C' }, skills: ['sol'], art: 'wrath_strike',
    tags: [], sprite: { body: 'foot', head: 'hair', weapon: 'sword', cape: true },
    desc: 'A veteran of a hundred fights. Sword and axe; heals on a lucky hit.',
  },
  {
    id: 'swordmaster', name: 'Swordmaster', tier: 2, moveType: 'foot', mov: 6, con: 8, critBonus: 15,
    base: s(21, 7, 1, 12, 13, 4, 5, 3), caps: cap(CAP2, { skl: 30, spd: 30 }), growth: s(5, 5, 0, 15, 15, 5, 0, 0),
    weapons: { sword: 'S' }, skills: ['vantage'], art: 'wrath_strike',
    tags: [], sprite: { body: 'foot', head: 'hair', weapon: 'sword' },
    desc: 'Lightning with a blade. +15 critical, strikes first when wounded.',
  },
  {
    id: 'halberdier', name: 'Halberdier', tier: 2, moveType: 'foot', mov: 6, con: 10,
    base: s(26, 10, 0, 7, 7, 0, 10, 2), caps: CAP2, growth: s(15, 10, 0, 5, 5, 0, 10, 0),
    weapons: { lance: 'S' }, skills: ['luna'], art: 'tempest_lance',
    tags: [], sprite: { body: 'foot', head: 'helm', weapon: 'lance' },
    desc: 'A master of the long blade. Thrusts can punch through armor.',
  },
  {
    id: 'sentinel', name: 'Sentinel', tier: 2, moveType: 'foot', mov: 6, con: 11,
    base: s(28, 9, 0, 6, 5, 0, 12, 3), caps: CAP2, growth: s(20, 5, 0, 5, 0, 0, 15, 5),
    weapons: { lance: 'A', sword: 'C' }, skills: ['pavise', 'guardian'], art: 'brace',
    tags: [], sprite: { body: 'foot', head: 'helm', weapon: 'lance' },
    desc: 'A shield-bearer who holds the line and covers those beside them.',
  },
  {
    id: 'warrior', name: 'Warrior', tier: 2, moveType: 'foot', mov: 6, con: 13,
    base: s(30, 11, 0, 6, 6, 0, 7, 0), caps: CAP2, growth: s(20, 15, 0, 5, 5, 0, 5, 0),
    weapons: { axe: 'S', bow: 'C' }, skills: ['wrath'], art: 'smash',
    tags: [], sprite: { body: 'foot', head: 'bandana', weapon: 'axe' },
    desc: 'Axe and bow. Becomes vicious when wounded.',
  },
  {
    id: 'berserker', name: 'Berserker', tier: 2, moveType: 'highland', mov: 6, con: 12, critBonus: 15,
    base: s(30, 12, 0, 5, 9, 0, 5, 0), caps: CAP2, growth: s(20, 15, 0, 0, 10, 0, 0, 0),
    weapons: { axe: 'S' }, skills: ['wrath'], art: 'sunder',
    tags: [], sprite: { body: 'foot', head: 'horned', weapon: 'axe' },
    desc: 'Pure fury. +15 critical, more when bleeding.',
  },
  {
    id: 'sniper', name: 'Sniper', tier: 2, moveType: 'foot', mov: 6, con: 8, critBonus: 10,
    base: s(22, 8, 0, 11, 9, 1, 6, 3), caps: cap(CAP2, { skl: 30 }), growth: s(5, 5, 0, 15, 5, 5, 5, 0),
    weapons: { bow: 'S' }, skills: ['longshot'], art: 'curved_shot',
    tags: [], sprite: { body: 'foot', head: 'hood', weapon: 'bow' },
    desc: 'Longer reach with bows, and +10 critical.',
  },
  {
    id: 'ranger', name: 'Ranger', tier: 2, moveType: 'horse', mov: 7, con: 9,
    base: s(23, 7, 0, 9, 10, 2, 6, 3), caps: CAP2, growth: s(10, 5, 0, 10, 10, 5, 0, 0),
    weapons: { bow: 'A', sword: 'C' }, skills: ['canto'], art: 'curved_shot',
    tags: ['mounted'], sprite: { body: 'horse', head: 'hood', weapon: 'bow' },
    desc: 'A mounted archer. Shoot, then ride away.',
  },
  {
    id: 'general', name: 'General', tier: 2, moveType: 'armor', mov: 5, con: 15,
    base: s(30, 11, 0, 7, 3, 0, 15, 4), caps: cap(CAP2, { def: 30, hp: 60 }), growth: s(20, 10, 0, 5, 0, 0, 15, 5),
    weapons: { lance: 'S', axe: 'B' }, skills: ['pavise', 'guardian'], art: 'brace',
    tags: ['armored'], sprite: { body: 'armor', head: 'greathelm', weapon: 'lance' },
    desc: 'A fortress that walks. Covers adjacent allies.',
  },
  {
    id: 'bastion', name: 'Bastion', tier: 2, moveType: 'armor', mov: 5, con: 14,
    base: s(29, 10, 2, 6, 4, 2, 14, 8), caps: cap(CAP2, { def: 30 }), growth: s(15, 10, 0, 5, 0, 5, 10, 10),
    weapons: { lance: 'A', sword: 'B' }, skills: ['aegis', 'guardian'], art: 'brace',
    tags: ['armored'], sprite: { body: 'armor', head: 'greathelm', weapon: 'sword' },
    desc: 'Armor blessed against spellfire. Steel and sorcery both glance off.',
  },
  {
    id: 'paladin', name: 'Paladin', tier: 2, moveType: 'horse', mov: 8, con: 10,
    base: s(26, 9, 1, 8, 9, 2, 9, 6), caps: CAP2, growth: s(10, 5, 0, 5, 5, 5, 5, 5),
    weapons: { sword: 'A', lance: 'A' }, skills: ['canto', 'aegis'], art: 'lance_charge',
    tags: ['mounted'], sprite: { body: 'horse', head: 'helm', weapon: 'lance', cape: true },
    desc: 'A knight in full. Fast, balanced, and stubborn.',
  },
  {
    id: 'great_knight', name: 'Great Knight', tier: 2, moveType: 'horse', mov: 6, con: 14,
    base: s(30, 11, 0, 6, 5, 0, 13, 2), caps: cap(CAP2, { def: 30 }), growth: s(15, 10, 0, 5, 0, 0, 15, 0),
    weapons: { lance: 'A', axe: 'A' }, skills: ['canto'], art: 'lance_charge',
    tags: ['mounted', 'armored'], sprite: { body: 'horse', head: 'greathelm', weapon: 'axe' },
    desc: 'Armored rider on an armored horse. Weak to both hammers and horseslayers.',
  },
  {
    id: 'griffon_knight', name: 'Griffon Knight', tier: 2, moveType: 'flier', mov: 8, con: 8,
    base: s(23, 9, 1, 8, 10, 4, 7, 7), caps: CAP2, growth: s(10, 10, 0, 5, 10, 5, 5, 5),
    weapons: { lance: 'A', sword: 'C' }, skills: ['canto'], art: 'dive',
    tags: ['flying', 'mounted'], sprite: { body: 'griffon', head: 'helm', weapon: 'lance' },
    desc: 'A heavier sky-lance. Dives through formations.',
  },
  {
    id: 'skywarden', name: 'Skywarden', tier: 2, moveType: 'flier', mov: 8, con: 7,
    base: s(21, 5, 5, 8, 11, 6, 5, 10), caps: CAP2, growth: s(5, 0, 10, 5, 10, 5, 0, 15),
    weapons: { lance: 'B', staff: 'B' }, skills: ['canto'], art: 'mend_all',
    tags: ['flying', 'mounted'], sprite: { body: 'griffon', head: 'hair', weapon: 'staff' },
    desc: 'A winged healer. Reaches the wounded no matter where they fall.',
  },
  {
    id: 'sage', name: 'Sage', tier: 2, moveType: 'foot', mov: 6, con: 6,
    base: s(20, 1, 9, 7, 7, 1, 4, 8), caps: CAP2, growth: s(5, 0, 15, 10, 5, 0, 0, 10),
    weapons: { tome: 'S', staff: 'C' }, skills: [], art: 'overcharge',
    tags: [], sprite: { body: 'robe', head: 'hair', weapon: 'tome', cape: true },
    desc: 'A scholar of every flame and storm. Can heal in a pinch.',
  },
  {
    id: 'spellblade', name: 'Spellblade', tier: 2, moveType: 'foot', mov: 6, con: 8,
    base: s(22, 5, 7, 9, 9, 2, 6, 6), caps: CAP2, growth: s(10, 5, 10, 5, 10, 0, 5, 5),
    weapons: { tome: 'A', sword: 'B' }, skills: [], art: 'overcharge',
    tags: [], sprite: { body: 'foot', head: 'hair', weapon: 'sword', cape: true },
    desc: 'Steel in one hand, spellfire in the other.',
  },
  {
    id: 'bishop', name: 'Bishop', tier: 2, moveType: 'foot', mov: 6, con: 6,
    base: s(21, 1, 8, 6, 7, 5, 4, 10), caps: CAP2, growth: s(5, 0, 10, 5, 5, 5, 0, 15),
    weapons: { staff: 'S', light: 'B' }, skills: ['heal_plus', 'slayer'], art: 'mend_all',
    tags: [], sprite: { body: 'robe', head: 'mitre', weapon: 'staff' },
    desc: 'Heals deeper (+5) and burns the blight away: effective against monsters.',
  },
  {
    id: 'warpriest', name: 'Warpriest', tier: 2, moveType: 'foot', mov: 6, con: 10,
    base: s(26, 7, 5, 5, 6, 4, 7, 8), caps: CAP2, growth: s(15, 10, 5, 0, 5, 0, 5, 10),
    weapons: { staff: 'A', axe: 'B' }, skills: ['renewal'], art: 'smash',
    tags: [], sprite: { body: 'robe', head: 'hood', weapon: 'axe' },
    desc: 'Mends with one hand and cracks skulls with the other. Regenerates each turn.',
  },
  {
    id: 'assassin', name: 'Assassin', tier: 2, moveType: 'foot', mov: 7, con: 7,
    base: s(21, 6, 0, 10, 13, 3, 5, 2), caps: cap(CAP2, { spd: 30 }), growth: s(5, 5, 0, 10, 15, 5, 0, 0),
    weapons: { sword: 'A' }, skills: ['lethality', 'lockpick'], art: 'swift_strikes',
    tags: [], sprite: { body: 'foot', head: 'hood', weapon: 'dagger' },
    desc: 'Each strike might be the only one needed.',
  },
  {
    id: 'rogue', name: 'Rogue', tier: 2, moveType: 'foot', mov: 7, con: 7,
    base: s(22, 5, 0, 8, 11, 4, 5, 3), caps: CAP2, growth: s(5, 5, 0, 10, 15, 10, 0, 0),
    weapons: { sword: 'B', bow: 'C' }, skills: ['pass', 'lockpick', 'steal'], art: 'swift_strikes',
    tags: [], sprite: { body: 'foot', head: 'hood', weapon: 'dagger', cape: true },
    desc: 'Slips through enemy lines (Pass), picks every lock, empties every pocket.',
  },
  {
    id: 'hexer', name: 'Hexer', tier: 2, moveType: 'foot', mov: 6, con: 7,
    base: s(21, 0, 9, 6, 6, 0, 5, 8), caps: CAP2, growth: s(5, 0, 15, 5, 5, 0, 5, 10),
    weapons: { hex: 'S' }, skills: ['wyrd_sight'], art: 'overcharge',
    tags: [], sprite: { body: 'robe', head: 'fur', weapon: 'tome', cape: true },
    desc: 'Master of the old curses. +10 hit with hex magic.',
  },
  {
    id: 'druid', name: 'Druid', tier: 2, moveType: 'foot', mov: 6, con: 7,
    base: s(22, 0, 8, 6, 6, 2, 5, 9), caps: CAP2, growth: s(10, 0, 10, 5, 5, 5, 5, 10),
    weapons: { hex: 'A', staff: 'B' }, skills: ['renewal'], art: 'mend_all',
    tags: [], sprite: { body: 'robe', head: 'fur', weapon: 'staff' },
    desc: 'Hex and healing both; the north’s old medicine.',
  },
  {
    id: 'wyrdsinger', name: 'Wyrdsinger', tier: 2, moveType: 'foot', mov: 6, con: 6,
    base: s(20, 4, 5, 6, 9, 8, 5, 8), caps: CAP2, growth: s(5, 0, 5, 5, 10, 15, 0, 10),
    weapons: { sword: 'C', light: 'C' }, skills: ['song'],
    tags: [], sprite: { body: 'robe', head: 'hair', weapon: 'none', cape: true },
    desc: 'The song of the deep earth, sung aloud.',
  },
  {
    id: 'thorn_sovereign', name: 'Thorn Sovereign', tier: 2, moveType: 'foot', mov: 6, con: 6,
    base: s(24, 3, 9, 8, 9, 9, 6, 11), caps: CAP2, growth: s(5, 0, 15, 5, 5, 10, 0, 15),
    weapons: { staff: 'S', light: 'A' }, skills: ['thornward', 'command'], art: 'mend_all',
    tags: [], sprite: { body: 'robe', head: 'crown', weapon: 'staff', cape: true },
    desc: 'The queen the thorns answer to.',
  },
  // Enemy-only promoted classes.
  {
    id: 'inquisitor', name: 'Inquisitor', tier: 2, moveType: 'foot', mov: 6, con: 7,
    base: s(24, 4, 9, 8, 7, 2, 6, 9), caps: CAP2, growth: s(10, 0, 10, 5, 5, 0, 5, 10),
    weapons: { light: 'A', staff: 'C' }, skills: ['slayer'], art: 'overcharge',
    tags: [], sprite: { body: 'robe', head: 'mitre', weapon: 'tome', cape: true },
    desc: 'A witch-hunter of the Dawn Choir, burning with borrowed light.',
  },
  {
    id: 'lord_regent', name: 'Lord Regent', tier: 2, moveType: 'armor', mov: 5, con: 13,
    base: s(34, 12, 4, 11, 8, 6, 14, 8), caps: CAP2, growth: s(10, 5, 0, 5, 5, 0, 5, 5),
    weapons: { sword: 'S', lance: 'A' }, skills: ['command', 'pavise'], art: 'oathstrike',
    tags: ['armored'], sprite: { body: 'armor', head: 'crown', weapon: 'sword', cape: true },
    desc: 'The steward of a crown that is not his.',
  },
  {
    id: 'wyrmspawn', name: 'Wyrmspawn', tier: 2, moveType: 'beast', mov: 5, con: 15,
    base: s(40, 14, 4, 6, 6, 0, 12, 6), caps: CAP2, growth: s(20, 10, 0, 5, 5, 0, 10, 5),
    weapons: { fang: 'A' }, skills: [], art: 'rend', tags: ['monster'], sprite: { body: 'wyrm' },
    desc: 'Something born of the Wyrm’s dreaming rot. Breathes frostfire.',
  },
];

export const CLASSES: Record<string, ClassDef> = Object.fromEntries(list.map((c) => [c.id, c]));

export function getClass(id: string): ClassDef {
  const c = CLASSES[id];
  if (!c) throw new Error(`Unknown class ${id}`);
  return c;
}
