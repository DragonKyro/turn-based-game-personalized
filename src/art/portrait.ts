// Parametric bust portraits drawn as SVG strings. One spec per cast member;
// expressions change brows, eyes and mouth only. Rendered once per
// (speaker, expression) to a data URL and cached.

export type HairStyle =
  | 'short'
  | 'swept'
  | 'long'
  | 'ponytail'
  | 'braid'
  | 'bun'
  | 'cropped'
  | 'bald'
  | 'wild'
  | 'curly'
  | 'twin_braids'
  | 'undercut'
  | 'hood'
  | 'helm';

export type Outfit = 'armor' | 'robe' | 'leather' | 'cloak' | 'fur' | 'vestment' | 'noble' | 'rags';
export type Face = 'soft' | 'square' | 'sharp' | 'round' | 'long';
export type Extra =
  | 'scar'
  | 'eyepatch'
  | 'circlet'
  | 'crown'
  | 'earring'
  | 'freckles'
  | 'warpaint'
  | 'wrinkles'
  | 'mitre'
  | 'bandana'
  | 'feather'
  | 'fey_ears'
  | 'blight'
  | 'beard_full'
  | 'beard_short'
  | 'stubble'
  | 'mustache'
  | 'goatee'
  | 'pendant'
  | 'thornmark';

export type Expression = 'neutral' | 'happy' | 'angry' | 'sad' | 'surprised' | 'smirk' | 'determined' | 'hurt';
export const EXPRESSIONS: Expression[] = ['neutral', 'happy', 'angry', 'sad', 'surprised', 'smirk', 'determined', 'hurt'];

export interface PortraitSpec {
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  eyes: string;
  face?: Face;
  outfit: Outfit;
  color: string;
  trim?: string;
  extras?: Extra[];
  /** Backdrop tint for the portrait frame. */
  bg?: string;
  brows?: 'thin' | 'thick';
}

const INK = '#1c1420';

// ── colour helpers ──
function hex(c: string): [number, number, number] {
  const v = c.replace('#', '');
  const n = parseInt(v.length === 3 ? v.replace(/./g, (x) => x + x) : v, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function shade(c: string, f: number): string {
  const [r, g, b] = hex(c);
  const m = (x: number) => Math.max(0, Math.min(255, Math.round(f < 0 ? x * (1 + f) : x + (255 - x) * f)));
  return `#${[m(r), m(g), m(b)].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

const FACES: Record<Face, string> = {
  soft: 'M38 52 Q38 29 60 29 Q82 29 82 52 L82 62 Q81 79 60 88 Q39 79 38 62 Z',
  square: 'M38 50 Q38 29 60 29 Q82 29 82 50 L82 70 Q80 82 67 86 L53 86 Q40 82 38 70 Z',
  sharp: 'M39 52 Q39 29 60 29 Q81 29 81 52 L80 64 Q76 80 60 90 Q44 80 40 64 Z',
  round: 'M37 54 Q37 29 60 29 Q83 29 83 54 Q83 84 60 87 Q37 84 37 54 Z',
  long: 'M39 50 Q39 27 60 27 Q81 27 81 50 L81 70 Q79 86 60 92 Q41 86 39 70 Z',
};

function chin(face: Face): number {
  return face === 'long' ? 92 : face === 'sharp' ? 90 : 87;
}

// ── body ──
function outfit(sp: PortraitSpec): string {
  const c = sp.color;
  const d = shade(c, -0.35);
  const t = sp.trim ?? shade(c, 0.45);
  const metal = '#b9c0cc';
  const metalD = '#6d7484';
  const base = `<path d="M8 140 Q10 112 34 104 L50 98 L70 98 L86 104 Q110 112 112 140 Z" fill="${c}" stroke="${INK}" stroke-width="1.6"/>`;
  switch (sp.outfit) {
    case 'armor':
      return (
        base +
        `<path d="M44 100 L60 120 L76 100 L76 140 L44 140 Z" fill="${d}" opacity=".5"/>` +
        `<path d="M10 140 Q8 116 26 106 Q40 102 46 112 Q44 126 34 140 Z" fill="${metal}" stroke="${INK}" stroke-width="1.6"/>` +
        `<path d="M110 140 Q112 116 94 106 Q80 102 74 112 Q76 126 86 140 Z" fill="${metal}" stroke="${INK}" stroke-width="1.6"/>` +
        `<path d="M14 128 Q24 118 40 118" fill="none" stroke="${metalD}" stroke-width="1.4"/><path d="M106 128 Q96 118 80 118" fill="none" stroke="${metalD}" stroke-width="1.4"/>` +
        `<path d="M46 96 L74 96 L72 106 Q60 110 48 106 Z" fill="${metal}" stroke="${INK}" stroke-width="1.4"/>` +
        `<path d="M54 116 L60 108 L66 116 L60 124 Z" fill="${t}" stroke="${INK}" stroke-width="1"/>`
      );
    case 'robe':
      return (
        base +
        `<path d="M46 98 Q60 112 74 98 L72 140 L48 140 Z" fill="${d}" opacity=".45"/>` +
        `<path d="M42 100 Q60 116 78 100" fill="none" stroke="${t}" stroke-width="3"/>` +
        `<path d="M60 112 L60 140" stroke="${t}" stroke-width="2.4"/>`
      );
    case 'vestment':
      return (
        base +
        `<path d="M44 99 L52 140 L68 140 L76 99 Q60 108 44 99 Z" fill="#efe7d4" stroke="${INK}" stroke-width="1.2"/>` +
        `<path d="M50 104 L54 140 M70 104 L66 140" stroke="${t}" stroke-width="3"/>` +
        `<path d="M57 118 h6 M60 115 v8" stroke="${t}" stroke-width="2"/>`
      );
    case 'leather':
      return (
        base.replace(c, '#7a5235') +
        `<path d="M40 102 Q60 112 80 102 L78 140 L42 140 Z" fill="${c}" stroke="${INK}" stroke-width="1.2"/>` +
        `<path d="M30 108 L86 140" stroke="#3c2618" stroke-width="5"/><circle cx="58" cy="124" r="3" fill="#d8b25a" stroke="${INK}" stroke-width="1"/>`
      );
    case 'cloak':
      return (
        base +
        `<path d="M8 140 Q12 108 40 100 Q52 112 60 112 Q68 112 80 100 Q108 108 112 140 Z" fill="${d}" stroke="${INK}" stroke-width="1.6"/>` +
        `<circle cx="60" cy="108" r="4" fill="${t}" stroke="${INK}" stroke-width="1.2"/>`
      );
    case 'fur':
      return (
        base +
        `<path d="M14 122 Q12 104 30 100 Q34 94 42 98 Q48 92 54 98 Q60 92 66 98 Q72 92 78 98 Q86 94 90 100 Q108 104 106 122 Q96 116 86 120 Q76 112 66 118 Q60 112 54 118 Q44 112 34 120 Q24 116 14 122 Z" fill="#d9cdb8" stroke="${INK}" stroke-width="1.4"/>` +
        `<path d="M30 110 q4 4 0 8 M46 106 q4 4 0 8 M74 106 q4 4 0 8 M90 110 q4 4 0 8" stroke="#a89a82" stroke-width="1.2" fill="none"/>`
      );
    case 'noble':
      return (
        base +
        `<path d="M42 96 L50 108 L60 100 L70 108 L78 96 L82 104 L70 116 L60 108 L50 116 L38 104 Z" fill="${t}" stroke="${INK}" stroke-width="1.2"/>` +
        `<path d="M60 116 v24" stroke="${d}" stroke-width="2"/><circle cx="60" cy="124" r="2" fill="${t}"/><circle cx="60" cy="133" r="2" fill="${t}"/>`
      );
    case 'rags':
      return (
        base.replace(c, shade(c, -0.15)) +
        `<path d="M24 120 l6 -6 l4 8 l6 -4 M84 118 l6 4 l4 -8 l6 6" stroke="${d}" stroke-width="1.6" fill="none"/>` +
        `<path d="M44 100 Q60 108 76 100" stroke="${d}" stroke-width="2" fill="none"/>`
      );
  }
}

// ── hair ──
function hairBack(sp: PortraitSpec): string {
  const h = sp.hair;
  const d = shade(h, -0.3);
  const st = `fill="${h}" stroke="${INK}" stroke-width="1.6"`;
  switch (sp.hairStyle) {
    case 'long':
      return `<path d="M34 50 Q32 26 60 22 Q88 26 86 50 L90 112 Q76 120 70 104 L50 104 Q44 120 30 112 Z" ${st}/><path d="M38 70 L36 108 M82 70 L84 108" stroke="${d}" stroke-width="1.4"/>`;
    case 'braid':
      return `<path d="M36 50 Q34 26 60 22 Q86 26 84 50 L84 74 L36 74 Z" ${st}/>` + [0, 1, 2, 3, 4].map((i) => `<ellipse cx="${84 - i * 1.5}" cy="${82 + i * 9}" rx="6" ry="5.5" fill="${h}" stroke="${INK}" stroke-width="1.3"/>`).join('');
    case 'twin_braids':
      return (
        `<path d="M36 50 Q34 26 60 22 Q86 26 84 50 L84 72 L36 72 Z" ${st}/>` +
        [0, 1, 2, 3].map((i) => `<ellipse cx="${36 - i}" cy="${80 + i * 8}" rx="5" ry="5" fill="${h}" stroke="${INK}" stroke-width="1.2"/><ellipse cx="${84 + i}" cy="${80 + i * 8}" rx="5" ry="5" fill="${h}" stroke="${INK}" stroke-width="1.2"/>`).join('')
      );
    case 'ponytail':
      return `<path d="M36 50 Q34 26 60 22 Q86 26 84 50 L84 66 L36 66 Z" ${st}/><path d="M80 34 Q104 40 98 76 Q96 92 88 100 Q92 76 84 58 Z" ${st}/>`;
    case 'wild':
      return `<path d="M30 60 Q22 40 34 30 Q34 16 52 18 Q60 10 70 18 Q88 14 88 30 Q100 38 92 60 Q98 76 88 86 L32 86 Q22 76 30 60 Z" ${st}/>`;
    case 'curly':
      return `<path d="M32 64 Q24 52 32 42 Q28 26 44 24 Q50 14 62 18 Q76 14 80 26 Q94 28 90 44 Q98 56 88 66 Q92 78 84 84 L36 84 Q28 78 32 64 Z" ${st}/>`;
    case 'bun':
      return `<circle cx="60" cy="20" r="10" ${st}/>`;
    case 'hood':
      return `<path d="M26 104 Q22 60 30 40 Q40 18 60 16 Q80 18 90 40 Q98 60 94 104 Z" fill="${sp.color}" stroke="${INK}" stroke-width="1.6"/><path d="M34 98 Q30 60 38 44" stroke="${shade(sp.color, -0.3)}" stroke-width="1.4" fill="none"/>`;
    default:
      return '';
  }
}

function hairFront(sp: PortraitSpec): string {
  const h = sp.hair;
  const hl = shade(h, 0.25);
  const st = `fill="${h}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
  switch (sp.hairStyle) {
    case 'short':
      return `<path d="M36 52 Q34 26 60 24 Q86 26 84 52 L80 44 L76 50 L72 40 L66 46 L62 38 L56 46 L50 38 L46 48 L42 42 Z" ${st}/><path d="M48 30 Q58 26 70 30" stroke="${hl}" stroke-width="2" fill="none"/>`;
    case 'swept':
      return `<path d="M36 54 Q34 26 60 24 Q86 26 84 54 L82 46 Q70 44 58 36 Q50 46 40 46 Z" ${st}/><path d="M50 30 Q62 28 74 34" stroke="${hl}" stroke-width="2" fill="none"/>`;
    case 'long':
    case 'braid':
    case 'twin_braids':
      return `<path d="M36 58 Q34 26 60 24 Q86 26 84 58 Q80 44 70 38 Q66 44 60 44 Q50 44 46 38 Q40 44 36 58 Z" ${st}/><path d="M60 26 L60 42" stroke="${shade(h, -0.3)}" stroke-width="1.4"/><path d="M46 30 Q52 28 56 30" stroke="${hl}" stroke-width="2" fill="none"/>`;
    case 'ponytail':
      return `<path d="M36 52 Q34 26 60 24 Q86 26 84 52 Q78 40 66 38 Q58 44 44 42 Q38 46 36 52 Z" ${st}/><path d="M50 30 Q60 27 70 31" stroke="${hl}" stroke-width="2" fill="none"/>`;
    case 'bun':
      return `<path d="M36 50 Q34 26 60 25 Q86 26 84 50 Q78 38 60 36 Q42 38 36 50 Z" ${st}/>`;
    case 'cropped':
      return `<path d="M37 48 Q36 27 60 26 Q84 27 83 48 Q78 36 60 34 Q42 36 37 48 Z" ${st}/>`;
    case 'wild':
      return `<path d="M34 56 Q32 30 46 26 Q60 20 74 26 Q88 30 86 56 L80 44 L76 52 L70 40 L64 50 L58 38 L52 50 L46 40 L42 52 Z" ${st}/>`;
    case 'curly':
      return `<path d="M36 52 Q34 28 60 26 Q86 28 84 52 Q80 42 74 44 Q70 36 62 40 Q56 34 50 40 Q42 38 40 46 Z" ${st}/>`;
    case 'undercut':
      return `<path d="M38 44 Q38 26 60 24 Q86 24 86 40 Q80 48 70 46 Q74 40 60 36 Q50 36 46 42 Z" ${st}/><path d="M38 46 L38 58 M82 46 L82 58" stroke="${shade(h, -0.2)}" stroke-width="3" opacity=".6"/>`;
    case 'hood':
      return `<path d="M38 50 Q40 32 60 30 Q80 32 82 50 Q74 38 60 37 Q46 38 38 50 Z" fill="${shade(sp.hair, -0.1)}" stroke="${INK}" stroke-width="1.2"/>`;
    case 'helm':
      return (
        `<path d="M34 58 Q32 22 60 20 Q88 22 86 58 L82 58 Q80 40 60 38 Q40 40 38 58 Z" fill="#aab2bf" stroke="${INK}" stroke-width="1.6"/>` +
        `<path d="M60 20 L60 40" stroke="#6d7484" stroke-width="2.4"/><path d="M36 50 Q60 44 84 50" stroke="#6d7484" stroke-width="1.4" fill="none"/>` +
        `<path d="M52 18 Q60 6 68 18" fill="${sp.color}" stroke="${INK}" stroke-width="1.2"/>`
      );
    case 'bald':
      return `<path d="M44 34 Q52 30 60 31" stroke="#ffffff" stroke-opacity=".35" stroke-width="2" fill="none"/>`;
  }
}

// ── face features ──
function eyes(sp: PortraitSpec, e: Expression): string {
  const iris = sp.eyes;
  const one = (cx: number, flip: boolean, patch: boolean) => {
    if (patch) return `<path d="M${cx - 7} 57 Q${cx} 54 ${cx + 7} 57 L${cx + 6} 64 Q${cx} 67 ${cx - 6} 64 Z" fill="${INK}"/><path d="M36 50 L84 46" stroke="${INK}" stroke-width="1.4"/>`;
    if (e === 'happy') return `<path d="M${cx - 5} 61 Q${cx} 55 ${cx + 5} 61" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    if (e === 'hurt') return `<path d="M${cx - 5} ${flip ? 59 : 61} L${cx + 5} 60 L${cx - 5} ${flip ? 61 : 59}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`;
    const ry = e === 'surprised' ? 4.2 : e === 'angry' || e === 'determined' ? 2.6 : 3.3;
    const lid = e === 'sad' ? `<path d="M${cx - 5.5} 58.5 Q${cx} 57 ${cx + 5.5} 58.5" stroke="${INK}" stroke-width="2.2" fill="none"/>` : '';
    return (
      `<ellipse cx="${cx}" cy="60" rx="5.2" ry="${ry}" fill="#fbf7ef" stroke="${INK}" stroke-width="1.3"/>` +
      `<circle cx="${cx + (flip ? -0.6 : 0.6)}" cy="60.3" r="${Math.min(2.8, ry)}" fill="${iris}"/>` +
      `<circle cx="${cx + (flip ? -0.6 : 0.6)}" cy="60.3" r="1.2" fill="${INK}"/>` +
      `<circle cx="${cx + (flip ? -1.4 : -0.2)}" cy="59.2" r=".8" fill="#fff"/>` +
      `<path d="M${cx - 5.6} ${60 - ry + 0.4} Q${cx} ${60 - ry - 1.6} ${cx + 5.6} ${60 - ry + 0.4}" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>` +
      lid
    );
  };
  const patch = sp.extras?.includes('eyepatch') ?? false;
  return one(49, false, false) + one(71, true, patch);
}

function brows(sp: PortraitSpec, e: Expression): string {
  const w = sp.brows === 'thick' ? 3.2 : 2.2;
  const col = shade(sp.hair === '#f2efe6' ? '#9a9080' : sp.hair, -0.35);
  const pair = (l: [number, number, number, number], r: [number, number, number, number]) =>
    `<path d="M${l[0]} ${l[1]} L${l[2]} ${l[3]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${r[0]} ${r[1]} L${r[2]} ${r[3]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  switch (e) {
    case 'angry':
      return pair([43, 50, 55, 54], [77, 50, 65, 54]);
    case 'determined':
      return pair([43, 51, 55, 53], [77, 51, 65, 53]);
    case 'sad':
    case 'hurt':
      return pair([43, 54, 55, 50], [77, 54, 65, 50]);
    case 'surprised':
      return pair([43, 48, 55, 47], [77, 48, 65, 47]);
    case 'smirk':
      return pair([43, 52, 55, 52], [77, 48, 65, 50]);
    default:
      return pair([43, 52, 55, 51], [77, 52, 65, 51]);
  }
}

function mouth(e: Expression, lip: string): string {
  const s = `stroke="${INK}" stroke-width="1.6" stroke-linecap="round" fill="none"`;
  switch (e) {
    case 'happy':
      return `<path d="M52 76 Q60 84 68 76 Q60 79 52 76 Z" fill="#7c2f35" stroke="${INK}" stroke-width="1.4"/>`;
    case 'angry':
      return `<path d="M52 79 Q60 74 68 79 L66 80 Q60 77 54 80 Z" fill="#7c2f35" stroke="${INK}" stroke-width="1.4"/>`;
    case 'sad':
      return `<path d="M53 80 Q60 75 67 80" ${s}/>`;
    case 'surprised':
      return `<ellipse cx="60" cy="79" rx="3.4" ry="4" fill="#5c2228" stroke="${INK}" stroke-width="1.4"/>`;
    case 'smirk':
      return `<path d="M53 78 Q60 79 68 74" ${s}/>`;
    case 'determined':
      return `<path d="M53 78 L67 78" ${s}/>`;
    case 'hurt':
      return `<path d="M52 79 L56 77 L60 79 L64 77 L68 79" ${s}/>`;
    default:
      return `<path d="M54 78 Q60 80 66 78" ${s}/><path d="M57 81 Q60 82 63 81" stroke="${lip}" stroke-width="1.2" fill="none"/>`;
  }
}

function extras(sp: PortraitSpec): { under: string; over: string; beard: string } {
  let under = '';
  let over = '';
  let beard = '';
  const ex = sp.extras ?? [];
  const skinD = shade(sp.skin, -0.2);
  const hairC = sp.hair;
  const face = sp.face ?? 'soft';
  const cy = chin(face);
  for (const x of ex) {
    switch (x) {
      case 'scar':
        over += `<path d="M73 50 L67 70" stroke="#a5525a" stroke-width="1.6" stroke-linecap="round"/><path d="M69 56 l4 1 M68 62 l4 1" stroke="#a5525a" stroke-width="1"/>`;
        break;
      case 'freckles':
        over += [45, 48, 51, 69, 72, 75].map((fx, i) => `<circle cx="${fx}" cy="${67 + (i % 2)}" r=".8" fill="${shade(sp.skin, -0.35)}"/>`).join('');
        break;
      case 'wrinkles':
        over += `<path d="M42 64 q2 3 5 3 M78 64 q-2 3 -5 3 M50 47 q10 -2 20 0" stroke="${skinD}" stroke-width="1.1" fill="none"/>`;
        break;
      case 'warpaint':
        over += `<path d="M40 62 L56 66 M80 62 L64 66" stroke="#3b6ea8" stroke-width="2.6" stroke-linecap="round" opacity=".85"/><path d="M60 30 L60 44" stroke="#3b6ea8" stroke-width="2.4" opacity=".85"/>`;
        break;
      case 'blight':
        over += `<path d="M76 70 q4 -6 2 -12 M74 74 q6 2 8 -2 M44 72 q-4 -4 -2 -10" stroke="#c9d8e6" stroke-width="1.4" fill="none" opacity=".9"/>`;
        break;
      case 'earring':
        over += `<circle cx="84" cy="70" r="2" fill="#e3c25a" stroke="${INK}" stroke-width=".8"/>`;
        break;
      case 'beard_full':
        beard += `<path d="M38 60 Q40 84 50 92 Q60 102 70 92 Q80 84 82 60 Q80 74 70 76 Q60 72 50 76 Q40 74 38 60 Z" fill="${hairC}" stroke="${INK}" stroke-width="1.4"/><path d="M52 77 Q60 74 68 77" stroke="${shade(hairC, -0.3)}" stroke-width="2" fill="none"/>`;
        break;
      case 'beard_short':
        beard += `<path d="M42 70 Q46 ${cy} 60 ${cy + 2} Q74 ${cy} 78 70 Q72 82 60 82 Q48 82 42 70 Z" fill="${hairC}" stroke="${INK}" stroke-width="1.2" opacity=".95"/>`;
        break;
      case 'stubble':
        beard += `<path d="M42 70 Q46 ${cy - 1} 60 ${cy} Q74 ${cy - 1} 78 70 Q72 80 60 80 Q48 80 42 70 Z" fill="${shade(hairC, -0.2)}" opacity=".28"/>`;
        break;
      case 'mustache':
        beard += `<path d="M50 75 Q55 71 60 74 Q65 71 70 75 Q65 77 60 76 Q55 77 50 75 Z" fill="${hairC}" stroke="${INK}" stroke-width="1"/>`;
        break;
      case 'goatee':
        beard += `<path d="M55 82 Q60 ${cy + 4} 65 82 Q60 84 55 82 Z" fill="${hairC}" stroke="${INK}" stroke-width="1"/>`;
        break;
      case 'circlet':
        over += `<path d="M38 44 Q60 36 82 44" stroke="#d9b54a" stroke-width="2.4" fill="none"/><path d="M57 39 L60 34 L63 39 Z" fill="#7fd0c8" stroke="${INK}" stroke-width=".8"/>`;
        break;
      case 'crown':
        over += `<path d="M38 34 L42 20 L50 30 L60 14 L70 30 L78 20 L82 34 Q60 28 38 34 Z" fill="#2b2a2a" stroke="${INK}" stroke-width="1.4"/><path d="M42 20 l-2 -3 M60 14 l0 -4 M78 20 l2 -3" stroke="#2b2a2a" stroke-width="1.6"/><circle cx="60" cy="26" r="2" fill="#c43c4e"/>`;
        break;
      case 'mitre':
        over += `<path d="M42 36 Q44 10 60 6 Q76 10 78 36 Q60 30 42 36 Z" fill="#efe7d4" stroke="${INK}" stroke-width="1.4"/><path d="M60 8 L60 32 M54 18 L66 18" stroke="#c9a04a" stroke-width="2"/>`;
        break;
      case 'bandana':
        over += `<path d="M36 44 Q60 32 84 44 L84 50 Q60 40 36 50 Z" fill="#9b3a32" stroke="${INK}" stroke-width="1.2"/><path d="M84 46 l10 6 l-4 4 Z" fill="#9b3a32" stroke="${INK}" stroke-width="1"/>`;
        break;
      case 'feather':
        under += `<path d="M80 30 Q96 6 92 0 Q84 14 78 30 Z" fill="#c95b3c" stroke="${INK}" stroke-width="1.2"/>`;
        break;
      case 'fey_ears':
        under += `<path d="M38 56 L24 44 L38 68 Z M82 56 L96 44 L82 68 Z" fill="${sp.skin}" stroke="${INK}" stroke-width="1.4"/>`;
        break;
      case 'pendant':
        over += `<path d="M52 98 Q60 108 68 98" stroke="#c8b27a" stroke-width="1" fill="none"/><path d="M60 106 l3 4 l-3 4 l-3 -4 Z" fill="#5fb0c8" stroke="${INK}" stroke-width=".8"/>`;
        break;
      case 'thornmark':
        over += `<path d="M30 132 q6 -6 12 0 q6 6 12 0" stroke="#3a1d2a" stroke-width="2.2" fill="none"/>`;
        break;
      case 'eyepatch':
        break;
    }
  }
  return { under, over, beard };
}

export function portraitSvg(sp: PortraitSpec, e: Expression = 'neutral'): string {
  const face = sp.face ?? 'soft';
  const skin = sp.skin;
  const skinD = shade(skin, -0.16);
  const ex = extras(sp);
  const hood = sp.hairStyle === 'hood';
  const blush = e === 'happy' || e === 'smirk' ? `<ellipse cx="45" cy="70" rx="4" ry="2" fill="#e0727a" opacity=".35"/><ellipse cx="75" cy="70" rx="4" ry="2" fill="#e0727a" opacity=".35"/>` : '';
  const body = outfit(sp);
  const ears = sp.extras?.includes('fey_ears') || hood ? '' : `<path d="M38 58 Q31 58 33 66 Q35 72 39 70" fill="${skin}" stroke="${INK}" stroke-width="1.4"/><path d="M82 58 Q89 58 87 66 Q85 72 81 70" fill="${skin}" stroke="${INK}" stroke-width="1.4"/>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140">` +
    hairBack(sp) +
    body +
    `<path d="M51 82 L51 100 Q60 106 69 100 L69 82 Z" fill="${skinD}" stroke="${INK}" stroke-width="1.4"/>` +
    ex.under +
    ears +
    `<path d="${FACES[face]}" fill="${skin}" stroke="${INK}" stroke-width="1.6"/>` +
    `<path d="M70 34 Q82 40 82 56 L81 66 Q78 80 64 86 Q74 74 75 60 Q76 44 70 34 Z" fill="${skinD}" opacity=".55"/>` +
    blush +
    eyes(sp, e) +
    brows(sp, e) +
    `<path d="M60 63 Q58 69 57 71 Q60 72.5 62 71" stroke="${shade(skin, -0.35)}" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
    ex.beard +
    mouth(e, shade(skin, -0.25)) +
    ex.over +
    hairFront(sp) +
    `</svg>`
  );
}

const urlCache = new Map<string, string>();
export function portraitUrl(key: string, sp: PortraitSpec, e: Expression = 'neutral'): string {
  const k = `${key}:${e}`;
  let u = urlCache.get(k);
  if (!u) {
    u = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(portraitSvg(sp, e))}`;
    urlCache.set(k, u);
  }
  return u;
}
