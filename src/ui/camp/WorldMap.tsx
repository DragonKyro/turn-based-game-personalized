import type { ChapterDef } from '@/game/types';

export interface MapNode {
  ch: ChapterDef;
  state: 'done' | 'next' | 'tale';
}

const LABELS: [string, number, number, number?][] = [
  ['THE FROSTMARCH', 50, 3.4, 3],
  ['ASHWOOD', 31, 47, 2],
  ['THE THORNWOOD', 15, 67, 2.2],
  ['GREYRUN', 60, 42, 2],
  ['SALLOW MARSHES', 68, 72, 2],
  ['HIGHCREST', 52, 93],
  ['GREY SEA', 91, 88, 2.2],
  ['WESTERN SEA', 8, 86, 2.2],
];

export function WorldMap({ nodes, onPick, selected }: { nodes: MapNode[]; onPick: (id: string) => void; selected: string | null }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="sea" cx="50%" cy="40%" r="80%">
          <stop offset="0" stopColor="#7a9aa8" />
          <stop offset="1" stopColor="#4a6676" />
        </radialGradient>
        <pattern id="waves" width="6" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 2 q1.5 -1.4 3 0 t3 0" stroke="#9ab4c0" strokeWidth=".25" fill="none" />
        </pattern>
      </defs>
      <rect width="100" height="100" fill="url(#sea)" />
      <rect width="100" height="100" fill="url(#waves)" opacity=".6" />
      {/* Land */}
      <path
        d="M8 0 L92 0 L95 10 L88 18 L90 28 L84 36 L86 46 L80 54 L82 64 L74 72 L70 82 L62 88 L60 96 L48 99 L40 94 L36 86 L28 80 L22 70 L12 64 L6 54 L9 44 L4 34 L8 24 L5 12 Z"
        fill="#d8c69a"
        stroke="#7a6440"
        strokeWidth=".6"
      />
      <path d="M12 64 L22 70 L28 80 L36 86 L40 94" fill="none" stroke="#a88e5e" strokeWidth=".4" />
      {/* Frostmarch snow + mountains */}
      <path d="M8 0 L92 0 L95 10 L88 18 L70 16 L50 15 L30 16 L8 18 Z" fill="#e8eef0" opacity=".75" />
      {Array.from({ length: 16 }, (_, i) => {
        const x = 10 + i * 5.2;
        const y = 9 + ((i * 7) % 5);
        return <path key={i} d={`M${x} ${y} l2.4 -4.6 l2.4 4.6 Z`} fill="#8a8a8e" stroke="#4a4a50" strokeWidth=".3" />;
      })}
      {/* The Greywatch wall */}
      <path d="M8 19 L30 18 L50 17.5 L70 18 L88 19" stroke="#4a3e36" strokeWidth="1" strokeDasharray="1.6 .6" fill="none" />
      {/* Forests */}
      {[
        [12, 44, 10],
        [16, 50, 12],
        [22, 56, 9],
        [10, 58, 7],
        [28, 32, 6],
        [34, 36, 6],
        [30, 40, 5],
      ].map(([x, y, n], i) =>
        Array.from({ length: n }, (_, j) => {
          const px = x + ((j * 3.1) % 8) - 4;
          const py = y + ((j * 2.3) % 6) - 3;
          return <path key={`${i}-${j}`} d={`M${px} ${py} l1.2 -2.6 l1.2 2.6 Z`} fill="#4a6a3a" stroke="#2a3a22" strokeWidth=".2" />;
        }),
      )}
      {/* River Greyrun */}
      <path d="M78 2 Q70 14 62 22 T52 34 Q46 44 40 52 T26 72 Q20 78 12 64" stroke="#5a86a8" strokeWidth="1" fill="none" />
      {/* Marshes */}
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M${60 + (i % 5) * 3} ${62 + Math.floor(i / 5) * 4} h2`} stroke="#6a8a6a" strokeWidth=".5" />
      ))}
      {/* Highcrest */}
      <g transform="translate(52 86)">
        <path d="M-4 3 L-4 -2 L-2.5 -2 L-2.5 -4 L-1 -4 L-1 -2 L1 -2 L1 -5 L2.5 -5 L2.5 -2 L4 -2 L4 3 Z" fill="#6a5a5a" stroke="#2a2020" strokeWidth=".3" />
      </g>
      {/* Roads */}
      <path d="M50 18 L38 26 L34 36 L44 44 L50 60 L52 86" stroke="#8a6a40" strokeWidth=".5" strokeDasharray="1 1" fill="none" />
      <path d="M50 18 L56 26 L50 34 L44 44" stroke="#8a6a40" strokeWidth=".5" strokeDasharray="1 1" fill="none" />
      {LABELS.map(([t, x, y, s]) => (
        <text key={t} x={x} y={y} fontSize={s ?? 2.4} textAnchor="middle" fill="#4a3a2a" opacity=".75" fontFamily="Georgia, serif" letterSpacing=".3">
          {t}
        </text>
      ))}
      {nodes.map(({ ch, state }) => {
        const on = selected === ch.id;
        const color = state === 'next' ? '#c9372c' : state === 'tale' ? '#2f7a4a' : '#6a5a4a';
        return (
          <g key={ch.id} transform={`translate(${ch.where.x} ${ch.where.y})`} style={{ cursor: state === 'done' ? 'default' : 'pointer' }} onClick={() => state !== 'done' && onPick(ch.id)}>
            {state !== 'done' && <circle r={on ? 3.6 : 3} fill={color} opacity=".25" />}
            <circle r={state === 'done' ? 1.1 : 1.7} fill={color} stroke="#1c1410" strokeWidth=".35" />
            {state === 'next' && <path d="M0 -6 l-1.2 -2.2 h2.4 Z" fill="#c9372c" />}
            <text y={state === 'done' ? -2 : -3.4} fontSize={state === 'done' ? 2 : 2.4} textAnchor="middle" fill={state === 'done' ? '#5a4a3a' : '#2a1a10'} fontFamily="Georgia, serif" fontWeight={state === 'done' ? 400 : 700}>
              {ch.where.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
