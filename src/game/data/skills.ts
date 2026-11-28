import type { Stats, Tag, WeaponType } from '../types';

export interface SkillDef {
  id: string;
  name: string;
  desc: string;
  /** Shown as a command in the action menu. */
  command?: boolean;
}

const list: SkillDef[] = [
  { id: 'command', name: 'Command', desc: 'Allies within 2 tiles gain +10 hit and +10 avoid.' },
  { id: 'canto', name: 'Canto', desc: 'May move again with leftover movement after acting.' },
  { id: 'sol', name: 'Sol', desc: 'Skl% chance to heal for the damage dealt.' },
  { id: 'luna', name: 'Luna', desc: 'Skl/2 % chance to ignore half the target’s Def/Res.' },
  { id: 'pavise', name: 'Pavise', desc: 'Skl/2 % chance to halve physical damage taken.' },
  { id: 'aegis', name: 'Aegis', desc: 'Skl/2 % chance to halve magic and ranged damage taken.' },
  { id: 'vantage', name: 'Vantage', desc: 'Below half HP, always strikes first when attacked.' },
  { id: 'wrath', name: 'Wrath', desc: '+20 critical while below half HP.' },
  { id: 'longshot', name: 'Longshot', desc: '+1 maximum range with bows.' },
  { id: 'lockpick', name: 'Lockpick', desc: 'Opens chests without a key.' },
  { id: 'steal', name: 'Steal', desc: 'Take an unequipped item from an adjacent, slower enemy.', command: true },
  { id: 'pass', name: 'Pass', desc: 'Moves through enemy units.' },
  { id: 'lethality', name: 'Lethality', desc: 'Skl/4 % chance on hit to slay the target outright (not bosses).' },
  { id: 'renewal', name: 'Renewal', desc: 'Restores 10% max HP at the start of each turn.' },
  { id: 'guardian', name: 'Guardian', desc: 'Adjacent allies gain +2 Def.' },
  { id: 'heal_plus', name: 'Healer', desc: 'Staves restore 5 more HP.' },
  { id: 'slayer', name: 'Slayer', desc: 'Every weapon is effective against monsters.' },
  { id: 'thornward', name: 'Thornward', desc: 'Allies within 2 tiles gain +3 Res.' },
  { id: 'miracle', name: 'Miracle', desc: 'Lck% chance to survive a lethal blow with 1 HP.' },
  { id: 'song', name: 'Wyrdsong', desc: 'Sing to an adjacent ally who has acted: they may act again.', command: true },
  { id: 'wyrd_sight', name: 'Wyrd Sight', desc: '+10 hit with hex magic.' },
  // Personal skills
  { id: 'steadfast', name: 'Steadfast', desc: '+2 Def and +10 avoid while adjacent to an ally.' },
  { id: 'mentor', name: 'Mentor', desc: 'Allies within 2 tiles gain 50% more EXP.' },
  { id: 'keen_eye', name: 'Keen Eye', desc: '+10 hit and +5 critical.' },
  { id: 'iron_vow', name: 'Iron Vow', desc: '+3 Def during the enemy phase.' },
  { id: 'opportunist', name: 'Opportunist', desc: '+3 damage against foes who cannot counter.' },
  { id: 'duelist', name: 'Duelist', desc: '+15 avoid while no ally is adjacent.' },
  { id: 'wyrdblood', name: 'Wyrdblood', desc: 'Immune to blight. +2 Mag while standing on blight or forest.' },
  { id: 'quick_wings', name: 'Quick Wings', desc: '+3 Spd when initiating combat.' },
  { id: 'royal_grace', name: 'Royal Grace', desc: 'Staves restore 5 more HP, and heal Elinor for 3.' },
  { id: 'arcane_focus', name: 'Arcane Focus', desc: '+2 Mag and +10 hit when attacking from 2 or more tiles away.' },
  { id: 'charge', name: 'Charge', desc: '+3 damage after moving 4 or more tiles this turn.' },
  { id: 'unbowed', name: 'Unbowed', desc: '+1 Str for every 4 HP missing (max +8).' },
  { id: 'shieldwall', name: 'Shieldwall', desc: 'Adjacent allies gain +2 Def and +2 Res.' },
  { id: 'old_wolf', name: 'Old Wolf', desc: '+10 hit and +10 avoid when below half HP.' },
];

export const SKILLS: Record<string, SkillDef> = Object.fromEntries(list.map((s) => [s.id, s]));

/** Active arts: a modified attack (or a support action) with a cooldown in turns. */
export interface ArtDef {
  id: string;
  name: string;
  desc: string;
  cooldown: number;
  kind: 'attack' | 'rally' | 'brace' | 'mend_all';
  weapons?: WeaponType[];
  mt?: number;
  hit?: number;
  crit?: number;
  range?: number;
  effective?: Tag[];
  /** Target can't counter. */
  noCounter?: boolean;
  /** Strike twice. */
  brave?: boolean;
  /** Ignore half of Def/Res. */
  pierce?: boolean;
  rally?: Partial<Stats>;
}

const arts: ArtDef[] = [
  { id: 'oathstrike', name: 'Oathstrike', kind: 'attack', weapons: ['sword'], mt: 5, hit: 20, cooldown: 3, desc: '+5 Mt, +20 hit.' },
  { id: 'wrath_strike', name: 'Wrath Strike', kind: 'attack', weapons: ['sword'], mt: 6, cooldown: 2, desc: '+6 Mt.' },
  { id: 'tempest_lance', name: 'Tempest Lance', kind: 'attack', weapons: ['lance'], mt: 5, crit: 10, cooldown: 3, desc: '+5 Mt, +10 critical.' },
  { id: 'smash', name: 'Smash', kind: 'attack', weapons: ['axe'], mt: 8, hit: -20, cooldown: 2, desc: '+8 Mt, −20 hit.' },
  { id: 'curved_shot', name: 'Curved Shot', kind: 'attack', weapons: ['bow'], hit: 20, range: 1, cooldown: 2, desc: '+1 range, +20 hit.' },
  { id: 'overcharge', name: 'Overcharge', kind: 'attack', weapons: ['tome', 'hex', 'light'], mt: 6, hit: -10, cooldown: 3, desc: '+6 Mt, −10 hit.' },
  { id: 'lance_charge', name: 'Lance Charge', kind: 'attack', weapons: ['lance', 'sword'], mt: 4, hit: 15, cooldown: 2, desc: '+4 Mt, +15 hit.' },
  { id: 'dive', name: 'Diving Strike', kind: 'attack', weapons: ['lance'], mt: 3, noCounter: true, cooldown: 3, desc: '+3 Mt. The target cannot counter.' },
  { id: 'swift_strikes', name: 'Swift Strikes', kind: 'attack', weapons: ['sword'], mt: -2, brave: true, cooldown: 3, desc: 'Strike twice in a row, −2 Mt.' },
  { id: 'sunder', name: 'Sunder', kind: 'attack', weapons: ['axe'], pierce: true, hit: -10, cooldown: 3, desc: 'Ignore half of the target’s Def, −10 hit.' },
  { id: 'rend', name: 'Rend', kind: 'attack', weapons: ['fang'], mt: 4, cooldown: 2, desc: '+4 Mt.' },
  { id: 'rally', name: 'Rally', kind: 'rally', rally: { str: 3, mag: 3, def: 3, res: 3 }, cooldown: 4, desc: 'Allies within 2 tiles gain +3 Str, Mag, Def and Res until their next turn ends.' },
  { id: 'brace', name: 'Brace', kind: 'brace', cooldown: 3, desc: 'Gain +6 Def and +6 Res until your next turn.' },
  { id: 'mend_all', name: 'Circle of Mending', kind: 'mend_all', cooldown: 3, desc: 'Restore 8 HP to every adjacent ally.' },
];

export const ARTS: Record<string, ArtDef> = Object.fromEntries(arts.map((a) => [a.id, a]));
