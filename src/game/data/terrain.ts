import type { TerrainDef, TerrainId } from '../types';

const ALL1 = { foot: 1, armor: 1, horse: 1, flier: 1, highland: 1, beast: 1 };

export const TERRAIN: Record<TerrainId, TerrainDef> = {
  plain: { id: 'plain', name: 'Plain', def: 0, avo: 0, cost: ALL1 },
  road: { id: 'road', name: 'Road', def: 0, avo: 0, cost: ALL1 },
  forest: { id: 'forest', name: 'Forest', def: 1, avo: 20, cost: { foot: 2, armor: 3, horse: 3, flier: 1, highland: 1, beast: 1 } },
  thicket: { id: 'thicket', name: 'Thorns', def: 1, avo: 30, cost: { foot: 3, armor: 4, flier: 1, highland: 2, beast: 2 } },
  hill: { id: 'hill', name: 'Hill', def: 1, avo: 10, cost: { foot: 2, armor: 3, horse: 3, flier: 1, highland: 1, beast: 2 } },
  mountain: { id: 'mountain', name: 'Mountain', def: 2, avo: 30, cost: { foot: 4, flier: 1, highland: 2, beast: 3 } },
  peak: { id: 'peak', name: 'Peak', def: 3, avo: 40, cost: { flier: 1 } },
  water: { id: 'water', name: 'Deep Water', def: 0, avo: 0, cost: { flier: 1 } },
  ford: { id: 'ford', name: 'Shallows', def: 0, avo: -10, cost: { foot: 2, armor: 4, horse: 3, flier: 1, highland: 2, beast: 2 } },
  bridge: { id: 'bridge', name: 'Bridge', def: 0, avo: 0, cost: ALL1 },
  sand: { id: 'sand', name: 'Sand', def: 0, avo: 5, cost: { foot: 2, armor: 3, horse: 3, flier: 1, highland: 2, beast: 1 } },
  snow: { id: 'snow', name: 'Snow', def: 0, avo: 0, cost: { foot: 2, armor: 3, horse: 2, flier: 1, highland: 1, beast: 1 } },
  fort: { id: 'fort', name: 'Fort', def: 2, avo: 20, heal: 20, cost: { foot: 2, armor: 2, horse: 2, flier: 1, highland: 2, beast: 2 } },
  village: { id: 'village', name: 'Village', def: 0, avo: 10, cost: ALL1 },
  house: { id: 'house', name: 'House', def: 0, avo: 0, cost: {} },
  wall: { id: 'wall', name: 'Wall', def: 0, avo: 0, cost: {} },
  cliff: { id: 'cliff', name: 'Cliff', def: 0, avo: 0, cost: { flier: 1 } },
  tent: { id: 'tent', name: 'Tent', def: 0, avo: 0, cost: {} },
  gate: { id: 'gate', name: 'Gate', def: 2, avo: 20, heal: 10, cost: ALL1 },
  throne: { id: 'throne', name: 'Throne', def: 3, avo: 30, heal: 10, cost: ALL1 },
  floor: { id: 'floor', name: 'Floor', def: 0, avo: 0, cost: ALL1 },
  carpet: { id: 'carpet', name: 'Carpet', def: 0, avo: 0, cost: ALL1 },
  stairs: { id: 'stairs', name: 'Stairs', def: 0, avo: 0, cost: ALL1 },
  pillar: { id: 'pillar', name: 'Pillar', def: 1, avo: 20, cost: { foot: 2, armor: 2, horse: 3, flier: 2, highland: 2, beast: 2 } },
  door: { id: 'door', name: 'Door', def: 0, avo: 0, cost: {} },
  ruins: { id: 'ruins', name: 'Ruins', def: 1, avo: 15, cost: { foot: 2, armor: 2, horse: 3, flier: 1, highland: 1, beast: 1 } },
  blight: { id: 'blight', name: 'Blight', def: 0, avo: -10, harm: 10, cost: { foot: 2, armor: 2, horse: 2, flier: 1, highland: 2, beast: 1 } },
};

/** ASCII legend used by chapter maps. */
export const LEGEND: Record<string, TerrainId> = {
  '.': 'plain',
  ',': 'plain',
  r: 'road',
  T: 'forest',
  t: 'thicket',
  h: 'hill',
  '^': 'mountain',
  M: 'peak',
  '~': 'water',
  w: 'ford',
  '=': 'bridge',
  s: 'sand',
  '*': 'snow',
  F: 'fort',
  V: 'village',
  H: 'house',
  '#': 'wall',
  C: 'cliff',
  A: 'tent',
  G: 'gate',
  S: 'throne',
  _: 'floor',
  c: 'carpet',
  '/': 'stairs',
  '|': 'pillar',
  D: 'door',
  x: 'ruins',
  b: 'blight',
};

export function parseRows(rows: string[]): TerrainId[][] {
  return rows.map((row) =>
    [...row].map((ch) => {
      const t = LEGEND[ch];
      if (!t) throw new Error(`Unknown map character "${ch}"`);
      return t;
    }),
  );
}
