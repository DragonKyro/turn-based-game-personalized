// Pixel-art map sprites, composed from ASCII templates (body + head + weapon)
// and recoloured per team / character. Each sprite is rendered once to a small
// offscreen canvas (2 idle frames + a greyed "done" frame) and cached.

import { getClass } from '@/game/data/classes';
import { CAST } from '@/content/cast';
import type { SpriteBody, Team } from '@/game/types';
import { INK, TEAM_COLORS } from './palette';
import { shade } from './portrait';

type Tpl = string[];

// ── Bodies ─────────────────────────────────────────────────────────────
// Keys: o ink · s/S skin · e eye · p/P/q team colour · y gold · L leather ·
// b boots · a/A/m metal · w/W cloth light/shade · c cape · m/M horse ·
// n mane/handle · g/G griffon · l tail · k/K blade.

interface BodyDef {
  tpl: Tpl;
  /** Offset of the head anchor relative to the foot body's head. */
  head: [number, number];
  /** Offset of the weapon anchor relative to the foot body's right hand. */
  hand: [number, number];
  /** Rows above this bob in the idle animation. */
  waist: number;
  /** Bodies with their own head (no head overlay). */
  ownHead?: boolean;
}

const FOOT: Tpl = [
  '................',
  '................',
  '................',
  '................',
  '.....oooooo.....',
  '....osssssso....',
  '....osssssSo....',
  '....osesseSo....',
  '....osssssSo....',
  '.....oSSSSo.....',
  '....oqpppppo....',
  '...oqqppppPPo...',
  '..osoqpppPPoso..',
  '..oSoqpppPPoSo..',
  '...ooyyyyyyoo...',
  '....oPPPPPPo....',
  '....oPPooPPo....',
  '....oLLooLLo....',
  '....obboobbo....',
  '.....oo..oo.....',
];

const ARMOR: Tpl = [
  '................',
  '................',
  '................',
  '................',
  '.....oooooo.....',
  '....osssssso....',
  '....osssssSo....',
  '....osesseSo....',
  '....osssssSo....',
  '...ooaSSSSaoo...',
  '..oaaqppppPaao..',
  '.oaaaqppppPaaao.',
  'oyyyoqppppPoaso.',
  'oypyoqppppPoaso.',
  'oypyoyyyyyyoAo..',
  'oyyyoAAAAAAo....',
  '.ooooAAooAAo....',
  '....oAAooAAo....',
  '....obboobbo....',
  '.....oo..oo.....',
];

const ROBE: Tpl = [
  '................',
  '................',
  '................',
  '................',
  '.....oooooo.....',
  '....osssssso....',
  '....osssssSo....',
  '....osesseSo....',
  '....osssssSo....',
  '.....oSSSSo.....',
  '....oqpppppo....',
  '...oqqpppppPo...',
  '..osoqpwwpPoso..',
  '..oSoqpwwpPoSo..',
  '...oqqpwwpPPo...',
  '...oqppwwppPo...',
  '..oqqppwwppPPo..',
  '..oqpppwwpppPo..',
  '..oPPPPPPPPPPo..',
  '...oooooooooo...',
];

const HORSE: Tpl = [
  '....................',
  '....................',
  '........oooooo......',
  '.......osssssso.....',
  '.......osssssSo.....',
  '.......osesseSo.....',
  '.......osssssSo..on.',
  '........oSSSSo..omno',
  '.......oqppppPoommmo',
  '......oqqpppPPonmmeo',
  '......osqppPPsonmmmo',
  '.oo..oyyyyyyyyonmmMo',
  'onno.opppppppppommo.',
  'onnoommmPpppPmmmmo..',
  '.onommmmmmmmmmmmmo..',
  '..oommmmmmmmmmmMMo..',
  '...oMMMMMMMMMMMMMo..',
  '...oMMo......oMMo...',
  '...oMMo......oMMo...',
  '...obbo......obbo...',
];

const GRIFFON: Tpl = [
  '....................',
  '....................',
  '........oooooo......',
  '.oo....osssssso.....',
  'owwo...osssssSo.....',
  'owwwo..osesseSo.....',
  '.owwwo.osssssSo.oo..',
  '.owwWwo.oSSSSo.owwo.',
  '..owWwwoqppppPoowweo',
  '...oWwwoqqppPPowwyyo',
  '....oWwosqppPPsowwyo',
  '.oo..ooyyyyyyyyowwo.',
  'ollo.opppppppppowwo.',
  'ollooggggPpppPgggwo.',
  '.ologggggggggggggo..',
  '..ooggggggggggggGGo.',
  '...oGGGGGGGGGGGGGGo.',
  '...oGGo......oyyo...',
  '...oGGo......oyyo...',
  '...oyyo.....oyyyyo..',
];

const WOLF: Tpl = [
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '............o.o.....',
  '...........owowo....',
  '..........owwwwwo...',
  '.oo......owwwewwwoo.',
  'owWoooooowwwwwwwwwwo',
  '.owWwwwbwwwwwwwWWoo.',
  '..owwwwwwwbwwwwWo...',
  '..oWWWWWWWWWWWWWo...',
  '..oWWo.oWo..oWWo....',
  '..oWo..oWo...oWo....',
  '..ooo..ooo...ooo....',
];

const WRAITH: Tpl = [
  '................',
  '................',
  '................',
  '......oooo......',
  '.....oWWWWo.....',
  '....oWWWWWWo....',
  '...oWWooooWWo...',
  '...oWoeooeoWo...',
  '...oWooooooWo...',
  '...oWWooooWWo...',
  '..oWWWWWWWWWWo..',
  '.owWWWWWWWWWWwo.',
  '.ow.oWWWWWWo.wo.',
  '..o.oWWbWWWo.o..',
  '....oWWWWWWo....',
  '....oWWWwWWo....',
  '.....oWWwWo.....',
  '.....oWo.oWo....',
  '......o...o.....',
  '................',
];

const WYRM: Tpl = [
  '........................',
  '........................',
  '..................oo....',
  '.................owwo...',
  '................owWWwo..',
  '...............owWeWWwo.',
  '..............owWWWWWWWo',
  '.............owWWWkWkWo.',
  '............owWWWoooooo.',
  '...o.......owWWWo.......',
  '..owo.....owWWWWo.......',
  '..oWwo...owWWWWWo.......',
  '...oWwoooWWWbWWWWo......',
  '....oWWWWWWWWWWWWWo.....',
  '.....oWWbWWWWWWbWWWo....',
  '......oWWWWWWWWWWWWo....',
  '......oGGGGGGGGGGGGGo...',
  '......oGGo..oGGo.oGGo...',
  '......oyyo..oyyo.oyyo...',
  '.......oo....oo...oo....',
];

const BODIES: Record<SpriteBody, BodyDef> = {
  foot: { tpl: FOOT, head: [0, 0], hand: [0, 0], waist: 14 },
  armor: { tpl: ARMOR, head: [0, 0], hand: [1, 0], waist: 14 },
  robe: { tpl: ROBE, head: [0, 0], hand: [0, 0], waist: 12 },
  horse: { tpl: HORSE, head: [3, -2], hand: [1, -2], waist: 11 },
  griffon: { tpl: GRIFFON, head: [3, -2], hand: [1, -2], waist: 11 },
  wolf: { tpl: WOLF, head: [0, 0], hand: [0, 0], waist: 14, ownHead: true },
  wraith: { tpl: WRAITH, head: [0, 0], hand: [0, 0], waist: 20, ownHead: true },
  wyrm: { tpl: WYRM, head: [0, 0], hand: [0, 0], waist: 15, ownHead: true },
  husk: { tpl: FOOT, head: [0, 0], hand: [0, 0], waist: 14 },
};

// ── Heads (drawn over the foot head; '.' = transparent) ──────────────────
const HEADS: Record<string, Tpl> = {
  hair: [
    '................',
    '................',
    '.....oooooo.....',
    '....ohhhhhhho...',
    '...ohhhhhhhhho..',
    '...ohjjhhhhhHo..',
    '...oh.hh..hhHo..',
    '...oH......Ho...',
  ],
  long: [
    '................',
    '................',
    '.....oooooo.....',
    '....ohhhhhhho...',
    '...ohhhhhhhhho..',
    '...ohjjhhhhhHo..',
    '...oh.hh..hhHo..',
    '...oH......Ho...',
    '...oH......Ho...',
    '...oHo....oHo...',
    '....o......o....',
  ],
  helm: [
    '................',
    '.......pq.......',
    '.....oooooo.....',
    '....oaaaaaamo...',
    '...oaaaaaaammo..',
    '...oAAAAAAAAAo..',
    '...oA......Ao...',
  ],
  greathelm: [
    '................',
    '.......pq.......',
    '.....oooooo.....',
    '....oaaaaaamo...',
    '...oaaaaaaammo..',
    '...oammmmmmmAo..',
    '...oaooooooAAo..',
    '...oammmmmmmAo..',
    '...oaaaaaaaAAo..',
    '....oAAAAAAAo...',
  ],
  hood: [
    '................',
    '................',
    '......oooo......',
    '.....oPPPPo.....',
    '....oPPPPPPo....',
    '...oPPPPPPPPo...',
    '...oP......Po...',
    '...oP......Po...',
    '...oP......Po...',
    '....oP....Po....',
  ],
  bandana: [
    '................',
    '................',
    '.....oooooo.....',
    '....ohhhhhhho...',
    '...orrrrrrrrro..',
    '...orRRRRRRRRoo.',
    '...oh.hh..hhHorr',
    '...oH......Ho.o.',
  ],
  fur: [
    '................',
    '................',
    '....oooooooo....',
    '...owwWwwWwwo...',
    '..owwwWwwwWwwo..',
    '..oWwwwwwwwwWo..',
    '...oh.hh..hhHo..',
    '...oH......Ho...',
  ],
  circlet: [
    '................',
    '................',
    '.....oooooo.....',
    '....ohhhhhhho...',
    '...ohhhhhhhhho..',
    '...oyyyyyyyyyo..',
    '...oh.hh..hhHo..',
    '...oH......Ho...',
    '...oH......Ho...',
    '...oHo....oHo...',
    '....o......o....',
  ],
  crown: [
    '................',
    '....o.o.o.o.....',
    '....oyoyoyo.....',
    '....oyyyyyyyo...',
    '...ohhhhhhhhho..',
    '...ohjjhhhhhHo..',
    '...oh.hh..hhHo..',
    '...oH......Ho...',
    '...oH......Ho...',
  ],
  mitre: [
    '.......oo.......',
    '......owwo......',
    '.....owywwo.....',
    '....owwywwwo....',
    '...owwwywwwwo...',
    '...oyyyyyyyyo...',
    '...oh......ho...',
    '...oH......Ho...',
  ],
  horned: [
    '.oo..........oo.',
    '.owo........owo.',
    '..owo......owo..',
    '...owaaaaaawo...',
    '...oaaaaaaammo..',
    '...oAAAAAAAAAo..',
    '...oA......Ao...',
  ],
};

// ── Weapons (anchored at the foot body's right hand) ────────────────────
const WEAPONS: Record<string, Tpl> = {
  sword: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '.............o..',
    '............oko.',
    '............oko.',
    '............oko.',
    '............oKo.',
    '............oKo.',
    '...........oyyyo',
    '.............n..',
    '.............n..',
  ],
  lance: [
    '.............o..',
    '............oko.',
    '............oko.',
    '............oKo.',
    '............oyo.',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............N..',
  ],
  axe: [
    '................',
    '................',
    '................',
    '................',
    '..............o.',
    '.............oao',
    '.............naa',
    '.............naa',
    '.............nao',
    '.............no.',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............N..',
  ],
  bow: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '.............n..',
    '............wNn.',
    '............w.n.',
    '............w..n',
    '............w..n',
    '............w..n',
    '............w..n',
    '............w..n',
    '............w.n.',
    '............wNn.',
    '.............n..',
  ],
  staff: [
    '................',
    '............oyo.',
    '...........oyqyo',
    '............oyo.',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............n..',
    '.............N..',
  ],
  tome: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '...........oooo.',
    '...........oPwwo',
    '...........oPwwo',
    '...........oPyyo',
    '...........oooo.',
  ],
  dagger: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '.............o..',
    '............oko.',
    '............oKo.',
    '...........oyyyo',
    '.............n..',
  ],
  none: [],
};

const CAPE: Tpl = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...oc...........',
  '..occ...........',
  '..occ...........',
  '.occc...........',
  '.occc...........',
  '.occc...........',
  '.occo...........',
  '..oo............',
];

export interface SpriteSpec {
  classId: string;
  team: Team;
  charId?: string;
}

export interface SpriteFrames {
  w: number;
  h: number;
  frames: [HTMLCanvasElement, HTMLCanvasElement];
  done: HTMLCanvasElement;
  /** White silhouette for hit flashes. */
  white: HTMLCanvasElement;
}

const HAIR_POOL = ['#5a3a24', '#2a2420', '#8a5a2a', '#c8a050', '#6a4a3a', '#3a2a2a', '#a07040'];
const SKIN_POOL = ['#f0c8a0', '#e0b088', '#c99872', '#f4d4b8', '#a87452'];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function paletteFor(spec: SpriteSpec, body: SpriteBody): Record<string, string> {
  const t = TEAM_COLORS[spec.team];
  const cast = spec.charId ? CAST[spec.charId] : undefined;
  const h = hash(spec.charId ?? spec.classId);
  let skin = cast?.portrait?.skin ?? SKIN_POOL[h % SKIN_POOL.length];
  let hair = cast?.hair ?? cast?.portrait?.hair ?? HAIR_POOL[(h >>> 3) % HAIR_POOL.length];
  if (body === 'husk') {
    skin = '#b8c4cc';
    hair = '#d8dde2';
  }
  const pal: Record<string, string> = {
    o: INK,
    s: skin,
    S: shade(skin, -0.2),
    e: body === 'wolf' || body === 'wyrm' ? '#e04848' : body === 'wraith' ? '#7ff0ff' : '#241820',
    h: hair,
    H: shade(hair, -0.3),
    j: shade(hair, 0.3),
    p: t.p,
    P: t.P,
    q: t.q,
    c: t.P,
    y: '#e0b84a',
    L: '#5a3a26',
    b: '#2e2228',
    a: '#d0d6e0',
    A: '#7a8292',
    m: body === 'horse' ? (spec.charId === 'odessa' ? '#3a3036' : spec.charId === 'brann' ? '#e8e2d6' : '#8a5a36') : '#a8b0be',
    M: body === 'horse' ? (spec.charId === 'odessa' ? '#241e22' : spec.charId === 'brann' ? '#b0a898' : '#603c22') : '#a8b0be',
    n: body === 'horse' ? '#3a2618' : '#7a5232',
    N: '#4a3220',
    w: body === 'wolf' ? '#d8dce4' : body === 'wraith' ? '#d8dcf0' : body === 'wyrm' ? '#c8d4e0' : '#f2ede0',
    W: body === 'wolf' ? '#9aa2b2' : body === 'wraith' ? '#8a90b4' : body === 'wyrm' ? '#7c8ca4' : '#b8b0a0',
    g: '#c8a46a',
    G: '#8f6e3e',
    l: '#c8a46a',
    k: '#eef2f8',
    K: '#9aa4b4',
    r: '#b83a32',
    R: '#7a2420',
    B: '#a0c8ff',
  };
  pal.b = body === 'wolf' || body === 'wyrm' || body === 'wraith' ? '#a8d8f0' : pal.b;
  if (body === 'wyrm') {
    pal.G = '#4c5a70';
    pal.k = '#f0f0f0';
  }
  if (spec.classId === 'villager') {
    pal.p = '#9a7a52';
    pal.P = '#6a5034';
    pal.q = '#c4a274';
  }
  if (body === 'husk') {
    pal.p = '#7a7a7e';
    pal.P = '#55555a';
    pal.q = '#9a9aa0';
  }
  return pal;
}

function stamp(px: (string | null)[][], tpl: Tpl, dx: number, dy: number, pal: Record<string, string>): void {
  for (let y = 0; y < tpl.length; y++) {
    const row = tpl[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const ty = y + dy;
      const tx = x + dx;
      if (ty < 0 || tx < 0 || ty >= px.length || tx >= px[0].length) continue;
      const col = pal[ch];
      if (!col) throw new Error(`Sprite palette has no "${ch}"`);
      px[ty][tx] = col;
    }
  }
}

function headFor(spec: SpriteSpec, classHead: string | undefined): string {
  if (spec.charId) {
    const style = CAST[spec.charId]?.portrait?.hairStyle;
    const longHair = style === 'long' || style === 'braid' || style === 'twin_braids' || style === 'ponytail';
    // Named characters show their hair unless the class wears a helmet.
    if (classHead === 'hair' || classHead === undefined) return longHair ? 'long' : 'hair';
    if (classHead === 'circlet' || classHead === 'crown' || classHead === 'mitre') return classHead;
    if (classHead === 'hood' && longHair) return 'long';
    if (classHead === 'helm' && spec.charId) return longHair ? 'long' : 'hair';
  }
  return classHead ?? 'hair';
}

function toCanvas(px: (string | null)[][], grey = false, white = false): HTMLCanvasElement {
  const h = px.length;
  const w = px[0].length;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let col = px[y][x];
      if (!col) continue;
      if (white) col = '#ffffff';
      else if (grey) {
        const n = parseInt(col.slice(1), 16);
        const l = Math.round(((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.55 + (n & 255) * 0.15);
        const v = Math.round(l * 0.75 + 30);
        col = `rgb(${v},${v},${v + 6})`;
      }
      g.fillStyle = col;
      g.fillRect(x, y, 1, 1);
    }
  return c;
}

const cache = new Map<string, SpriteFrames>();

export function spriteFor(spec: SpriteSpec): SpriteFrames {
  const key = `${spec.classId}|${spec.team}|${spec.charId ?? ''}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const cls = getClass(spec.classId);
  const body = BODIES[cls.sprite.body];
  const pal = paletteFor(spec, cls.sprite.body);
  const tpl = body.tpl;
  const w = tpl[0].length;
  const h = tpl.length;
  for (const r of tpl) if (r.length !== w) throw new Error(`Body ${cls.sprite.body} has ragged rows`);
  const blank = () => Array.from({ length: h }, () => Array<string | null>(w).fill(null));

  const layer = blank();
  if (cls.sprite.cape) stamp(layer, CAPE, body.hand[0] + (cls.sprite.body === 'horse' || cls.sprite.body === 'griffon' ? 4 : 0), body.hand[1], pal);
  stamp(layer, tpl, 0, 0, pal);
  if (!body.ownHead) {
    const head = HEADS[headFor(spec, cls.sprite.head)];
    if (head) stamp(layer, head, body.head[0], body.head[1], pal);
    const weapon = WEAPONS[cls.sprite.weapon ?? 'none'] ?? [];
    stamp(layer, weapon, body.hand[0], body.hand[1], pal);
  }

  // Idle frame 2: everything above the waist sinks a pixel.
  const f2 = blank();
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (y < body.waist) {
        if (y + 1 < h && layer[y][x]) f2[y + 1][x] = layer[y][x];
      } else if (layer[y][x] && !f2[y][x]) f2[y][x] = layer[y][x];
    }
  if (body.waist >= h) {
    // Floating bodies bob as a whole: frame 2 = shifted up instead.
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) f2[y][x] = y + 1 < h ? layer[y + 1][x] : null;
  }
  const out: SpriteFrames = { w, h, frames: [toCanvas(layer), toCanvas(f2)], done: toCanvas(layer, true), white: toCanvas(layer, false, true) };
  cache.set(key, out);
  return out;
}

/** For tests / previews: all body ids. */
export const SPRITE_BODIES = Object.keys(BODIES) as SpriteBody[];
