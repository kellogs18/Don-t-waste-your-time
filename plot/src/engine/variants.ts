import type { BuildingType } from './buildings';
import { CONFIG, type ScoringConfig, type VariantRule } from './config';

/**
 * Casual-mode building cards. Each replaces one category's scoring rule.
 * They are never used in ranked, daily, friend-challenge or campaign games,
 * which always use the base rules, so collecting them can't buy an edge.
 * Values tuned so a greedy player averages within ~6% of base rules with any
 * single variant (BALANCE.md § Variants; `npm run sim -- --variants`).
 */
export type VariantId =
  | 'cottage' | 'townhouse' | 'manor'
  | 'orchard' | 'vineyard' | 'greenhouse'
  | 'flower-garden' | 'town-square' | 'botanical-garden'
  | 'workshop' | 'mill' | 'artisan-factory'
  | 'bakery' | 'general-store' | 'trading-post'
  | 'fountain' | 'water-tower' | 'community-well';

export interface Variant { id: VariantId; base: BuildingType; rule: VariantRule; flavour: string }

const V = (id: VariantId, base: BuildingType, rule: VariantRule, flavour: string): Variant => ({ id, base, rule, flavour });

export const VARIANTS: Variant[] = [
  V('cottage', 'house', { kind: 'linear', name: 'Cottage', base: 1, adj: { park: 2, factory: -3 }, text: '1 pt, +2 per adjacent Park, −3 per adjacent Factory.' }, 'Roses round the door; hates a chimney.'),
  V('townhouse', 'house', { kind: 'linear', name: 'Townhouse', base: 1, adj: { house: 1, park: 1, factory: -1 }, text: '1 pt, +1 per adjacent House or Park, −1 per adjacent Factory.' }, 'Likes neighbours. Tolerates noise.'),
  V('manor', 'house', { kind: 'linear', name: 'Manor', base: 0, adj: { park: 3, market: 1, house: -1, factory: -3 }, text: '+3 per adjacent Park, +1 per Market, −1 per House, −3 per Factory.' }, 'Grounds, please. Not too many neighbours.'),
  V('orchard', 'farm', { kind: 'linear', name: 'Orchard', col: { farm: 2 }, adj: { house: -1 }, text: '2 per other Farm in the same column, −1 per adjacent House.' }, 'Rows run north to south here.'),
  V('vineyard', 'farm', { kind: 'linear', name: 'Vineyard', base: 1, row: { farm: 1 }, adj: { park: 1 }, text: '1 pt, +1 per other Farm in the row, +1 per adjacent Park.' }, 'Slow, patient, picturesque.'),
  V('greenhouse', 'farm', { kind: 'linear', name: 'Greenhouse', base: 2, adj: { well: 2 }, text: '2 pts, +2 per adjacent Well.' }, 'Grows anywhere there is water.'),
  V('flower-garden', 'park', { kind: 'linear', name: 'Flower Garden', adj: { house: 2 }, max: 4, text: '2 per adjacent House (max 4).' }, 'Window boxes for the whole street.'),
  V('town-square', 'park', { kind: 'linear', name: 'Town Square', distinctAdj: 1, adj: { market: 1 }, max: 5, text: '1 per different adjacent type, +1 per adjacent Market (max 5).' }, 'Where everybody ends up.'),
  V('botanical-garden', 'park', { kind: 'linear', name: 'Botanical Garden', base: 2, adj: { park: 1, well: 1 }, max: 4, text: '2 pts, +1 per adjacent Park or Well (max 4).' }, 'Greenery grows greenery.'),
  V('workshop', 'factory', { kind: 'linear', name: 'Workshop', base: 2, adj: { factory: 1 }, text: '2 pts, +1 per adjacent Factory. Houses next to it lose points.' }, 'Better together in a yard.'),
  V('mill', 'factory', { kind: 'linear', name: 'Mill', base: 1, adj: { farm: 2 }, text: '1 pt, +2 per adjacent Farm. Houses next to it lose points.' }, 'Grinds whatever the fields send.'),
  V('artisan-factory', 'factory', { kind: 'linear', name: 'Artisan Factory', base: 2, adj: { market: 1, house: 1 }, text: '2 pts, +1 per adjacent Market or House. Houses next to it still lose points.' }, 'Hand-made, sold next door.'),
  V('bakery', 'market', { kind: 'linear', name: 'Bakery', base: 2, adj: { house: 2, farm: 2 }, max: 8, text: '2 pts, +2 per adjacent House or Farm (max 8).' }, 'Bread for the street, flour from the field.'),
  V('general-store', 'market', { kind: 'linear', name: 'General Store', base: 3, distinctAdj: 1, text: '3 pts, +1 per different adjacent type.' }, 'A bit of everything, always open.'),
  V('trading-post', 'market', { kind: 'linear', name: 'Trading Post', rowDistinct: 2, text: '2 per different building type elsewhere in its row.' }, 'Sees the whole road.'),
  V('fountain', 'well', { kind: 'linear', name: 'Fountain', base: 1, adj: { house: 1, farm: 1, park: 1, factory: 1, market: 1 }, text: '1 pt, +1 per adjacent non-Well building. Doubles nothing.' }, 'Everyone stops for a splash.'),
  V('water-tower', 'well', { kind: 'double', name: 'Water Tower', multiplier: 3, targets: ['farm', 'park'], text: 'Triples its highest-scoring adjacent Farm or Park (one each, like a Well).' }, 'Pressure for the fields and gardens.'),
  V('community-well', 'well', { kind: 'linear', name: 'Community Well', adj: { house: 2, park: 2, market: 1 }, text: '+2 per adjacent House or Park, +1 per adjacent Market. Doubles nothing.' }, 'Where the street meets in the morning.'),
];

export const VARIANT_BY_ID = Object.fromEntries(VARIANTS.map((v) => [v.id, v])) as Record<VariantId, Variant>;
export const isVariantId = (x: unknown): x is VariantId => typeof x === 'string' && x in VARIANT_BY_ID;

/** At most one variant per category. */
export type Loadout = Partial<Record<BuildingType, VariantId>>;

export function sanitizeLoadout(raw: unknown): Loadout {
  const out: Loadout = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (isVariantId(v) && VARIANT_BY_ID[v].base === k) out[k as BuildingType] = v;
  }
  return out;
}

/** Scoring config for a casual game with this loadout. Empty loadout → the base CONFIG object itself. */
export function configFor(loadout: Loadout | undefined, base: ScoringConfig = CONFIG): ScoringConfig {
  const entries = Object.entries(sanitizeLoadout(loadout));
  if (!entries.length) return base;
  return { ...base, variants: Object.fromEntries(entries.map(([k, v]) => [k, VARIANT_BY_ID[v as VariantId].rule])) };
}

export const variantName = (id: VariantId) => VARIANT_BY_ID[id].rule.name;
