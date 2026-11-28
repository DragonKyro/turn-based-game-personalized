// Content registry: every chapter and tale, supports, endings.

import type { ChapterDef } from '@/game/types';
import { prologue } from './chapters/00-prologue';
import { ch1 } from './chapters/01-ravens';
import { ch2 } from './chapters/02-hollowford';
import { ch3 } from './chapters/03-white-rot';
import { ch4 } from './chapters/04-princess';
import { ch5 } from './chapters/05-ashfall';
import { ch6 } from './chapters/06-oath';
import { ch7c } from './chapters/07c-tourney';
import { ch7t } from './chapters/07t-thornwood';
import { taleCorwin } from './tales/corwin';
import { taleMira } from './tales/mira';
import { taleSera } from './tales/sera';
import { SUPPORTS } from './supports';
import { ENDINGS } from './endings';

export const CHAPTER_LIST: ChapterDef[] = [prologue, ch1, ch2, ch3, ch4, ch5, ch6, ch7c, ch7t, taleCorwin, taleMira, taleSera];

export const CHAPTERS: Record<string, ChapterDef> = Object.fromEntries(CHAPTER_LIST.map((c) => [c.id, c]));

export function getChapter(id: string): ChapterDef {
  const c = CHAPTERS[id];
  if (!c) throw new Error(`Unknown chapter ${id}`);
  return c;
}

export const TALES = () => CHAPTER_LIST.filter((c) => c.kind === 'tale');

export { SUPPORTS, ENDINGS };
