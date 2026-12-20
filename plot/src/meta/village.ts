import { add, canAfford, scale, spend, sum, type Cost, type Wallet } from './economy';

/**
 * The persistent village. It produces resources after each finished game
 * ("harvest", so there is nothing to wait for) and unlocks features. It never
 * touches battle rules: nothing here is imported by the engine.
 */
export type VillageBuildingId =
  | 'townhall' | 'house' | 'farm' | 'market' | 'workshop' | 'park' | 'factory'
  | 'waterworks' | 'station' | 'library' | 'museum' | 'festival';

export type DistrictId = 'centre' | 'riverside' | 'market-row' | 'station-quarter';

export interface Requirement {
  townhall?: number;
  battles?: number;
  /** Campaign chapter that must be finished (chapter id). */
  chapter?: string;
  league?: number;
}

export interface VillageBuildingDef {
  id: VillageBuildingId;
  name: string;
  maxLevel: number;
  /** How many of this building a village may have. */
  limit: number;
  /** Cost to build (level 1) is cost(1); upgrading to level L costs cost(L). */
  baseCost: Cost;
  /** Resources added to each harvest, per level. */
  produce: Cost;
  does: string;
  requires: Requirement;
  color: string;
  roof: string;
}

const B = (d: VillageBuildingDef) => d;
export const BUILDINGS_V: Record<VillageBuildingId, VillageBuildingDef> = {
  townhall: B({ id: 'townhall', name: 'Town Hall', maxLevel: 5, limit: 1, baseCost: { coins: 150, timber: 60, stone: 40 }, produce: { coins: 4 }, does: 'The heart of the village. Its level caps every other building\u2019s level.', requires: {}, color: '#E8D9BE', roof: '#3D5A80' }),
  house: B({ id: 'house', name: 'House', maxLevel: 3, limit: 6, baseCost: { coins: 60, timber: 25 }, produce: { coins: 3 }, does: 'Villagers who pay a little rent after every game.', requires: {}, color: '#F3E3CF', roof: '#CF7F62' }),
  farm: B({ id: 'farm', name: 'Farm', maxLevel: 3, limit: 4, baseCost: { coins: 50, timber: 30 }, produce: { coins: 2, timber: 1 }, does: 'Fields and a woodlot: coins and a little timber.', requires: {}, color: '#F1E2B6', roof: '#E3B95A' }),
  market: B({ id: 'market', name: 'Market', maxLevel: 3, limit: 1, baseCost: { coins: 140, timber: 50 }, produce: { coins: 8 }, does: 'The best coin producer in the village.', requires: { townhall: 2 }, color: '#F6D9D0', roof: '#EC9A86' }),
  workshop: B({ id: 'workshop', name: 'Workshop', maxLevel: 3, limit: 1, baseCost: { coins: 100, timber: 70, stone: 20 }, produce: { timber: 3 }, does: 'Craft locked building cards from timber and stone. Each level makes crafting 15% cheaper.', requires: { battles: 3 }, color: '#E2D2BF', roof: '#8C6D52' }),
  park: B({ id: 'park', name: 'Park', maxLevel: 3, limit: 2, baseCost: { coins: 70, timber: 20 }, produce: { community: 1 }, does: 'A green where neighbours meet: Community Points.', requires: {}, color: '#DDEBD2', roof: '#8FB584' }),
  factory: B({ id: 'factory', name: 'Factory', maxLevel: 3, limit: 1, baseCost: { coins: 120, timber: 60 }, produce: { stone: 3 }, does: 'Quarry and kiln: steady stone.', requires: { townhall: 2 }, color: '#DCE1E6', roof: '#8C9BAA' }),
  waterworks: B({ id: 'waterworks', name: 'Waterworks', maxLevel: 3, limit: 1, baseCost: { coins: 160, timber: 40, stone: 60 }, produce: { timber: 2, stone: 2 }, does: 'Pumps and a sawmill race: timber and stone.', requires: { chapter: 'bellwater' }, color: '#DCE7F0', roof: '#6E9BC0' }),
  station: B({ id: 'station', name: 'Railway Station', maxLevel: 3, limit: 1, baseCost: { coins: 200, timber: 80, stone: 60 }, produce: { coins: 5 }, does: 'Visitors arrive by train: lets you share your village as a visit link.', requires: { chapter: 'willowbrook', townhall: 2 }, color: '#EBDDC6', roof: '#7A5A44' }),
  library: B({ id: 'library', name: 'Library', maxLevel: 3, limit: 1, baseCost: { coins: 180, timber: 60, stone: 50 }, produce: { community: 2 }, does: 'Keeps your battle reports: each level stores 20 more in your match history.', requires: { townhall: 3 }, color: '#E8E0F0', roof: '#7E6BA8' }),
  museum: B({ id: 'museum', name: 'Museum', maxLevel: 3, limit: 1, baseCost: { coins: 240, timber: 60, stone: 100 }, produce: { community: 2, coins: 2 }, does: 'Shows off your peak leagues and card collection on your profile and visits.', requires: { townhall: 3, league: 2 }, color: '#F0EBE0', roof: '#B9A27A' }),
  festival: B({ id: 'festival', name: 'Festival Square', maxLevel: 3, limit: 1, baseCost: { coins: 300, timber: 100, stone: 100, community: 40 }, produce: { community: 4, coins: 4 }, does: 'Where the Festival of Lights is held. Adds a lantern glow to your village.', requires: { chapter: 'oldstation', townhall: 4 }, color: '#FBF0D2', roof: '#F2C46D' }),
};
export const BUILDING_ORDER = Object.keys(BUILDINGS_V) as VillageBuildingId[];

export interface District { id: DistrictId; name: string; lots: number; requires: Requirement; blurb: string }
export const DISTRICTS: District[] = [
  { id: 'centre', name: 'Village Centre', lots: 8, requires: {}, blurb: 'Where it all starts.' },
  { id: 'riverside', name: 'Riverside', lots: 4, requires: { chapter: 'millhaven' }, blurb: 'Opened after Millhaven: room along the water.' },
  { id: 'market-row', name: 'Market Row', lots: 4, requires: { chapter: 'marketcross' }, blurb: 'Opened after Market Cross: a lane of shopfronts.' },
  { id: 'station-quarter', name: 'Station Quarter', lots: 4, requires: { chapter: 'oldstation' }, blurb: 'Opened after Old Station: the line comes to you.' },
];

export interface Lot { district: DistrictId; building: VillageBuildingId | null; level: number }
export interface VillageState { v: 1; name: string; lots: Lot[] }

/** Lot indices: districts in order, each district's lots consecutive. */
export function lotRanges(): Record<DistrictId, [number, number]> {
  const out = {} as Record<DistrictId, [number, number]>;
  let i = 0;
  for (const d of DISTRICTS) { out[d.id] = [i, i + d.lots]; i += d.lots; }
  return out;
}
export const LOT_COUNT = DISTRICTS.reduce((a, d) => a + d.lots, 0);

export function newVillage(name = 'My village'): VillageState {
  const lots: Lot[] = DISTRICTS.flatMap((d) => Array.from({ length: d.lots }, () => ({ district: d.id, building: null, level: 0 })));
  lots[0] = { district: 'centre', building: 'townhall', level: 1 };
  lots[1] = { district: 'centre', building: 'house', level: 1 };
  lots[2] = { district: 'centre', building: 'house', level: 1 };
  lots[3] = { district: 'centre', building: 'farm', level: 1 };
  return { v: 1, name, lots };
}

/** What the rest of the game knows about the player, for requirement checks. */
export interface Progress { battles: number; chaptersDone: string[]; peakLeague: number }

export const townhallLevel = (v: VillageState) => v.lots.find((l) => l.building === 'townhall')?.level ?? 0;
export const countOf = (v: VillageState, id: VillageBuildingId) => v.lots.filter((l) => l.building === id).length;
export const levelOf = (v: VillageState, id: VillageBuildingId) => Math.max(0, ...v.lots.filter((l) => l.building === id).map((l) => l.level));

export function unmet(req: Requirement, v: VillageState, p: Progress): string[] {
  const out: string[] = [];
  if (req.townhall && townhallLevel(v) < req.townhall) out.push(`Town Hall level ${req.townhall}`);
  if (req.battles && p.battles < req.battles) out.push(`${req.battles} finished games (${p.battles} so far)`);
  if (req.chapter && !p.chaptersDone.includes(req.chapter)) out.push(`finish the story chapter “${CHAPTER_NAMES[req.chapter] ?? req.chapter}”`);
  if (req.league != null && p.peakLeague < req.league) out.push(`reach ${LEAGUE_NAMES[req.league]} league`);
  return out;
}
// Display names only (kept here so meta doesn't depend on the story/league modules).
const CHAPTER_NAMES: Record<string, string> = { willowbrook: 'Willowbrook', millhaven: 'Millhaven', bellwater: 'Bellwater', ironwood: 'Ironwood', marketcross: 'Market Cross', fernhill: 'Fernhill', oldstation: 'Old Station' };
const LEAGUE_NAMES = ['Wood', 'Stone', 'Bronze', 'Silver', 'Gold', 'Crystal', 'Master'];

export const districtOpen = (d: District, v: VillageState, p: Progress) => unmet(d.requires, v, p).length === 0;

/** Cost of reaching `level` (1 = build). Grows ×1.8 per level. */
export const costFor = (id: VillageBuildingId, level: number): Cost => scale(BUILDINGS_V[id].baseCost, Math.pow(1.8, level - 1));

export type Check = { ok: true; cost: Cost } | { ok: false; why: string[] };

export function canBuild(v: VillageState, p: Progress, w: Wallet, lot: number, id: VillageBuildingId): Check {
  const l = v.lots[lot];
  const def = BUILDINGS_V[id];
  const why: string[] = [];
  if (!l) return { ok: false, why: ['No such lot'] };
  if (l.building) why.push('This lot is taken');
  const d = DISTRICTS.find((x) => x.id === l.district)!;
  if (!districtOpen(d, v, p)) why.push(`${d.name} isn’t open yet`);
  if (countOf(v, id) >= def.limit) why.push(def.limit === 1 ? 'You already have one' : `Limit of ${def.limit} reached`);
  why.push(...unmet(def.requires, v, p));
  const cost = costFor(id, 1);
  if (!canAfford(w, cost)) why.push('Not enough resources');
  return why.length ? { ok: false, why } : { ok: true, cost };
}

export function canUpgrade(v: VillageState, w: Wallet, lot: number): Check {
  const l = v.lots[lot];
  if (!l?.building) return { ok: false, why: ['Nothing to upgrade'] };
  const def = BUILDINGS_V[l.building];
  const why: string[] = [];
  if (l.level >= def.maxLevel) why.push('Already at the top level');
  else if (l.building !== 'townhall' && l.level + 1 > townhallLevel(v)) why.push(`Needs Town Hall level ${l.level + 1}`);
  const cost = costFor(l.building, l.level + 1);
  if (!why.length && !canAfford(w, cost)) why.push('Not enough resources');
  return why.length ? { ok: false, why } : { ok: true, cost };
}

/** Pure build. Throws if not allowed (callers check canBuild first). */
export function build(v: VillageState, p: Progress, w: Wallet, lot: number, id: VillageBuildingId): { village: VillageState; wallet: Wallet } {
  const c = canBuild(v, p, w, lot, id);
  if (!c.ok) throw new Error(c.why.join('; '));
  const lots = v.lots.slice();
  lots[lot] = { ...lots[lot], building: id, level: 1 };
  return { village: { ...v, lots }, wallet: spend(w, c.cost) };
}

export function upgrade(v: VillageState, w: Wallet, lot: number): { village: VillageState; wallet: Wallet } {
  const c = canUpgrade(v, w, lot);
  if (!c.ok) throw new Error(c.why.join('; '));
  const lots = v.lots.slice();
  lots[lot] = { ...lots[lot], level: lots[lot].level + 1 };
  return { village: { ...v, lots }, wallet: spend(w, c.cost) };
}

/** Resources the village adds after each finished game. */
export function harvest(v: VillageState): Cost {
  return sum(...v.lots.filter((l) => l.building).map((l) => scale(BUILDINGS_V[l.building!].produce, l.level)));
}
export const applyHarvest = (v: VillageState, w: Wallet) => add(w, harvest(v));

/** Library: how many battle reports are kept. */
export const historyLimit = (v: VillageState) => 20 + 20 * levelOf(v, 'library');

export function sanitizeVillage(raw: unknown): VillageState {
  const fresh = newVillage();
  if (!raw || typeof raw !== 'object') return fresh;
  const r = raw as Partial<VillageState>;
  const name = typeof r.name === 'string' ? r.name.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, 30) || fresh.name : fresh.name;
  if (!Array.isArray(r.lots)) return { ...fresh, name };
  const lots = fresh.lots.map((l, i) => {
    const x = r.lots![i] as Partial<Lot> | undefined;
    if (!x || x.building == null) return { ...l, building: i === 0 ? l.building : null, level: i === 0 ? Math.max(1, l.level) : 0 };
    if (!(x.building in BUILDINGS_V)) return { ...l, building: null, level: 0 };
    const max = BUILDINGS_V[x.building].maxLevel;
    const level = Number.isInteger(x.level) ? Math.min(max, Math.max(1, x.level!)) : 1;
    return { ...l, building: x.building, level };
  });
  if (!lots.some((l) => l.building === 'townhall')) lots[0] = { ...lots[0], building: 'townhall', level: 1 };
  return { v: 1, name, lots };
}
