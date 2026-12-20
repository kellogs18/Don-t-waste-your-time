import { BUILDING_TYPES, type BuildingType } from '../engine/buildings';

/**
 * Cosmetics are purely visual. Nothing in this folder is imported by the rules
 * engine (src/engine), so they cannot affect scoring, deck order or odds.
 */
export type CosmeticKind = 'theme' | 'skin' | 'decoration' | 'background';

export interface Cosmetic {
  id: string;
  kind: CosmeticKind;
  name: string;
  description: string;
  /** Skins only. */
  building?: BuildingType;
  /** Owned by everyone from the start. */
  free?: boolean;
}

export const CATALOG: Cosmetic[] = [
  // City themes
  { id: 'theme-countryside', kind: 'theme', name: 'Countryside', description: 'Soft grass and warm cream. Home sweet home.', free: true },
  { id: 'theme-spring', kind: 'theme', name: 'Spring', description: 'Fresh greens and blossom pink.' },
  { id: 'theme-autumn', kind: 'theme', name: 'Autumn', description: 'Russet leaves and golden light.' },
  { id: 'theme-winter', kind: 'theme', name: 'Winter', description: 'Snowy lots and frosted paths.' },
  { id: 'theme-seaside', kind: 'theme', name: 'Seaside', description: 'Sandy plots and sea-glass blues.' },
  { id: 'theme-night', kind: 'theme', name: 'Night town', description: 'Lamplight on a quiet evening.' },
  { id: 'theme-lanthorn', kind: 'theme', name: 'Lanthorn', description: 'Festival dusk: lantern gold on deep blue.' },
  // Building skins
  ...BUILDING_TYPES.map((b) => ({ id: `skin-${b}-classic`, kind: 'skin' as const, name: 'Classic', description: 'The original look.', building: b, free: true })),
  { id: 'skin-house-cottage', kind: 'skin', building: 'house', name: 'Thatched cottage', description: 'A round window and a straw roof.' },
  { id: 'skin-farm-windmill', kind: 'skin', building: 'farm', name: 'Windmill', description: 'Sails turning over the fields.' },
  { id: 'skin-market-bakery', kind: 'skin', building: 'market', name: 'Bakery', description: 'Fresh bread every morning.' },
  { id: 'skin-factory-workshop', kind: 'skin', building: 'factory', name: 'Workshop', description: 'A brick workshop with a big gear.' },
  { id: 'skin-park-pond', kind: 'skin', building: 'park', name: 'Pond garden', description: 'Reeds, a little pond, a happy duck.' },
  { id: 'skin-well-fountain', kind: 'skin', building: 'well', name: 'Fountain', description: 'A tiered fountain for the square.' },
  // Decorations (around the board)
  { id: 'deco-trees', kind: 'decoration', name: 'Trees', description: 'A row of little trees along the edge.', free: true },
  { id: 'deco-flowers', kind: 'decoration', name: 'Flowers', description: 'Tulips by the roadside.' },
  { id: 'deco-lamps', kind: 'decoration', name: 'Street lamps', description: 'Warm lamps for the evening walk.' },
  { id: 'deco-fountains', kind: 'decoration', name: 'Fountains', description: 'A splash of water at the corners.' },
  { id: 'deco-paths', kind: 'decoration', name: 'Paths', description: 'Cobbled lanes between the lots.' },
  { id: 'deco-lanterns', kind: 'decoration', name: 'Lanterns', description: 'Paper lanterns from the Festival of Lights.' },
  { id: 'deco-benches', kind: 'decoration', name: 'Benches', description: 'Somewhere to sit and admire your town.' },
  // Backgrounds
  { id: 'bg-sky', kind: 'background', name: 'Clear sky', description: 'A calm morning sky.', free: true },
  { id: 'bg-sunset', kind: 'background', name: 'Sunset', description: 'Peach and lilac evening light.' },
  { id: 'bg-hills', kind: 'background', name: 'Rolling hills', description: 'Green hills on the horizon.' },
  { id: 'bg-snow', kind: 'background', name: 'Snowfields', description: 'Quiet white fields.' },
  { id: 'bg-sea', kind: 'background', name: 'Sea view', description: 'Waves on the horizon.' },
  { id: 'bg-meadow', kind: 'background', name: 'Valley meadow', description: 'The view from Willowbrook bend.' },
  { id: 'bg-stars', kind: 'background', name: 'Starry night', description: 'A sky full of stars.' },
];

export const BY_ID = new Map(CATALOG.map((c) => [c.id, c]));

export interface Selection {
  theme: string;
  background: string;
  skins: Record<BuildingType, string>;
  decorations: string[];
}

export const DEFAULT_SELECTION: Selection = {
  theme: 'theme-countryside',
  background: 'bg-sky',
  skins: Object.fromEntries(BUILDING_TYPES.map((b) => [b, `skin-${b}-classic`])) as Record<BuildingType, string>,
  decorations: ['deco-trees'],
};

/** Coerce stored/untrusted selection to something valid and owned. */
export function sanitizeSelection(raw: unknown, owns: (id: string) => boolean): Selection {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Selection>;
  const pick = (id: unknown, kind: CosmeticKind, fallback: string, building?: BuildingType) => {
    const c = typeof id === 'string' ? BY_ID.get(id) : undefined;
    return c && c.kind === kind && (!building || c.building === building) && owns(c.id) ? c.id : fallback;
  };
  const skinsRaw = (r.skins && typeof r.skins === 'object' ? r.skins : {}) as Record<string, unknown>;
  return {
    theme: pick(r.theme, 'theme', DEFAULT_SELECTION.theme),
    background: pick(r.background, 'background', DEFAULT_SELECTION.background),
    skins: Object.fromEntries(BUILDING_TYPES.map((b) => [b, pick(skinsRaw[b], 'skin', DEFAULT_SELECTION.skins[b], b)])) as Record<BuildingType, string>,
    decorations: Array.isArray(r.decorations)
      ? [...new Set(r.decorations.filter((d) => typeof d === 'string' && BY_ID.get(d)?.kind === 'decoration' && owns(d)))]
      : DEFAULT_SELECTION.decorations.slice(),
  };
}
