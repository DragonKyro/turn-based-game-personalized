// Tiny condition language used by chapters, scenes and endings.
//
//   cond   := and ( '|' and )*
//   and    := atom ( '&' atom )*
//   atom   := '!'? term
//   term   := flagName                    campaign flag is set
//           | alive:charId                recruited, not fallen, not departed
//           | has:charId                  same as alive
//           | dead:charId                 fell in battle / died in the story
//           | gone:charId                 left the army (departed)
//           | met:charId                  ever recruited (any state)
//           | trust:crown>=2              faction trust (>=, <=, >, <, ==)
//           | route:thorn                 current route
//           | done:ch3                    chapter or tale completed
//           | support:rowan-mira>=2       support rank seen (1 C, 2 B, 3 A)
//           | diff:hard | mode:classic
//           | true | false

import type { Campaign, FactionTrust } from './types';

export function pairKey(a: string, b: string): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function compare(a: number, op: string, b: number): boolean {
  switch (op) {
    case '>=':
      return a >= b;
    case '<=':
      return a <= b;
    case '>':
      return a > b;
    case '<':
      return a < b;
    case '==':
    case '=':
      return a === b;
    default:
      throw new Error(`Bad comparison ${op}`);
  }
}

const CMP = /^(.+?)(>=|<=|==|=|>|<)(-?\d+)$/;

export function isRecruited(c: Campaign, id: string): boolean {
  return c.roster.some((u) => u.charId === id) && !c.fallen.includes(id) && !c.departed.includes(id);
}

function term(c: Campaign, t: string): boolean {
  if (t === 'true') return true;
  if (t === 'false') return false;
  const colon = t.indexOf(':');
  if (colon < 0) return !!c.flags[t];
  const kind = t.slice(0, colon);
  const arg = t.slice(colon + 1);
  switch (kind) {
    case 'alive':
    case 'has':
      return isRecruited(c, arg);
    case 'dead':
      return c.fallen.includes(arg);
    case 'gone':
      return c.departed.includes(arg);
    case 'met':
      return c.roster.some((u) => u.charId === arg);
    case 'route':
      return c.route === arg;
    case 'done':
      return c.completed.includes(arg) || c.talesDone.includes(arg);
    case 'diff':
      return c.difficulty === arg;
    case 'mode':
      return c.mode === arg;
    case 'trust': {
      const m = CMP.exec(arg);
      if (!m) throw new Error(`Bad trust condition ${t}`);
      return compare(c.trust[m[1] as FactionTrust] ?? 0, m[2], Number(m[3]));
    }
    case 'support': {
      const m = CMP.exec(arg);
      if (!m) throw new Error(`Bad support condition ${t}`);
      const [a, b] = m[1].split('-');
      return compare(c.supports[pairKey(a, b)]?.rank ?? 0, m[2], Number(m[3]));
    }
    case 'flag':
      return !!c.flags[arg];
    default:
      throw new Error(`Unknown condition "${t}"`);
  }
}

export function evalCond(c: Campaign, cond: string | undefined): boolean {
  if (!cond || !cond.trim()) return true;
  return cond.split('|').some((part) =>
    part.split('&').every((raw) => {
      const a = raw.trim();
      if (!a) throw new Error(`Empty term in "${cond}"`);
      return a.startsWith('!') ? !term(c, a.slice(1).trim()) : term(c, a);
    }),
  );
}

/** Throws on a malformed condition (for the content validator). */
export function checkCondSyntax(cond: string): string[] {
  const errors: string[] = [];
  for (const part of cond.split('|'))
    for (const raw of part.split('&')) {
      const a = raw.trim().replace(/^!/, '').trim();
      if (!a) errors.push(`empty term in "${cond}"`);
      const colon = a.indexOf(':');
      if (colon >= 0) {
        const kind = a.slice(0, colon);
        if (!['alive', 'has', 'dead', 'gone', 'met', 'route', 'done', 'diff', 'mode', 'trust', 'support', 'flag'].includes(kind)) errors.push(`unknown condition kind "${kind}" in "${cond}"`);
        if ((kind === 'trust' || kind === 'support') && !CMP.test(a.slice(colon + 1))) errors.push(`bad comparison in "${a}"`);
      }
    }
  return errors;
}
