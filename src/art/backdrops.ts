// Scene backdrops for dialogue: static layered SVG landscapes, built from a
// small kit and cached as data URLs. Nothing animates inside the SVG (that
// would repaint the whole screen every frame); embers are CSS on separate divs.

import { hash2 } from '@/game/rng';

const W = 1600;
const H = 900;

const sky = (id: string, stops: [number, string][]) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;

function ridge(y: number, amp: number, color: string, seed: number, step = 80, jag = true): string {
  let d = `M0 ${H} L0 ${y}`;
  for (let x = 0; x <= W + step; x += step) {
    const r = hash2(x, seed, 7);
    const yy = y - r * amp;
    if (jag) d += ` L${x} ${yy.toFixed(0)}`;
    else d += ` Q${x - step / 2} ${(yy - amp * 0.3).toFixed(0)} ${x} ${yy.toFixed(0)}`;
  }
  d += ` L${W} ${H} Z`;
  return `<path d="${d}" fill="${color}"/>`;
}

function pines(y: number, color: string, seed: number, size = 60, gap = 34): string {
  let out = '';
  for (let x = -20; x < W + 40; x += gap) {
    const r = hash2(x, seed, 3);
    const h = size * (0.7 + r * 0.6);
    const yy = y + r * 18;
    out += `<path d="M${x} ${yy} L${x + h * 0.32} ${yy - h} L${x + h * 0.64} ${yy} Z" fill="${color}"/>`;
  }
  return out + `<rect x="0" y="${y + 10}" width="${W}" height="${H - y}" fill="${color}"/>`;
}

function stars(seed: number, n = 90, maxY = 420): string {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = hash2(i, seed, 1) * W;
    const y = hash2(seed, i, 2) * maxY;
    const r = hash2(i, i, seed) * 1.8 + 0.4;
    out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity="${(0.3 + hash2(i, 9, seed) * 0.6).toFixed(2)}"/>`;
  }
  return out;
}

function wall(y: number, color: string, top: string, tower = true): string {
  let out = `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${color}"/>`;
  for (let x = 0; x < W; x += 60) out += `<rect x="${x}" y="${y - 26}" width="34" height="28" fill="${color}"/>`;
  out += `<rect x="0" y="${y}" width="${W}" height="6" fill="${top}"/>`;
  for (let r = 0; r < 6; r++) for (let x = (r % 2) * 40; x < W; x += 80) out += `<rect x="${x}" y="${y + 30 + r * 40}" width="78" height="2" fill="${top}" opacity=".35"/>`;
  if (tower) {
    out += `<rect x="1080" y="${y - 220}" width="180" height="240" fill="${color}"/>`;
    for (let x = 1080; x < 1260; x += 45) out += `<rect x="${x}" y="${y - 250}" width="28" height="32" fill="${color}"/>`;
    out += `<rect x="1150" y="${y - 160}" width="34" height="56" rx="17" fill="#1a1622"/>`;
  }
  return out;
}

function houses(y: number, color: string, roof: string, lit: string | null, seed: number, burning = false): string {
  let out = '';
  for (let i = 0; i < 7; i++) {
    const x = 60 + i * 230 + hash2(i, seed, 4) * 60;
    const w = 150 + hash2(i, seed, 5) * 60;
    const h = 100 + hash2(i, seed, 6) * 50;
    out += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${color}"/>`;
    out += `<path d="M${x - 14} ${y - h} L${x + w / 2} ${y - h - 70} L${x + w + 14} ${y - h} Z" fill="${burning && i % 2 ? '#2a1a1a' : roof}"/>`;
    if (lit) out += `<rect x="${x + 24}" y="${y - h + 30}" width="22" height="26" fill="${lit}"/><rect x="${x + w - 48}" y="${y - h + 30}" width="22" height="26" fill="${lit}"/>`;
    if (burning && i % 2) out += `<path d="M${x + 10} ${y - h - 10} Q${x + w / 2} ${y - h - 160} ${x + w - 10} ${y - h - 10} Z" fill="#ff7a2a" opacity=".75"/><path d="M${x + 40} ${y - h - 10} Q${x + w / 2} ${y - h - 100} ${x + w - 40} ${y - h - 10} Z" fill="#ffd060" opacity=".85"/>`;
  }
  return out;
}

function glow(x: number, y: number, r: number, color: string, id: string, op = 0.7): string {
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`;
}

function tents(y: number, color: string, dark: string): string {
  let out = '';
  for (let i = 0; i < 6; i++) {
    const x = 100 + i * 260;
    const s = 1 + (i % 3) * 0.2;
    out += `<path d="M${x} ${y} L${x + 90 * s} ${y - 120 * s} L${x + 180 * s} ${y} Z" fill="${color}"/><path d="M${x + 90 * s} ${y - 120 * s} L${x + 110 * s} ${y} L${x + 70 * s} ${y} Z" fill="${dark}"/>`;
  }
  return out;
}

function interior(base: string, dark: string, accent: string, windows: boolean): string {
  let out = `<rect width="${W}" height="${H}" fill="${base}"/>`;
  for (let r = 0; r < 18; r++) for (let x = (r % 2) * 50; x < W; x += 100) out += `<rect x="${x}" y="${r * 50}" width="98" height="48" fill="${dark}" opacity=".18"/>`;
  for (let i = 0; i < 4; i++) {
    const x = 120 + i * 400;
    out += `<rect x="${x}" y="80" width="70" height="${H}" fill="${dark}"/>`;
    if (windows && i < 3) {
      out += `<path d="M${x + 150} 520 L${x + 150} 220 Q${x + 230} 120 ${x + 310} 220 L${x + 310} 520 Z" fill="#20283a"/>`;
      out += `<path d="M${x + 165} 510 L${x + 165} 228 Q${x + 230} 145 ${x + 295} 228 L${x + 295} 510 Z" fill="${accent}" opacity=".55"/>`;
      out += `<path d="M${x + 230} 160 L${x + 230} 510 M${x + 165} 330 L${x + 295} 330" stroke="#20283a" stroke-width="8"/>`;
    }
  }
  out += `<rect x="0" y="720" width="${W}" height="180" fill="${dark}"/>`;
  return out;
}

const BUILD: Record<string, () => string> = {
  black: () => `<rect width="${W}" height="${H}" fill="#08070a"/>`,
  fort_dawn: () => sky('s', [[0, '#3a4a7a'], [0.55, '#e8a07a'], [1, '#f6d6a0']]) + glow(1250, 520, 380, '#fff0c0', 'g1', 0.8) + ridge(560, 160, '#6a7a9a', 11) + ridge(640, 90, '#4a5a72', 12) + wall(620, '#3a3848', '#5a5868'),
  fort_dusk: () => sky('s', [[0, '#2a2a52'], [0.6, '#b0506a'], [1, '#e88a5a']]) + glow(300, 600, 300, '#ffb070', 'g1') + ridge(580, 150, '#3e3a5a', 21) + wall(620, '#262432', '#3e3c4a'),
  fort_night: () => sky('s', [[0, '#0a0e22'], [1, '#2a3050']]) + stars(3) + `<circle cx="1300" cy="160" r="54" fill="#e8ecf6"/><circle cx="1320" cy="150" r="50" fill="#1a2040" opacity=".25"/>` + ridge(580, 150, '#1a1e36', 31) + wall(620, '#141420', '#2a2a3a'),
  mill_field: () => sky('s', [[0, '#7a9ac8'], [1, '#e8dcc0']]) + ridge(500, 120, '#8a9ab0', 41) + ridge(600, 60, '#7a8a5a', 42, 120, false) + `<rect x="0" y="640" width="${W}" height="260" fill="#9a9a52"/>` + `<rect x="1100" y="400" width="140" height="240" fill="#8a7a6a"/><path d="M1080 400 L1170 320 L1260 400 Z" fill="#6a4a3a"/><path d="M1170 380 L1010 260 M1170 380 L1330 260 M1170 380 L1060 520 M1170 380 L1290 520" stroke="#4a3a2a" stroke-width="14"/>`,
  depot_night: () => sky('s', [[0, '#0e1226'], [1, '#30304a']]) + stars(5, 60) + ridge(560, 120, '#1e2238', 51) + houses(760, '#2a2632', '#3a2a2a', '#f0b860', 52) + glow(800, 700, 260, '#ff9a40', 'g1', 0.35) + `<rect x="0" y="760" width="${W}" height="140" fill="#1a1820"/>`,
  village: () => sky('s', [[0, '#8ab0d8'], [1, '#e8eef0']]) + ridge(520, 110, '#9aaab8', 61) + pines(600, '#4a6a4a', 62, 70) + houses(780, '#d8c8a8', '#a0443a', null, 63) + `<rect x="0" y="780" width="${W}" height="120" fill="#7a8a4a"/>`,
  village_burning: () => sky('s', [[0, '#2a1a22'], [0.6, '#8a3a2a'], [1, '#e07a3a']]) + ridge(520, 110, '#3a2a2a', 61) + houses(780, '#3a2e2a', '#5a2a22', null, 63, true) + glow(800, 700, 600, '#ff7a2a', 'g1', 0.4) + `<rect x="0" y="780" width="${W}" height="120" fill="#2a1e1a"/>`,
  snowfield: () => sky('s', [[0, '#8aa0b8'], [1, '#dce6ee']]) + ridge(480, 200, '#b0bccc', 71) + ridge(600, 120, '#c8d2dc', 72) + pines(640, '#3a5a5a', 73, 80, 40) + `<rect x="0" y="700" width="${W}" height="200" fill="#e8eef4"/>`,
  refugee_camp: () => sky('s', [[0, '#5a6a80'], [1, '#c8d0d8']]) + ridge(480, 180, '#8a96a8', 81) + pines(600, '#2e4a4a', 82, 80) + tents(780, '#b8ac90', '#8a7e64') + `<rect x="0" y="780" width="${W}" height="120" fill="#dfe6ec"/>` + `<path d="M0 820 Q400 790 800 830 T1600 810 L1600 900 L0 900 Z" fill="#c8d6e2"/>`,
  forest: () => sky('s', [[0, '#3a5a4a'], [1, '#8aa880']]) + pines(380, '#2a4a3a', 91, 120, 30) + pines(560, '#1e3a2c', 92, 140, 36) + pines(760, '#142a20', 93, 160, 44),
  chapel: () => sky('s', [[0, '#3a4a5a'], [1, '#a0a8a0']]) + pines(520, '#2a4034', 101, 110) + `<path d="M600 820 L600 360 L800 220 L1000 360 L1000 820 Z" fill="#6a6a6e"/><path d="M760 820 L760 560 Q800 500 840 560 L840 820 Z" fill="#1a1a22"/><path d="M740 340 L800 300 L860 340 L860 380 L740 380 Z" fill="#1a1a22"/><path d="M1000 820 L1000 480 L1140 480 L1080 820 Z" fill="#4a4a4e"/>` + `<rect x="0" y="820" width="${W}" height="80" fill="#3a4a34"/>`,
  river_ford: () => sky('s', [[0, '#3a2a3a'], [0.6, '#a04a3a'], [1, '#e8904a']]) + ridge(520, 120, '#3a2e3a', 111) + pines(620, '#2a2a26', 112, 70) + `<rect x="0" y="680" width="${W}" height="100" fill="#3a5a7a"/><path d="M0 700 Q400 690 800 705 T1600 695" stroke="#e0a070" stroke-width="4" fill="none" opacity=".6"/>` + `<rect x="0" y="780" width="${W}" height="120" fill="#3a3020"/>` + glow(1200, 640, 300, '#ff8a3a', 'g1', 0.45),
  camp_night: () => sky('s', [[0, '#0c1024'], [1, '#262a40']]) + stars(7) + ridge(560, 140, '#161a2c', 121) + pines(660, '#10141e', 122, 80) + tents(820, '#3a3630', '#2a2622') + glow(800, 820, 260, '#ffa040', 'g1', 0.55) + `<path d="M770 840 L800 780 L830 840 Z" fill="#ffb050"/><rect x="0" y="840" width="${W}" height="60" fill="#14121a"/>`,
  castle_hall: () => interior('#5a5662', '#2e2c36', '#7a9ad0', true) + `<rect x="700" y="260" width="200" height="300" fill="#7a2a30"/><path d="M700 560 L800 620 L900 560 Z" fill="#7a2a30"/><circle cx="800" cy="380" r="40" fill="#d9b54a"/>`,
  throne_room: () => interior('#4a3a40', '#261c22', '#d0a050', true) + `<rect x="740" y="500" width="120" height="220" fill="#d9b54a"/><rect x="760" y="440" width="80" height="80" fill="#d9b54a"/><rect x="760" y="540" width="80" height="180" fill="#7a2430"/><rect x="0" y="720" width="${W}" height="180" fill="#1e1418"/><rect x="740" y="720" width="120" height="180" fill="#8a2a30"/>`,
  cathedral: () => interior('#d8d0c0', '#8a8270', '#f0d070', true) + glow(800, 300, 500, '#fff4c0', 'g1', 0.5),
  road_south: () => sky('s', [[0, '#e8b08a'], [0.5, '#f0d0a0'], [1, '#c8d8e8']]) + glow(800, 520, 400, '#fff0d0', 'g1', 0.8) + ridge(560, 90, '#a0a8b8', 131, 120, false) + `<rect x="0" y="620" width="${W}" height="280" fill="#8a9a5a"/><path d="M700 900 L780 620 L820 620 L900 900 Z" fill="#c8a66b"/>`,
  road_forest: () => sky('s', [[0, '#4a5a7a'], [1, '#e0b090']]) + pines(560, '#2a3a34', 141, 120, 30) + `<path d="M620 900 L760 600 L840 600 L980 900 Z" fill="#8a7a5a"/>` + pines(700, '#1a2620', 142, 170, 60).replace(/<rect[^>]*\/>$/, ''),
  map: () => `<rect width="${W}" height="${H}" fill="#d8c8a0"/>`,
};

const cache = new Map<string, string>();

export function backdropUrl(id: string): string {
  const key = BUILD[id] ? id : 'black';
  let u = cache.get(key);
  if (!u) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${BUILD[key]()}</svg>`;
    u = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    cache.set(key, u);
  }
  return u;
}

export const BACKDROP_IDS = Object.keys(BUILD);
export const hasBackdrop = (id: string) => id in BUILD;
