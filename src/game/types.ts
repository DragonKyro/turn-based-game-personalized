// Core shapes. Everything here is plain, JSON-serializable data: battles and
// saves are stored as-is in localStorage / Firestore.

export type Team = 'player' | 'ally' | 'enemy' | 'other';

export const STAT_KEYS = ['hp', 'str', 'mag', 'skl', 'spd', 'lck', 'def', 'res'] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export type Stats = Record<StatKey, number>;

export const STAT_LABEL: Record<StatKey, string> = {
  hp: 'HP',
  str: 'Str',
  mag: 'Mag',
  skl: 'Skl',
  spd: 'Spd',
  lck: 'Lck',
  def: 'Def',
  res: 'Res',
};

export type MoveType = 'foot' | 'armor' | 'horse' | 'flier' | 'highland' | 'beast';

export type WeaponType = 'sword' | 'lance' | 'axe' | 'bow' | 'tome' | 'light' | 'hex' | 'staff' | 'fang';
export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
export const RANK_ORDER: Rank[] = ['E', 'D', 'C', 'B', 'A', 'S'];

/** Unit tags that weapons can be effective against. */
export type Tag = 'armored' | 'mounted' | 'flying' | 'monster';

export type SpriteBody = 'foot' | 'armor' | 'robe' | 'horse' | 'griffon' | 'wolf' | 'wraith' | 'wyrm' | 'husk';

export interface ClassDef {
  id: string;
  name: string;
  tier: 1 | 2;
  moveType: MoveType;
  mov: number;
  /** Build: weapons heavier than this slow the unit down. */
  con: number;
  base: Stats;
  caps: Stats;
  /** Added to the character's personal growths (percent). */
  growth: Stats;
  weapons: Partial<Record<WeaponType, Rank>>;
  skills: string[];
  art?: string;
  promotes?: string[];
  tags: Tag[];
  sprite: { body: SpriteBody; head?: string; weapon?: string; cape?: boolean };
  /** Promotion only on this route (Rowan's two lord classes). */
  route?: Route;
  desc: string;
  /** Bonus crit (swordmasters, berserkers). */
  critBonus?: number;
}

export type ItemKind = 'weapon' | 'staff' | 'consumable' | 'accessory' | 'seal' | 'key';

export type StaffEffect = 'heal' | 'area_heal' | 'ward' | 'restore';

export interface ItemDef {
  id: string;
  name: string;
  kind: ItemKind;
  price: number;
  desc: string;
  wtype?: WeaponType;
  rank?: Rank;
  mt?: number;
  hit?: number;
  crit?: number;
  wt?: number;
  range?: [number, number];
  /** Uses Mag and targets Res. */
  magic?: boolean;
  effective?: Tag[];
  brave?: boolean;
  /** Heals the wielder for half the damage dealt. */
  drain?: boolean;
  /** Only this character can wield it. */
  personal?: string;
  /** Staff: base heal amount; staff/consumable effects. */
  heal?: number;
  staff?: StaffEffect;
  staffRange?: number;
  /** Consumables: uses per stack (vulneraries, boosters). */
  uses?: number;
  /** Permanent stat boost (boosters) or accessory bonus. */
  boost?: Partial<Stats> & { mov?: number };
  /** Accessory / weapon bonus applied while carried / equipped. */
  bonus?: Partial<Stats> & { mov?: number; crit?: number; avo?: number };
  /** Not for sale in shops, not sellable. */
  unique?: boolean;
}

export interface ItemStack {
  id: string;
  uses?: number;
}

export type Route = 'common' | 'crown' | 'thorn';

/** A recruited unit as it lives in the save between battles. */
export interface UnitData {
  uid: string;
  charId?: string;
  name: string;
  classId: string;
  level: number;
  exp: number;
  /** Absolute base stats (class base already included). */
  stats: Stats;
  growths: Stats;
  /** First usable weapon in the list is the equipped one. */
  items: ItemStack[];
  accessory: string | null;
  skills: string[];
  kills: number;
  battles: number;
}

export type AIMode =
  | 'charge' // always advance on and attack the best target
  | 'guard' // attack anything it can reach this turn, otherwise stay put
  | 'hold' // never move, attack only what is already in range
  | 'boss' // like hold, but heals on its throne
  | 'raider' // head for villages to raze them, fight what blocks the way
  | 'healer' // heal wounded friends, keep away from danger
  | 'flee' // head for the escape tile
  | 'idle'; // does nothing (villagers)

export interface AIConfig {
  mode: AIMode;
  /** Becomes 'charge' once a hostile comes within this many tiles. */
  aggro?: number;
  /** Becomes 'charge' from this turn on. */
  wakeTurn?: number;
  /** Escape / target tile for flee & raider modes. */
  goal?: [number, number];
  /** Prefer attacking this unit tag / charId when possible. */
  focus?: string;
}

export interface Buff {
  id: string;
  stats: Partial<Stats>;
  turns: number;
}

/** A unit on the battlefield. */
export interface BUnit extends UnitData {
  team: Team;
  x: number;
  y: number;
  hp: number;
  done: boolean;
  /** Moved this turn but has not acted yet (canto keeps leftover movement). */
  moved: boolean;
  /** Movement spent this turn (Charge, Canto). */
  movedDist?: number;
  /** Canto: may still move this many points after acting. */
  cantoLeft?: number;
  ai?: AIConfig;
  boss?: boolean;
  /** Event/objective handle ("haldor", "brann"). */
  tag?: string;
  /** Leader with a command aura of this radius. */
  aura?: number;
  cooldowns: Record<string, number>;
  buffs: Buff[];
  /** Drops its last item on defeat. */
  drops?: boolean;
  /** Portrait / speaker id in the cast list (bosses, named NPCs). */
  cast?: string;
  /** Line shown the first time a player unit fights this unit. */
  quote?: string;
  /** Line shown when this unit is defeated. */
  death?: string;
  quoted?: boolean;
  /** Story-critical: losing this unit loses the battle. */
  vital?: boolean;
  /** Defeat doesn't kill (captured / retreats). */
  retreats?: boolean;
  dead?: boolean;
  /** Has left the map (escaped / retreated). */
  gone?: boolean;
  /** Joined the battle this many player phases ago (for spawn animation). */
  spawnedTurn?: number;
}

export type TerrainId =
  | 'plain'
  | 'road'
  | 'forest'
  | 'hill'
  | 'mountain'
  | 'peak'
  | 'water'
  | 'ford'
  | 'bridge'
  | 'sand'
  | 'snow'
  | 'fort'
  | 'village'
  | 'house'
  | 'wall'
  | 'gate'
  | 'throne'
  | 'floor'
  | 'pillar'
  | 'door'
  | 'ruins'
  | 'blight'
  | 'thicket'
  | 'cliff'
  | 'tent'
  | 'stairs'
  | 'carpet';

export interface TerrainDef {
  id: TerrainId;
  name: string;
  def: number;
  avo: number;
  /** Percent of max HP restored at the start of the occupant's turn. */
  heal?: number;
  /** Percent of max HP lost at the start of the occupant's turn (blight). */
  harm?: number;
  /** Movement cost per move type; missing = impassable. */
  cost: Partial<Record<MoveType, number>>;
}

export type Biome = 'grass' | 'snow' | 'forest' | 'castle' | 'night' | 'blight' | 'autumn';

export interface MapDef {
  name: string;
  biome: Biome;
  rows: string[];
}

export type Cond = string; // see content/cond.ts: "flag & !other | alive:brann"

export type Objective =
  | { type: 'rout' }
  | { type: 'boss' }
  | { type: 'seize'; x: number; y: number }
  | { type: 'survive'; turns: number }
  | { type: 'escape'; tiles: [number, number][]; who: 'rowan' | 'vital' }
  | { type: 'defend'; turns: number; tag: string };

export interface UnitSpawn {
  /** Named character (playable or story NPC). */
  char?: string;
  class?: string;
  level?: number;
  team?: Team;
  x: number;
  y: number;
  items?: string[];
  ai?: AIConfig;
  boss?: boolean;
  tag?: string;
  name?: string;
  cast?: string;
  quote?: string;
  death?: string;
  drops?: boolean;
  vital?: boolean;
  retreats?: boolean;
  aura?: number;
  accessory?: string;
  skills?: string[];
  /** Only spawn if this condition holds (campaign flags). */
  if?: Cond;
  /** Hard mode only. */
  hard?: boolean;
  /** Stat bonus on top of the level formula (bosses). */
  bonus?: Partial<Stats>;
}

export type EventTrigger =
  | { start: true }
  | { turn: number; phase?: Team }
  | { talk: [string, string] }
  | { visit: [number, number] }
  | { defeat: string }
  | { area: [number, number, number, number]; who?: 'player' | 'rowan' }
  | { reach: string; tag: string };

export interface BattleEventDef {
  id: string;
  on: EventTrigger;
  /** Scene script played when it fires. */
  scene?: string;
  spawn?: UnitSpawn[];
  /** Effects (same syntax as scene `do:` lines). */
  do?: string;
  if?: Cond;
  /** Battle-time condition (bonus-check syntax: "bflag:x", "!fell:brann", "count:refugee>=2"); checked when the trigger fires. */
  when?: string;
  /** For visits: item / gold reward. */
  reward?: { item?: string; gold?: number };
}

export interface ChestDef {
  x: number;
  y: number;
  item?: string;
  gold?: number;
}

export interface BonusObjective {
  id: string;
  text: string;
  /** Evaluated at victory with battle-local conditions (see battle.ts). */
  check: string;
  reward?: { item?: string; gold?: number };
  /** Campaign flag set when achieved. */
  flag?: string;
}

export interface ChapterDef {
  id: string;
  kind: 'main' | 'tale';
  /** "Prologue", "Chapter 3", "Tale" */
  label: string;
  title: string;
  route: Route;
  /** Location on the world map (0-100 coordinates). */
  where: { name: string; x: number; y: number };
  summary: string;
  intro: string;
  outro: string;
  map: MapDef;
  objective: Objective;
  /** Extra loss condition text (e.g. "Elinor falls"). */
  loseText?: string;
  bonus?: BonusObjective[];
  deploy: { max: number; tiles: [number, number][]; forced?: string[] };
  /** Characters who join (or appear as guests) at battle start. */
  joins?: UnitSpawn[];
  units: UnitSpawn[];
  events?: BattleEventDef[];
  chests?: ChestDef[];
  /** Next main chapter; first matching branch wins. */
  next?: { if?: Cond; to: string }[];
  /** Tales unlocked after this chapter (if their condition holds). */
  unlocks?: { tale: string; if?: Cond }[];
  gold?: number;
  music?: string;
  /** Tale only: whose story this is (must be alive and recruited). */
  hero?: string;
  /** Tale only: the main chapter after which it stops being available. */
  expires?: string;
}

/** Things the UI should show after an action, in order. */
export type Notice =
  | { kind: 'scene'; id: string; script: string }
  | { kind: 'quote'; cast?: string; name: string; text: string }
  | { kind: 'toast'; text: string }
  | { kind: 'spawn'; uids: string[] }
  | { kind: 'victory' }
  | { kind: 'defeat'; reason: string };

/** A battle in progress. Self-contained: campaign conditions are resolved when it is created. */
export interface BattleState {
  chapterId: string;
  w: number;
  h: number;
  terrain: TerrainId[][];
  units: BUnit[];
  turn: number;
  phase: Team;
  rng: number;
  nextUid: number;
  objective: Objective;
  bonus: BonusObjective[];
  events: BattleEventDef[];
  fired: string[];
  /** "x,y" → state of each visitable village. */
  villages: Record<string, 'open' | 'visited' | 'razed'>;
  chests: ChestDef[];
  chestsOpened: string[];
  /** Battle-local flags (set by events, read by bonus objectives). */
  bflags: Record<string, boolean>;
  /** Campaign effects (scene `do:` syntax) applied on victory. */
  campaignOps: string[];
  notices: Notice[];
  outcome?: 'victory' | 'defeat';
  difficulty: 'normal' | 'hard';
  mode: 'classic' | 'casual';
  /** Support points earned this battle, by pair key. */
  supportGain: Record<string, number>;
  /** Pair keys with support conversations (only these gain points). */
  supportPairs: string[];
  /** Support rank (1 C, 2 B, 3 A) of each pair, copied from the campaign. */
  supportRanks: Record<string, number>;
  losses: string[];
  phaseStarted: boolean;
}

export type FactionTrust = 'crown' | 'thorn' | 'clans';

export interface SupportState {
  points: number;
  /** Highest rank conversation seen (0 none, 1 C, 2 B, 3 A). */
  rank: number;
}

/** One campaign save slot. */
export interface Campaign {
  id: string;
  createdAt: number;
  updatedAt: number;
  playMs: number;
  difficulty: 'normal' | 'hard';
  mode: 'classic' | 'casual';
  route: Route;
  /** Next main chapter to play (or 'ending'). */
  chapter: string;
  completed: string[];
  flags: Record<string, boolean>;
  trust: Record<FactionTrust, number>;
  roster: UnitData[];
  /** Fallen characters (classic mode) and those who left the army. */
  fallen: string[];
  departed: string[];
  convoy: ItemStack[];
  gold: number;
  supports: Record<string, SupportState>;
  talesDone: string[];
  journal: { chapter: string; text: string }[];
  ending?: string;
  /** A won battle whose outro scene hasn't finished yet (replayed after a reload). */
  pendingOutro?: string;
}
