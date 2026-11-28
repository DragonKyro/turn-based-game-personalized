import type { ItemDef } from '../types';

type W = Omit<ItemDef, 'kind'> & { kind?: ItemDef['kind'] };
const w = (d: W): ItemDef => ({ kind: 'weapon', ...d });

const list: ItemDef[] = [
  // ── Swords ──
  w({ id: 'iron_sword', name: 'Iron Sword', wtype: 'sword', rank: 'E', mt: 5, hit: 90, crit: 0, wt: 5, range: [1, 1], price: 460, desc: 'A plain, honest blade.' }),
  w({ id: 'steel_sword', name: 'Steel Sword', wtype: 'sword', rank: 'D', mt: 8, hit: 75, crit: 0, wt: 10, range: [1, 1], price: 600, desc: 'Heavier and harder-hitting.' }),
  w({ id: 'silver_sword', name: 'Silver Sword', wtype: 'sword', rank: 'A', mt: 13, hit: 80, crit: 0, wt: 8, range: [1, 1], price: 1500, desc: 'Fine silver, keen and light.' }),
  w({ id: 'killing_edge', name: 'Killing Edge', wtype: 'sword', rank: 'C', mt: 9, hit: 75, crit: 30, wt: 7, range: [1, 1], price: 1300, desc: 'Finds the gaps in any guard. +30 critical.' }),
  w({ id: 'armorslayer', name: 'Armorslayer', wtype: 'sword', rank: 'D', mt: 8, hit: 80, crit: 0, wt: 11, range: [1, 1], effective: ['armored'], price: 1260, desc: 'Effective against armored units.' }),
  w({ id: 'wyrmslayer', name: 'Rotbane', wtype: 'sword', rank: 'C', mt: 9, hit: 75, crit: 0, wt: 9, range: [1, 1], effective: ['monster'], price: 1400, desc: 'Blessed steel. Effective against blighted monsters.' }),
  w({ id: 'brave_sword', name: 'Brave Sword', wtype: 'sword', rank: 'B', mt: 9, hit: 75, crit: 0, wt: 9, range: [1, 1], brave: true, price: 3000, desc: 'Strikes twice in a row.' }),
  w({ id: 'levin_sword', name: 'Stormblade', wtype: 'sword', rank: 'C', mt: 9, hit: 70, crit: 0, wt: 9, range: [1, 2], magic: true, price: 1800, desc: 'Throws lightning: magic damage at 1–2 range.' }),
  w({ id: 'ashford_blade', name: 'Ashford Blade', wtype: 'sword', rank: 'E', mt: 7, hit: 90, crit: 5, wt: 6, range: [1, 1], personal: 'rowan', unique: true, price: 0, desc: 'Rowan’s father’s sword. Only Rowan can wield it.' }),
  w({ id: 'oathbrand', name: 'Oathbrand', wtype: 'sword', rank: 'B', mt: 15, hit: 85, crit: 10, wt: 9, range: [1, 1], personal: 'rowan', unique: true, effective: ['monster'], bonus: { def: 3 }, price: 0, desc: 'Queen Isolde’s sword, rekindled with Oathfire. +3 Def. Effective against monsters.' }),
  w({ id: 'thornrend', name: 'Thornrend', wtype: 'sword', rank: 'B', mt: 14, hit: 85, crit: 15, wt: 7, range: [1, 1], personal: 'rowan', unique: true, drain: true, price: 0, desc: 'A blade grown from the thorn-brand itself. Drains life.' }),
  w({ id: 'mist_edge', name: 'Mistedge', wtype: 'sword', rank: 'D', mt: 7, hit: 95, crit: 15, wt: 5, range: [1, 1], personal: 'sera', unique: true, bonus: { avo: 10 }, price: 0, desc: 'A Silent Order blade. +10 avoid. Only Sera can wield it.' }),

  // ── Lances ──
  w({ id: 'iron_lance', name: 'Iron Lance', wtype: 'lance', rank: 'E', mt: 7, hit: 80, crit: 0, wt: 8, range: [1, 1], price: 360, desc: 'The soldier’s friend.' }),
  w({ id: 'steel_lance', name: 'Steel Lance', wtype: 'lance', rank: 'D', mt: 10, hit: 70, crit: 0, wt: 13, range: [1, 1], price: 480, desc: 'Heavy and brutal.' }),
  w({ id: 'silver_lance', name: 'Silver Lance', wtype: 'lance', rank: 'A', mt: 14, hit: 75, crit: 0, wt: 10, range: [1, 1], price: 1200, desc: 'A noble’s lance.' }),
  w({ id: 'javelin', name: 'Javelin', wtype: 'lance', rank: 'E', mt: 6, hit: 65, crit: 0, wt: 11, range: [1, 2], price: 400, desc: 'Can be thrown at 1–2 range.' }),
  w({ id: 'killer_lance', name: 'Killer Lance', wtype: 'lance', rank: 'C', mt: 10, hit: 70, crit: 30, wt: 9, range: [1, 1], price: 1200, desc: '+30 critical.' }),
  w({ id: 'horseslayer', name: 'Horseslayer', wtype: 'lance', rank: 'D', mt: 7, hit: 70, crit: 0, wt: 13, range: [1, 1], effective: ['mounted'], price: 1040, desc: 'Effective against mounted units (and griffons).' }),
  w({ id: 'thornguard_lance', name: 'Thornguard Lance', wtype: 'lance', rank: 'C', mt: 11, hit: 80, crit: 5, wt: 10, range: [1, 1], price: 1600, desc: 'Issued to the Regent’s elite.' }),

  // ── Axes ──
  w({ id: 'iron_axe', name: 'Iron Axe', wtype: 'axe', rank: 'E', mt: 8, hit: 75, crit: 0, wt: 10, range: [1, 1], price: 270, desc: 'Chops wood. Chops people.' }),
  w({ id: 'steel_axe', name: 'Steel Axe', wtype: 'axe', rank: 'D', mt: 11, hit: 65, crit: 0, wt: 15, range: [1, 1], price: 360, desc: 'A great lump of iron on a stick.' }),
  w({ id: 'silver_axe', name: 'Silver Axe', wtype: 'axe', rank: 'A', mt: 15, hit: 70, crit: 0, wt: 12, range: [1, 1], price: 1000, desc: 'Gleaming and terrible.' }),
  w({ id: 'hand_axe', name: 'Hand Axe', wtype: 'axe', rank: 'E', mt: 7, hit: 60, crit: 0, wt: 12, range: [1, 2], price: 300, desc: 'Can be thrown at 1–2 range.' }),
  w({ id: 'killer_axe', name: 'Killer Axe', wtype: 'axe', rank: 'C', mt: 11, hit: 65, crit: 30, wt: 11, range: [1, 1], price: 1000, desc: '+30 critical.' }),
  w({ id: 'hammer', name: 'Hammer', wtype: 'axe', rank: 'D', mt: 10, hit: 55, crit: 0, wt: 15, range: [1, 1], effective: ['armored'], price: 800, desc: 'Effective against armored units.' }),
  w({ id: 'vor_greataxe', name: 'Frostbiter', wtype: 'axe', rank: 'C', mt: 13, hit: 75, crit: 10, wt: 13, range: [1, 1], unique: true, price: 0, desc: 'The war-axe of the Vor chieftains.' }),

  // ── Bows ──
  w({ id: 'iron_bow', name: 'Iron Bow', wtype: 'bow', rank: 'E', mt: 6, hit: 85, crit: 0, wt: 5, range: [2, 2], effective: ['flying'], price: 540, desc: 'Range 2. Effective against fliers, like every bow.' }),
  w({ id: 'steel_bow', name: 'Steel Bow', wtype: 'bow', rank: 'D', mt: 9, hit: 70, crit: 0, wt: 9, range: [2, 2], effective: ['flying'], price: 720, desc: 'A stiffer draw.' }),
  w({ id: 'silver_bow', name: 'Silver Bow', wtype: 'bow', rank: 'A', mt: 13, hit: 75, crit: 0, wt: 6, range: [2, 2], effective: ['flying'], price: 1600, desc: 'Silver-capped yew.' }),
  w({ id: 'longbow', name: 'Longbow', wtype: 'bow', rank: 'C', mt: 5, hit: 65, crit: 0, wt: 10, range: [2, 3], effective: ['flying'], price: 2000, desc: 'Range 2–3.' }),
  w({ id: 'killer_bow', name: 'Killer Bow', wtype: 'bow', rank: 'C', mt: 9, hit: 75, crit: 30, wt: 7, range: [2, 2], effective: ['flying'], price: 1400, desc: '+30 critical.' }),
  w({ id: 'davin_bow', name: 'Hollowford Bow', wtype: 'bow', rank: 'D', mt: 8, hit: 95, crit: 10, wt: 4, range: [2, 2], effective: ['flying'], personal: 'mira', unique: true, price: 0, desc: 'Carved by Davin for his sister. Only Mira can wield it.' }),

  // ── Elemental tomes ──
  w({ id: 'cinder', name: 'Cinder', wtype: 'tome', rank: 'E', mt: 5, hit: 90, crit: 0, wt: 4, range: [1, 2], magic: true, price: 560, desc: 'A first-year flame.' }),
  w({ id: 'gale', name: 'Gale', wtype: 'tome', rank: 'D', mt: 4, hit: 100, crit: 5, wt: 2, range: [1, 2], magic: true, effective: ['flying'], price: 700, desc: 'A cutting wind. Effective against fliers.' }),
  w({ id: 'levin', name: 'Levin', wtype: 'tome', rank: 'D', mt: 8, hit: 80, crit: 5, wt: 6, range: [1, 2], magic: true, price: 900, desc: 'Captured lightning.' }),
  w({ id: 'inferno', name: 'Inferno', wtype: 'tome', rank: 'B', mt: 12, hit: 80, crit: 0, wt: 9, range: [1, 2], magic: true, price: 1800, desc: 'A furnace in a book.' }),
  w({ id: 'starfall', name: 'Starfall', wtype: 'tome', rank: 'A', mt: 9, hit: 70, crit: 0, wt: 12, range: [3, 10], magic: true, price: 3500, desc: 'Calls fire from the sky at 3–10 range. Cannot strike nearby foes.' }),
  w({ id: 'hale_tome', name: 'Hale Codex', wtype: 'tome', rank: 'D', mt: 9, hit: 90, crit: 10, wt: 5, range: [1, 2], magic: true, personal: 'aurelian', unique: true, price: 0, desc: 'Annotated in Aurelian’s small, furious handwriting.' }),

  // ── Light ──
  w({ id: 'glimmer', name: 'Glimmer', wtype: 'light', rank: 'E', mt: 3, hit: 95, crit: 5, wt: 2, range: [1, 2], magic: true, effective: ['monster'], price: 600, desc: 'A spark of dawn. Effective against monsters.' }),
  w({ id: 'radiance', name: 'Radiance', wtype: 'light', rank: 'C', mt: 8, hit: 85, crit: 5, wt: 5, range: [1, 2], magic: true, effective: ['monster'], price: 1200, desc: 'Searing holy light. Effective against monsters.' }),
  w({ id: 'judgment', name: 'Judgment', wtype: 'light', rank: 'A', mt: 12, hit: 80, crit: 10, wt: 8, range: [1, 2], magic: true, effective: ['monster'], price: 2400, desc: 'The Choir’s burning verdict.' }),

  // ── Hex ──
  w({ id: 'wither', name: 'Wither', wtype: 'hex', rank: 'E', mt: 6, hit: 75, crit: 0, wt: 6, range: [1, 2], magic: true, price: 600, desc: 'A curse of frost and rot.' }),
  w({ id: 'siphon', name: 'Siphon', wtype: 'hex', rank: 'C', mt: 7, hit: 70, crit: 0, wt: 9, range: [1, 2], magic: true, drain: true, price: 1500, desc: 'Drinks the target’s life: heals for half the damage dealt.' }),
  w({ id: 'blightbloom', name: 'Blightbloom', wtype: 'hex', rank: 'B', mt: 11, hit: 70, crit: 5, wt: 10, range: [1, 2], magic: true, price: 2000, desc: 'Grows a flower of rot inside the target.' }),
  w({ id: 'thorncall', name: 'Thorncall', wtype: 'hex', rank: 'C', mt: 9, hit: 85, crit: 5, wt: 6, range: [1, 2], magic: true, personal: 'yssa', unique: true, price: 0, desc: 'The Vor matriarchs’ chant. Only Yssa can use it.' }),

  // ── Natural weapons (monsters) ──
  w({ id: 'fang', name: 'Fangs', wtype: 'fang', rank: 'E', mt: 6, hit: 85, crit: 5, wt: 0, range: [1, 1], unique: true, price: 0, desc: 'Teeth.' }),
  w({ id: 'claw', name: 'Rotclaw', wtype: 'fang', rank: 'E', mt: 8, hit: 75, crit: 0, wt: 0, range: [1, 1], unique: true, price: 0, desc: 'Blackened nails.' }),
  w({ id: 'frostfire', name: 'Frostfire', wtype: 'fang', rank: 'A', mt: 12, hit: 75, crit: 0, wt: 0, range: [1, 2], magic: true, unique: true, price: 0, desc: 'The breath of the Wyrm’s brood.' }),

  // ── Staves ──
  { id: 'mend', name: 'Mend', kind: 'staff', wtype: 'staff', rank: 'E', heal: 10, staff: 'heal', staffRange: 1, price: 300, desc: 'Restores 10 HP + half Mag to an adjacent ally.' },
  { id: 'remedy', name: 'Remedy', kind: 'staff', wtype: 'staff', rank: 'C', heal: 20, staff: 'heal', staffRange: 1, price: 800, desc: 'Restores 20 HP + half Mag to an adjacent ally.' },
  { id: 'reach', name: 'Reach', kind: 'staff', wtype: 'staff', rank: 'C', heal: 10, staff: 'heal', staffRange: 3, price: 1500, desc: 'Restores 10 HP + half Mag to an ally up to 3 tiles away.' },
  { id: 'sanctuary', name: 'Sanctuary', kind: 'staff', wtype: 'staff', rank: 'B', heal: 10, staff: 'area_heal', staffRange: 2, price: 2400, desc: 'Restores 10 HP + half Mag to every ally within 2 tiles of the user.' },
  { id: 'ward_staff', name: 'Ward', kind: 'staff', wtype: 'staff', rank: 'D', staff: 'ward', staffRange: 1, price: 900, desc: 'An adjacent ally gains +7 Res until their next turn ends.' },

  // ── Consumables ──
  { id: 'vulnerary', name: 'Vulnerary', kind: 'consumable', heal: 10, uses: 3, price: 300, desc: 'Restores 10 HP. 3 uses.' },
  { id: 'elixir', name: 'Elixir', kind: 'consumable', heal: 99, uses: 3, price: 1500, desc: 'Fully restores HP. 3 uses.' },
  { id: 'seraph_draught', name: 'Seraph Draught', kind: 'consumable', boost: { hp: 7 }, uses: 1, price: 0, unique: true, desc: 'Permanently +7 max HP.' },
  { id: 'might_tonic', name: 'Bull’s Blood', kind: 'consumable', boost: { str: 2 }, uses: 1, price: 0, unique: true, desc: 'Permanently +2 Str.' },
  { id: 'arcane_dust', name: 'Starsalt', kind: 'consumable', boost: { mag: 2 }, uses: 1, price: 0, unique: true, desc: 'Permanently +2 Mag.' },
  { id: 'fencer_codex', name: 'Fencer’s Codex', kind: 'consumable', boost: { skl: 2 }, uses: 1, price: 0, unique: true, desc: 'Permanently +2 Skl.' },
  { id: 'swift_feather', name: 'Swiftfeather', kind: 'consumable', boost: { spd: 2 }, uses: 1, price: 0, unique: true, desc: 'Permanently +2 Spd.' },
  { id: 'lucky_clover', name: 'Four-Leaf Charm', kind: 'consumable', boost: { lck: 3 }, uses: 1, price: 0, unique: true, desc: 'Permanently +3 Lck.' },
  { id: 'dragonscale', name: 'Wyrmscale', kind: 'consumable', boost: { def: 2 }, uses: 1, price: 0, unique: true, desc: 'Permanently +2 Def.' },
  { id: 'saint_ash', name: 'Saint’s Ash', kind: 'consumable', boost: { res: 2 }, uses: 1, price: 0, unique: true, desc: 'Permanently +2 Res.' },
  { id: 'chest_key', name: 'Chest Key', kind: 'key', uses: 1, price: 250, desc: 'Opens one chest.' },

  // ── Seals ──
  { id: 'thornseal', name: 'Thornseal', kind: 'seal', uses: 1, price: 2500, desc: 'Promotes a unit of level 10 or higher to an advanced class.' },

  // ── Accessories ──
  { id: 'iron_buckler', name: 'Iron Buckler', kind: 'accessory', bonus: { def: 2 }, price: 800, desc: '+2 Def.' },
  { id: 'ward_charm', name: 'Ward Charm', kind: 'accessory', bonus: { res: 3 }, price: 800, desc: '+3 Res.' },
  { id: 'swift_boots', name: 'Swift Boots', kind: 'accessory', bonus: { mov: 1 }, price: 0, unique: true, desc: '+1 Move.' },
  { id: 'hunters_ring', name: 'Hunter’s Ring', kind: 'accessory', bonus: { skl: 2, crit: 5 }, price: 1000, desc: '+2 Skl, +5 critical.' },
  { id: 'lucky_coin', name: 'Lucky Coin', kind: 'accessory', bonus: { lck: 5, avo: 5 }, price: 700, desc: '+5 Lck, +5 avoid.' },
  { id: 'might_bracer', name: 'Bracer of Might', kind: 'accessory', bonus: { str: 2 }, price: 1200, desc: '+2 Str.' },
  { id: 'sage_pendant', name: 'Sage’s Pendant', kind: 'accessory', bonus: { mag: 2 }, price: 1200, desc: '+2 Mag.' },
  { id: 'wyrmscale_cloak', name: 'Wyrmscale Cloak', kind: 'accessory', bonus: { def: 2, res: 2 }, price: 0, unique: true, desc: '+2 Def, +2 Res.' },
  { id: 'brann_badge', name: 'Greywatch Badge', kind: 'accessory', bonus: { def: 1, res: 1, avo: 10 }, price: 0, unique: true, desc: 'Brann’s old captain’s badge. +1 Def, +1 Res, +10 avoid.' },
];

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(list.map((i) => [i.id, i]));

export function getItem(id: string): ItemDef {
  const it = ITEMS[id];
  if (!it) throw new Error(`Unknown item ${id}`);
  return it;
}

export const SHOP_STOCK: Record<number, string[]> = {
  // Act → items for sale (cumulative).
  1: ['iron_sword', 'steel_sword', 'iron_lance', 'javelin', 'iron_axe', 'hand_axe', 'iron_bow', 'cinder', 'wither', 'glimmer', 'mend', 'vulnerary', 'chest_key', 'iron_buckler', 'ward_charm'],
  2: ['steel_lance', 'steel_axe', 'steel_bow', 'armorslayer', 'horseslayer', 'hammer', 'gale', 'levin', 'radiance', 'remedy', 'ward_staff', 'elixir', 'lucky_coin', 'hunters_ring', 'thornseal'],
  3: ['silver_sword', 'silver_lance', 'silver_axe', 'silver_bow', 'killing_edge', 'killer_lance', 'killer_axe', 'killer_bow', 'longbow', 'inferno', 'siphon', 'reach', 'might_bracer', 'sage_pendant'],
};
