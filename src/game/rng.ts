// Seeded RNG (mulberry32). The state is a single uint32 stored in the battle,
// so a suspended battle replays identically.

export interface RngHolder {
  rng: number;
}

export function nextRandom(h: RngHolder): number {
  let t = (h.rng = (h.rng + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Integer in [0, 100). */
export const roll100 = (h: RngHolder) => Math.floor(nextRandom(h) * 100);

/** Two-roll hit: the displayed hit chance is the average of two rolls (kind to high hit rates). */
export const rollHit = (h: RngHolder, hit: number) => (roll100(h) + roll100(h)) / 2 < hit;

/** Single-roll check for crits and skills. */
export const rollChance = (h: RngHolder, pct: number) => roll100(h) < pct;

export function seedFrom(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Stateless deterministic hash → [0,1), for art variation. */
export function hash2(x: number, y: number, seed = 0): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
