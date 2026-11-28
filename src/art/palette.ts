import type { Biome, Team } from '@/game/types';

export const INK = '#1c1420';

export const TEAM_COLORS: Record<Team, { p: string; P: string; q: string }> = {
  player: { p: '#3f72d6', P: '#264792', q: '#83aef2' },
  enemy: { p: '#cc4338', P: '#83241d', q: '#f08470' },
  ally: { p: '#3d9e4c', P: '#246a2f', q: '#86d48f' },
  other: { p: '#8c60c4', P: '#563682', q: '#bc9ae8' },
};

export interface BiomePalette {
  base: string;
  dark: string;
  light: string;
  tree: string;
  treeDark: string;
  trunk: string;
  dirt: string;
  dirtDark: string;
  rock: string;
  rockDark: string;
  water: string;
  waterLight: string;
  /** Overall tint applied to the finished map (night). */
  tint?: string;
}

export const BIOMES: Record<Biome, BiomePalette> = {
  grass: { base: '#62a24a', dark: '#4a8238', light: '#84bf60', tree: '#2f7a3c', treeDark: '#1f5530', trunk: '#6a4a2a', dirt: '#c9a66b', dirtDark: '#9e7f4c', rock: '#8a8a90', rockDark: '#5e5e66', water: '#3a78c0', waterLight: '#6aa6e0' },
  autumn: { base: '#8e9a46', dark: '#6f7a34', light: '#adb35c', tree: '#b0602a', treeDark: '#7a3e1e', trunk: '#5a3a22', dirt: '#c4a06a', dirtDark: '#957548', rock: '#8a847e', rockDark: '#5e5852', water: '#3c6fa8', waterLight: '#6c9ccc' },
  snow: { base: '#dde6ee', dark: '#b6c6d6', light: '#f6faff', tree: '#2e5a4a', treeDark: '#1e3e34', trunk: '#4a3a2e', dirt: '#b4aea6', dirtDark: '#8a847c', rock: '#8a94a0', rockDark: '#5c6470', water: '#4a7aa6', waterLight: '#8ab4d6' },
  forest: { base: '#4a8a3e', dark: '#386c30', light: '#68a652', tree: '#24663a', treeDark: '#16462a', trunk: '#5a3e24', dirt: '#a88c5c', dirtDark: '#7e6842', rock: '#7c7e80', rockDark: '#54565a', water: '#3a6e9e', waterLight: '#6a9ec8' },
  castle: { base: '#62a24a', dark: '#4a8238', light: '#84bf60', tree: '#2f7a3c', treeDark: '#1f5530', trunk: '#6a4a2a', dirt: '#c9a66b', dirtDark: '#9e7f4c', rock: '#8c8a92', rockDark: '#5a5862', water: '#3a78c0', waterLight: '#6aa6e0' },
  night: { base: '#4c7a50', dark: '#3a6040', light: '#5e9060', tree: '#245a3a', treeDark: '#163c28', trunk: '#4a3626', dirt: '#9c8a68', dirtDark: '#76684c', rock: '#74768a', rockDark: '#4c4e60', water: '#2e5a8a', waterLight: '#5a86b4', tint: 'rgba(20,24,64,0.38)' },
  blight: { base: '#a8b4b0', dark: '#86948e', light: '#c8d2ce', tree: '#5a6a64', treeDark: '#3c4844', trunk: '#4a423c', dirt: '#b0a898', dirtDark: '#8a8274', rock: '#8a9098', rockDark: '#5c626c', water: '#5a7a96', waterLight: '#8aa6be' },
};
