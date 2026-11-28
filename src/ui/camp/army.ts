// Camp-side inventory operations on the active campaign.

import { getItem } from '@/game/data/items';
import { promote } from '@/game/leveling';
import { canWield, equip } from '@/game/stats';
import type { Campaign, UnitData } from '@/game/types';
import { updateCampaign } from '@/store/saveStore';

const unitOf = (c: Campaign, charId: string): UnitData => c.roster.find((u) => u.charId === charId)!;

export function toConvoy(charId: string, index: number): void {
  updateCampaign((c) => {
    const u = unitOf(c, charId);
    const [it] = u.items.splice(index, 1);
    if (it) c.convoy.push(it);
  });
}

export function fromConvoy(charId: string, index: number): void {
  updateCampaign((c) => {
    const u = unitOf(c, charId);
    if (u.items.length >= 5) return;
    const [it] = c.convoy.splice(index, 1);
    if (!it) return;
    const d = getItem(it.id);
    if (d.kind === 'accessory') {
      if (u.accessory) c.convoy.push({ id: u.accessory });
      u.accessory = it.id;
      return;
    }
    u.items.push(it);
  });
}

export function removeAccessory(charId: string): void {
  updateCampaign((c) => {
    const u = unitOf(c, charId);
    if (u.accessory) c.convoy.push({ id: u.accessory });
    u.accessory = null;
  });
}

export function equipItem(charId: string, index: number): void {
  updateCampaign((c) => {
    const u = unitOf(c, charId);
    const d = getItem(u.items[index].id);
    if (d.kind === 'weapon' && canWield(u, d)) equip(u, index);
  });
}

/** Use a booster on a unit straight from the convoy. */
export function useBooster(charId: string, convoyIndex: number): string | null {
  let msg: string | null = null;
  updateCampaign((c) => {
    const u = unitOf(c, charId);
    const st = c.convoy[convoyIndex];
    const d = getItem(st.id);
    if (d.kind !== 'consumable' || !d.boost) return;
    for (const [k, v] of Object.entries(d.boost)) if (k !== 'mov') u.stats[k as keyof UnitData['stats']] += v ?? 0;
    msg = `${u.name}: ${Object.entries(d.boost).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join(', ')}`;
    if (st.uses !== undefined && st.uses > 1) st.uses--;
    else c.convoy.splice(convoyIndex, 1);
  });
  return msg;
}

export function promoteUnit(charId: string, classId: string): void {
  updateCampaign((c) => {
    const i = c.convoy.findIndex((it) => it.id === 'thornseal');
    if (i < 0) return;
    c.convoy.splice(i, 1);
    promote(unitOf(c, charId), classId);
  });
}

export function buy(id: string): boolean {
  let ok = false;
  updateCampaign((c) => {
    const d = getItem(id);
    if (c.gold < d.price) return;
    c.gold -= d.price;
    c.convoy.push(d.uses ? { id, uses: d.uses } : { id });
    ok = true;
  });
  return ok;
}

export function sellPrice(st: { id: string; uses?: number }): number {
  const d = getItem(st.id);
  if (d.unique || !d.price) return 0;
  const frac = d.uses && st.uses !== undefined ? st.uses / d.uses : 1;
  return Math.floor((d.price / 2) * frac);
}

export function sell(convoyIndex: number): void {
  updateCampaign((c) => {
    const st = c.convoy[convoyIndex];
    if (!st) return;
    const p = sellPrice(st);
    if (!p) return;
    c.gold += p;
    c.convoy.splice(convoyIndex, 1);
  });
}
