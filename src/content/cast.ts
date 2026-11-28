// Everyone who can speak in a scene: id → display name + portrait spec.
// Playable characters use the same ids as src/game/data/characters.ts.

import type { PortraitSpec } from '@/art/portrait';

export interface CastMember {
  name: string;
  portrait?: PortraitSpec;
  /** Map-sprite hair colour (falls back to the portrait's). */
  hair?: string;
}

const GREYWATCH = '#3f5d8a';
const THORNGUARD = '#7a2e3a';
const CHOIR_RED = '#8a2a24';

export const CAST: Record<string, CastMember> = {
  // ── Playable ──
  rowan: { name: 'Rowan', portrait: { skin: '#f1c9a5', hair: '#6b4a2f', hairStyle: 'swept', eyes: '#4f7fa8', face: 'soft', outfit: 'armor', color: GREYWATCH, trim: '#d9b54a', extras: ['pendant'], brows: 'thick', bg: '#2c3a52' } },
  brann: { name: 'Brann', portrait: { skin: '#e0b08a', hair: '#a19d97', hairStyle: 'cropped', eyes: '#5a4a3a', face: 'square', outfit: 'armor', color: GREYWATCH, trim: '#c0c8d8', extras: ['beard_full', 'wrinkles', 'scar'], brows: 'thick', bg: '#2c3a52' } },
  mira: { name: 'Mira', portrait: { skin: '#f3cfb0', hair: '#c0612c', hairStyle: 'ponytail', eyes: '#4c8a4c', face: 'round', outfit: 'leather', color: '#4f7a3a', extras: ['freckles'], bg: '#33452c' } },
  gareth: { name: 'Gareth', portrait: { skin: '#c99872', hair: '#2a2420', hairStyle: 'cropped', eyes: '#6b4a2f', face: 'square', outfit: 'armor', color: THORNGUARD, trim: '#d9b54a', extras: ['stubble'], brows: 'thick', bg: '#4a2a30' } },
  tobias: { name: 'Tobias', portrait: { skin: '#f6dcc4', hair: '#e6cf8a', hairStyle: 'curly', eyes: '#6aa0d0', face: 'round', outfit: 'vestment', color: '#d8c9a8', trim: '#c9a04a', bg: '#4a4430' } },
  corwin: { name: 'Corwin', portrait: { skin: '#e8c09a', hair: '#2f2a33', hairStyle: 'swept', eyes: '#7a5a3a', face: 'sharp', outfit: 'cloak', color: '#5a3d5c', trim: '#d9b54a', extras: ['earring', 'goatee'], bg: '#3a2a3c' } },
  sera: { name: 'Sera', portrait: { skin: '#d7a98a', hair: '#d9d4cc', hairStyle: 'undercut', eyes: '#c08a3a', face: 'sharp', outfit: 'cloak', color: '#2e3440', trim: '#8a96a8', extras: ['scar'], bg: '#252a33' } },
  yssa: { name: 'Yssa', portrait: { skin: '#ecd8ca', hair: '#e8ecf0', hairStyle: 'braid', eyes: '#5fb0c8', face: 'sharp', outfit: 'fur', color: '#3b5a7a', extras: ['warpaint'], bg: '#2a3a4a' } },
  lyra: { name: 'Lyra', portrait: { skin: '#f2d2b8', hair: '#e0a33a', hairStyle: 'short', eyes: '#6b8fbf', face: 'round', outfit: 'cloak', color: '#2f6f8f', trim: '#e0e6ee', extras: ['feather'], bg: '#264050' } },
  elinor: { name: 'Elinor', portrait: { skin: '#f4dcc8', hair: '#3a2424', hairStyle: 'long', eyes: '#7a9a5a', face: 'soft', outfit: 'robe', color: '#3d6b4f', trim: '#d9b54a', extras: ['circlet'], bg: '#2a4034' } },
  aurelian: { name: 'Aurelian', portrait: { skin: '#efd2b8', hair: '#cbbda4', hairStyle: 'swept', eyes: '#7f8a9a', face: 'long', outfit: 'noble', color: '#2f3d6b', trim: '#c0c8d8', bg: '#262f4a' } },
  odessa: { name: 'Odessa', portrait: { skin: '#c98e6a', hair: '#5a3424', hairStyle: 'bun', eyes: '#4a3a2a', face: 'square', outfit: 'armor', color: THORNGUARD, trim: '#d9b54a', extras: ['scar', 'wrinkles'], brows: 'thick', bg: '#4a2a30' } },
  fenn: { name: 'Fenn', portrait: { skin: '#dfe8d0', hair: '#6fa86a', hairStyle: 'wild', eyes: '#e0c050', face: 'round', outfit: 'robe', color: '#5a7a4a', trim: '#c8d890', extras: ['fey_ears'], bg: '#2c4028' } },
  kaelen: { name: 'Kaelen', portrait: { skin: '#e2c2a8', hair: '#d8dde2', hairStyle: 'wild', eyes: '#5fb0c8', face: 'square', outfit: 'fur', color: '#2a3a52', extras: ['warpaint', 'beard_short', 'scar'], brows: 'thick', bg: '#22303f' } },
  hilde: { name: 'Hilde', portrait: { skin: '#e9c9a6', hair: '#b5462e', hairStyle: 'twin_braids', eyes: '#5a7a9a', face: 'round', outfit: 'fur', color: '#6a4a2a', extras: ['warpaint'], bg: '#3a2c22' } },

  // ── Story NPCs ──
  varic: { name: 'Regent Varic', portrait: { skin: '#e5c4a8', hair: '#8e8a86', hairStyle: 'swept', eyes: '#5a6470', face: 'long', outfit: 'noble', color: '#2b2b33', trim: '#b9a26a', extras: ['goatee', 'wrinkles'], bg: '#26262c' } },
  crane: { name: 'Archbishop Crane', portrait: { skin: '#f3e2d4', hair: '#f2efe6', hairStyle: 'long', eyes: '#c0a050', face: 'long', outfit: 'vestment', color: '#efe7d4', trim: '#c9a04a', extras: ['mitre'], bg: '#4a4430' } },
  malcor: { name: 'Inquisitor Malcor', portrait: { skin: '#d9b9a0', hair: '#2a2420', hairStyle: 'bald', eyes: '#8a4a3a', face: 'sharp', outfit: 'robe', color: CHOIR_RED, trim: '#d9b54a', extras: ['scar'], bg: '#4a2420' } },
  haldor: { name: 'Haldor', portrait: { skin: '#c99872', hair: '#4a3020', hairStyle: 'wild', eyes: '#4a3a2a', face: 'square', outfit: 'leather', color: '#6a4a2a', extras: ['beard_full', 'bandana'], brows: 'thick', bg: '#3a2c22' } },
  ulric: { name: 'Ulric Black-Cloak', portrait: { skin: '#d6b090', hair: '#1f1d24', hairStyle: 'cropped', eyes: '#8a8a8a', face: 'sharp', outfit: 'cloak', color: '#1f1d24', trim: CHOIR_RED, extras: ['scar', 'stubble'], bg: '#201c22' } },
  davin: { name: 'Davin', portrait: { skin: '#f3cfb0', hair: '#c0612c', hairStyle: 'short', eyes: '#4c8a4c', face: 'round', outfit: 'fur', color: '#4f6a7a', extras: ['freckles', 'warpaint'], bg: '#2a3a4a' } },
  messenger: { name: 'Royal Messenger', portrait: { skin: '#e8c09a', hair: '#5a4030', hairStyle: 'short', eyes: '#5a4030', face: 'soft', outfit: 'cloak', color: '#2f6f8f', trim: '#d9b54a', bg: '#264050' } },
  maud: { name: 'Old Maud', portrait: { skin: '#e5c4a8', hair: '#d8d4cc', hairStyle: 'bun', eyes: '#6a5a4a', face: 'round', outfit: 'rags', color: '#7a6a5a', extras: ['wrinkles'], bg: '#3a3228' } },
  soldier: { name: 'Greywatch Soldier', portrait: { skin: '#e2b894', hair: '#5a4030', hairStyle: 'helm', eyes: '#5a4a3a', face: 'square', outfit: 'armor', color: GREYWATCH, extras: ['stubble'], bg: '#2c3a52' } },
  raider: { name: 'Clan Raider', portrait: { skin: '#e9d3c3', hair: '#c8c0b0', hairStyle: 'wild', eyes: '#5fb0c8', face: 'sharp', outfit: 'fur', color: '#5a6a7a', extras: ['warpaint'], bg: '#2a3a4a' } },
  thornguard: { name: 'Thornguard Knight', portrait: { skin: '#d9b294', hair: '#3a3030', hairStyle: 'helm', eyes: '#4a3a2a', face: 'square', outfit: 'armor', color: THORNGUARD, bg: '#4a2a30' } },
  inquisitor: { name: 'Choir Inquisitor', portrait: { skin: '#e8cdb6', hair: '#3a3030', hairStyle: 'hood', eyes: '#6a4a3a', face: 'sharp', outfit: 'robe', color: CHOIR_RED, trim: '#d9b54a', bg: '#4a2420' } },
  refugee: { name: 'Refugee', portrait: { skin: '#ecd8ca', hair: '#8a7a6a', hairStyle: 'hood', eyes: '#5a6a7a', face: 'round', outfit: 'rags', color: '#6a6a72', bg: '#30343a' } },
  villager: { name: 'Villager', portrait: { skin: '#f0caa6', hair: '#6a4a30', hairStyle: 'short', eyes: '#5a4030', face: 'round', outfit: 'rags', color: '#8a7050', extras: ['freckles'], bg: '#3a3228' } },
  quill: { name: 'The Quill', portrait: { skin: '#efd2b8', hair: '#3a3440', hairStyle: 'bun', eyes: '#9a8ab0', face: 'sharp', outfit: 'cloak', color: '#1f2330', trim: '#8a96a8', extras: ['wrinkles'], bg: '#1e2028' } },
  vell: { name: 'Baron Vell', portrait: { skin: '#e8c09a', hair: '#7a7076', hairStyle: 'swept', eyes: '#7a5a3a', face: 'round', outfit: 'noble', color: '#5a3d5c', trim: '#d9b54a', extras: ['mustache', 'wrinkles'], bg: '#3a2a3c' } },
  brask: { name: 'Lieutenant Brask', portrait: { skin: '#e2b894', hair: '#7a5a3a', hairStyle: 'helm', eyes: '#5a6470', face: 'square', outfit: 'armor', color: THORNGUARD, extras: ['mustache'], bg: '#4a2a30' } },
  orm: { name: 'Orm', portrait: { skin: '#e9d3c3', hair: '#b0a890', hairStyle: 'wild', eyes: '#5fb0c8', face: 'square', outfit: 'fur', color: '#4a5a6a', extras: ['warpaint', 'beard_short'], bg: '#2a3a4a' } },
  aldric: { name: 'King Aldric', portrait: { skin: '#e5c4a8', hair: '#c8c4bc', hairStyle: 'long', eyes: '#7a9a5a', face: 'long', outfit: 'noble', color: '#3d6b4f', trim: '#d9b54a', extras: ['crown', 'beard_full', 'wrinkles'], bg: '#2a4034' } },
  isolde: { name: 'Queen Isolde', portrait: { skin: '#f4dcc8', hair: '#1f1a1e', hairStyle: 'long', eyes: '#7a9a5a', face: 'long', outfit: 'robe', color: '#2a3a2a', trim: '#d9b54a', extras: ['crown'], bg: '#1e2a22' } },
  knife: { name: 'Masked Knife', portrait: { skin: '#e2c2a8', hair: '#2a2420', hairStyle: 'hood', eyes: '#6a5a4a', face: 'sharp', outfit: 'cloak', color: '#2e5a3c', trim: '#d9b54a', bg: '#1e2a22' } },
  tarne: { name: 'Sir Tarne', portrait: { skin: '#e8c4a4', hair: '#6a6a70', hairStyle: 'helm', eyes: '#4a5a6a', face: 'long', outfit: 'armor', color: '#7a2e3a', trim: '#d9b54a', extras: ['mustache', 'wrinkles'], bg: '#4a2a30' } },
  warden: { name: 'Thornwood Warden', portrait: { skin: '#cfe0c0', hair: '#4a7a3a', hairStyle: 'wild', eyes: '#e0c050', face: 'sharp', outfit: 'robe', color: '#3a5a2a', trim: '#a8c070', extras: ['fey_ears'], bg: '#22301e' } },
  morvaun: { name: 'Morvaun' },
};

export function castName(id: string): string {
  return CAST[id]?.name ?? id;
}
