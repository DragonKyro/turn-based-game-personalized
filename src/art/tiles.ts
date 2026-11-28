// Procedural 16×16 terrain tiles, painted once into an offscreen map buffer.
// Only villages are repainted later (when visited or razed).

import { hash2 } from '@/game/rng';
import type { Biome, TerrainId } from '@/game/types';
import { BIOMES, INK, type BiomePalette } from './palette';
import { shade } from './portrait';

export const TILE = 16;

type G = CanvasRenderingContext2D;

function px(g: G, x: number, y: number, c: string, w = 1, h = 1) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function grass(g: G, ox: number, oy: number, p: BiomePalette, tx: number, ty: number) {
  px(g, ox, oy, p.base, 16, 16);
  for (let i = 0; i < 7; i++) {
    const r = hash2(tx * 7 + i, ty * 13 + i, 3);
    const x = Math.floor(r * 16);
    const y = Math.floor(hash2(tx + i * 5, ty - i * 3, 9) * 16);
    px(g, ox + x, oy + y, i % 3 === 0 ? p.light : p.dark);
    if (i % 2 === 0 && y > 0) px(g, ox + x, oy + y - 1, p.dark);
  }
}

function tree(g: G, x: number, y: number, p: BiomePalette, round: boolean, snow: boolean) {
  if (round) {
    px(g, x + 3, y + 7, p.trunk, 2, 3);
    px(g, x + 1, y + 2, INK, 6, 6);
    px(g, x, y + 3, INK, 8, 4);
    px(g, x + 1, y + 3, p.tree, 6, 4);
    px(g, x + 2, y + 2, p.tree, 4, 6);
    px(g, x + 2, y + 3, shade(p.tree, 0.25), 2, 2);
    px(g, x + 5, y + 5, p.treeDark, 2, 2);
  } else {
    px(g, x + 3, y + 8, p.trunk, 2, 2);
    for (let r = 0; r < 8; r++) {
      const half = Math.floor(r / 2) + 1;
      px(g, x + 4 - half - 1, y + r, INK, half * 2 + 2, 1);
    }
    for (let r = 1; r < 8; r++) {
      const half = Math.floor(r / 2) + 1;
      px(g, x + 4 - half, y + r, r % 3 === 0 ? p.treeDark : p.tree, half * 2, 1);
    }
    if (snow) {
      px(g, x + 3, y + 1, '#f4f8ff', 2, 1);
      px(g, x + 2, y + 4, '#f4f8ff', 2, 1);
      px(g, x + 5, y + 6, '#f4f8ff', 1, 1);
    }
  }
}

function water(g: G, ox: number, oy: number, p: BiomePalette, tx: number, ty: number, shallow = false) {
  px(g, ox, oy, shallow ? shade(p.water, 0.25) : p.water, 16, 16);
  for (let i = 0; i < 3; i++) {
    const x = Math.floor(hash2(tx + i, ty * 3, 11) * 11);
    const y = 3 + i * 5;
    px(g, ox + x, oy + y, p.waterLight, 4, 1);
    px(g, ox + x + 1, oy + y - 1, p.waterLight, 2, 1);
  }
  if (shallow) {
    px(g, ox + 3, oy + 9, p.rock, 2, 2);
    px(g, ox + 10, oy + 4, p.rock, 3, 2);
    px(g, ox + 11, oy + 12, p.rockDark, 2, 1);
  }
}

function house(g: G, ox: number, oy: number, roof: string, burnt: boolean, door = '#5a3a22') {
  // Walls
  px(g, ox + 2, oy + 7, INK, 12, 8);
  px(g, ox + 3, oy + 8, burnt ? '#5a524c' : '#e8dcc0', 10, 6);
  px(g, ox + 3, oy + 13, burnt ? '#3a3430' : '#c8b898', 10, 1);
  // Roof
  for (let r = 0; r < 6; r++) {
    px(g, ox + 6 - r, oy + 2 + r, INK, 4 + r * 2, 1);
    px(g, ox + 7 - r, oy + 2 + r, burnt ? (r % 2 ? '#2a2422' : '#3c3430') : r % 2 ? shade(roof, -0.15) : roof, 2 + r * 2, 1);
  }
  px(g, ox + 1, oy + 7, INK, 14, 1);
  // Door & window
  px(g, ox + 7, oy + 10, INK, 3, 4);
  px(g, ox + 8, oy + 11, burnt ? '#1a1414' : door, 1, 3);
  px(g, ox + 4, oy + 9, INK, 2, 2);
  px(g, ox + 4, oy + 9, burnt ? '#1a1414' : '#f2d27a', 1, 1);
  px(g, ox + 11, oy + 9, INK, 2, 2);
  px(g, ox + 11, oy + 9, burnt ? '#1a1414' : '#f2d27a', 1, 1);
  if (burnt) {
    px(g, ox + 5, oy + 1, '#6a6a6a', 2, 1);
    px(g, ox + 6, oy + 0, '#8a8a8a', 2, 1);
  }
}

function stone(g: G, ox: number, oy: number, base: string, dark: string, tx: number, ty: number) {
  px(g, ox, oy, base, 16, 16);
  for (let r = 0; r < 4; r++) {
    px(g, ox, oy + r * 4 + 3, dark, 16, 1);
    const off = (r + tx + ty) % 2 ? 4 : 0;
    px(g, ox + off, oy + r * 4, dark, 1, 3);
    px(g, ox + off + 8, oy + r * 4, dark, 1, 3);
  }
}

export interface TileState {
  village?: 'open' | 'visited' | 'razed';
  /** Road connections: [up, right, down, left]. */
  links?: [boolean, boolean, boolean, boolean];
}

const ROADLIKE = new Set<TerrainId>(['road', 'bridge', 'gate', 'stairs']);

export function drawTile(g: G, t: TerrainId, tx: number, ty: number, biome: Biome, st: TileState = {}) {
  const p = BIOMES[biome];
  const ox = tx * TILE;
  const oy = ty * TILE;
  const snow = biome === 'snow';
  const indoor = biome === 'castle';
  switch (t) {
    case 'plain':
      grass(g, ox, oy, p, tx, ty);
      break;
    case 'road': {
      if (snow) px(g, ox, oy, '#e8eef4', 16, 16);
      else if (indoor) stone(g, ox, oy, '#9a98a2', '#7a7882', tx, ty);
      else grass(g, ox, oy, p, tx, ty);
      const [up, right, down, left] = st.links ?? [true, true, true, true];
      const none = !up && !right && !down && !left;
      px(g, ox + 3, oy + 3, p.dirt, 10, 10);
      if (up || none) px(g, ox + 3, oy, p.dirt, 10, 4);
      if (down || none) px(g, ox + 3, oy + 12, p.dirt, 10, 4);
      if (left || none) px(g, ox, oy + 3, p.dirt, 4, 10);
      if (right || none) px(g, ox + 12, oy + 3, p.dirt, 4, 10);
      for (let i = 0; i < 4; i++) px(g, ox + 4 + Math.floor(hash2(tx, ty, i) * 8), oy + 4 + Math.floor(hash2(ty, tx, i + 9) * 8), p.dirtDark);
      break;
    }
    case 'forest':
      grass(g, ox, oy, p, tx, ty);
      tree(g, ox, oy + 1, p, biome === 'autumn' || biome === 'grass', snow);
      tree(g, ox + 7, oy + 5, p, biome === 'autumn', snow);
      break;
    case 'thicket':
      grass(g, ox, oy, p, tx, ty);
      for (let i = 0; i < 9; i++) {
        const x = Math.floor(hash2(tx * 3 + i, ty, 5) * 13) + 1;
        const y = Math.floor(hash2(tx, ty * 3 + i, 6) * 12) + 2;
        px(g, ox + x, oy + y, '#3a2a3a', 3, 1);
        px(g, ox + x + 1, oy + y - 1, '#4a3a4a', 1, 3);
        if (i % 3 === 0) px(g, ox + x + 2, oy + y - 1, '#c04050');
      }
      break;
    case 'hill':
      grass(g, ox, oy, p, tx, ty);
      px(g, ox + 2, oy + 6, INK, 12, 8);
      px(g, ox + 4, oy + 4, INK, 8, 2);
      px(g, ox + 3, oy + 7, p.light, 10, 6);
      px(g, ox + 5, oy + 5, p.light, 6, 2);
      px(g, ox + 8, oy + 9, p.dark, 5, 4);
      break;
    case 'mountain':
    case 'peak': {
      if (t === 'peak' && biome === 'forest') {
        // The heart-tree of the Thornwood: a great oak.
        grass(g, ox, oy, p, tx, ty);
        px(g, ox + 6, oy + 9, INK, 4, 7);
        px(g, ox + 7, oy + 9, '#5a3a22', 2, 7);
        px(g, ox + 1, oy + 1, INK, 14, 10);
        px(g, ox + 2, oy + 2, '#2f6a34', 12, 8);
        px(g, ox + 3, oy + 2, '#4a8a40', 6, 4);
        px(g, ox + 9, oy + 6, '#1f4a26', 4, 3);
        px(g, ox + 5, oy + 4, '#c8e070', 1, 1);
        px(g, ox + 10, oy + 3, '#c8e070', 1, 1);
        break;
      }
      grass(g, ox, oy, p, tx, ty);
      const tall = t === 'peak';
      for (let r = 0; r < 13; r++) {
        const half = Math.floor((r + 1) * 0.62) + 1;
        const y = oy + (tall ? 1 : 3) + r;
        if (y > oy + 15) break;
        px(g, ox + 8 - half - 1, y, INK, half * 2 + 2, 1);
        px(g, ox + 8 - half, y, r < (tall ? 5 : 3) ? '#f4f6fa' : r % 4 === 0 ? p.rockDark : p.rock, half, 1);
        px(g, ox + 8, y, r < (tall ? 5 : 3) ? '#d6dce6' : p.rockDark, half, 1);
      }
      break;
    }
    case 'water':
      water(g, ox, oy, p, tx, ty);
      break;
    case 'ford':
      water(g, ox, oy, p, tx, ty, true);
      break;
    case 'bridge':
      water(g, ox, oy, p, tx, ty);
      px(g, ox, oy + 2, INK, 16, 12);
      px(g, ox, oy + 3, '#9a6a3a', 16, 10);
      for (let i = 0; i < 4; i++) px(g, ox + i * 4 + 3, oy + 3, '#6a4426', 1, 10);
      px(g, ox, oy + 3, '#c08a52', 16, 1);
      break;
    case 'sand':
      px(g, ox, oy, '#dcc890', 16, 16);
      for (let i = 0; i < 5; i++) px(g, ox + Math.floor(hash2(tx, ty, i) * 16), oy + Math.floor(hash2(ty, tx, i) * 16), '#c0ac74');
      break;
    case 'snow':
      px(g, ox, oy, '#e8eef4', 16, 16);
      for (let i = 0; i < 5; i++) px(g, ox + Math.floor(hash2(tx, ty, i) * 16), oy + Math.floor(hash2(ty, tx, i + 4) * 16), i % 2 ? '#c4d0dc' : '#ffffff');
      break;
    case 'fort':
      grass(g, ox, oy, p, tx, ty);
      px(g, ox + 1, oy + 5, INK, 14, 10);
      px(g, ox + 2, oy + 6, '#a8a4a0', 12, 8);
      for (let i = 0; i < 4; i++) {
        px(g, ox + 1 + i * 4, oy + 2, INK, 3, 4);
        px(g, ox + 2 + i * 4, oy + 3, '#bcb8b2', 1, 3);
      }
      px(g, ox + 6, oy + 9, INK, 4, 6);
      px(g, ox + 7, oy + 10, '#4a3a2a', 2, 5);
      px(g, ox + 2, oy + 6, '#c8c4be', 12, 1);
      break;
    case 'village':
      grass(g, ox, oy, p, tx, ty);
      house(g, ox, oy, st.village === 'visited' ? '#6a8aa8' : '#c0463a', st.village === 'razed');
      if (st.village === 'open') {
        px(g, ox + 13, oy + 1, INK, 1, 6);
        px(g, ox + 14, oy + 1, '#f2d27a', 2, 2);
      }
      break;
    case 'house':
      if (indoor) stone(g, ox, oy, '#8c8a92', '#6a6870', tx, ty);
      else grass(g, ox, oy, p, tx, ty);
      house(g, ox, oy, '#7a5a3a', false);
      break;
    case 'wall':
      stone(g, ox, oy, '#7c7a84', '#4e4c56', tx, ty);
      px(g, ox, oy, '#9c9aa4', 16, 1);
      break;
    case 'cliff':
      px(g, ox, oy, p.rockDark, 16, 16);
      for (let i = 0; i < 6; i++) px(g, ox + Math.floor(hash2(tx, ty, i) * 14), oy + i * 3, p.rock, 3, 1);
      break;
    case 'tent':
      grass(g, ox, oy, p, tx, ty);
      for (let r = 0; r < 10; r++) {
        px(g, ox + 7 - r * 0.7, oy + 4 + r, INK, 2 + r * 1.4, 1);
        px(g, ox + 8 - r * 0.7, oy + 4 + r, r % 3 ? '#d8cca8' : '#b8ac88', r * 1.4, 1);
      }
      px(g, ox + 7, oy + 9, '#3a2a22', 2, 5);
      break;
    case 'gate':
      stone(g, ox, oy, '#7c7a84', '#4e4c56', tx, ty);
      px(g, ox + 3, oy + 3, INK, 10, 13);
      px(g, ox + 4, oy + 4, '#6a4a2a', 8, 12);
      px(g, ox + 8, oy + 4, '#5a3a20', 1, 12);
      px(g, ox + 4, oy + 8, '#3a2614', 8, 1);
      break;
    case 'throne':
      px(g, ox, oy, '#8a2a30', 16, 16);
      px(g, ox + 3, oy + 1, INK, 10, 14);
      px(g, ox + 4, oy + 2, '#d9b54a', 8, 12);
      px(g, ox + 5, oy + 3, '#7a2430', 6, 8);
      px(g, ox + 4, oy + 11, '#b8942e', 8, 3);
      break;
    case 'floor':
      stone(g, ox, oy, '#9a98a2', '#7a7882', tx, ty);
      break;
    case 'carpet':
      stone(g, ox, oy, '#9a98a2', '#7a7882', tx, ty);
      px(g, ox + 2, oy, '#9a2a32', 12, 16);
      px(g, ox + 3, oy, '#d9b54a', 1, 16);
      px(g, ox + 12, oy, '#d9b54a', 1, 16);
      break;
    case 'stairs':
      for (let i = 0; i < 4; i++) {
        px(g, ox, oy + i * 4, shade('#9a98a2', -i * 0.08), 16, 4);
        px(g, ox, oy + i * 4 + 3, '#5a5862', 16, 1);
      }
      break;
    case 'pillar':
      stone(g, ox, oy, '#9a98a2', '#7a7882', tx, ty);
      px(g, ox + 4, oy + 1, INK, 8, 15);
      px(g, ox + 5, oy + 2, '#d8d6de', 6, 13);
      px(g, ox + 9, oy + 2, '#a8a6b0', 2, 13);
      px(g, ox + 3, oy + 1, INK, 10, 2);
      px(g, ox + 3, oy + 13, INK, 10, 3);
      break;
    case 'door':
      stone(g, ox, oy, '#7c7a84', '#4e4c56', tx, ty);
      px(g, ox + 2, oy + 1, INK, 12, 15);
      px(g, ox + 3, oy + 2, '#7a5230', 10, 14);
      px(g, ox + 8, oy + 2, '#5a3a20', 1, 14);
      px(g, ox + 10, oy + 9, '#d9b54a', 1, 2);
      break;
    case 'ruins':
      if (indoor) stone(g, ox, oy, '#9a98a2', '#7a7882', tx, ty);
      else grass(g, ox, oy, p, tx, ty);
      px(g, ox + 2, oy + 8, INK, 5, 6);
      px(g, ox + 3, oy + 9, '#a8a4a0', 3, 4);
      px(g, ox + 9, oy + 4, INK, 4, 10);
      px(g, ox + 10, oy + 5, '#bcb8b2', 2, 8);
      px(g, ox + 7, oy + 13, '#8a8680', 3, 2);
      break;
    case 'blight':
      px(g, ox, oy, '#c8d4da', 16, 16);
      for (let i = 0; i < 5; i++) {
        const x = Math.floor(hash2(tx, ty, i) * 12);
        const y = Math.floor(hash2(ty, tx, i + 3) * 14);
        px(g, ox + x, oy + y, '#8a9aa8', 4, 1);
        px(g, ox + x + 3, oy + y + 1, '#8a9aa8', 1, 2);
      }
      px(g, ox + 6, oy + 6, '#eef6ff', 2, 2);
      break;
  }
}

function linksAt(terrain: TerrainId[][], x: number, y: number): [boolean, boolean, boolean, boolean] | undefined {
  if (terrain[y][x] !== 'road') return undefined;
  const at = (xx: number, yy: number) => {
    const row = terrain[yy];
    if (!row) return true; // roads run off the map edge
    const t = row[xx];
    return t === undefined ? true : ROADLIKE.has(t);
  };
  return [at(x, y - 1), at(x + 1, y), at(x, y + 1), at(x - 1, y)];
}

/** Paint the whole map into a w*16 × h*16 canvas. */
export function renderTerrain(terrain: TerrainId[][], biome: Biome, villages: Record<string, 'open' | 'visited' | 'razed'>): HTMLCanvasElement {
  const h = terrain.length;
  const w = terrain[0].length;
  const c = document.createElement('canvas');
  c.width = w * TILE;
  c.height = h * TILE;
  const g = c.getContext('2d')!;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) drawTile(g, terrain[y][x], x, y, biome, { village: villages[`${x},${y}`], links: linksAt(terrain, x, y) });
  const tint = BIOMES[biome].tint;
  if (tint) {
    g.fillStyle = tint;
    g.fillRect(0, 0, c.width, c.height);
  }
  return c;
}

export function repaintTile(c: HTMLCanvasElement, terrain: TerrainId[][], x: number, y: number, biome: Biome, st: TileState): void {
  const g = c.getContext('2d')!;
  drawTile(g, terrain[y][x], x, y, biome, st);
  const tint = BIOMES[biome].tint;
  if (tint) {
    g.fillStyle = tint;
    g.fillRect(x * TILE, y * TILE, TILE, TILE);
  }
}

/** Chest overlay sprite. */
export function drawChest(g: G, x: number, y: number, s: number, open: boolean) {
  const u = s / 16;
  g.fillStyle = INK;
  g.fillRect(x + 3 * u, y + 6 * u, 10 * u, 8 * u);
  g.fillStyle = open ? '#5a3a22' : '#9a6232';
  g.fillRect(x + 4 * u, y + 7 * u, 8 * u, 6 * u);
  g.fillStyle = '#d9b54a';
  g.fillRect(x + 4 * u, y + 9 * u, 8 * u, 1 * u);
  g.fillRect(x + 7 * u, y + 9 * u, 2 * u, 2 * u);
}
