export const BUILDING_TYPES = ['house', 'farm', 'park', 'factory', 'market', 'well'] as const;
export type BuildingType = (typeof BUILDING_TYPES)[number];
export type Cell = BuildingType | null;
/** 25 cells, index = row * 5 + col. */
export type Grid = Cell[];

export const SIZE = 5;
export const CELLS = SIZE * SIZE;

export interface BuildingMeta {
  type: BuildingType;
  name: string;
  emoji: string;
  /** Okabe–Ito based, colour-blind safe; always paired with emoji + label. */
  color: string;
}

export const BUILDINGS: Record<BuildingType, BuildingMeta> = {
  house: { type: 'house', name: 'House', emoji: '🏠', color: '#D55E00' },
  farm: { type: 'farm', name: 'Farm', emoji: '🌾', color: '#E8C51C' },
  park: { type: 'park', name: 'Park', emoji: '🌳', color: '#009E73' },
  factory: { type: 'factory', name: 'Factory', emoji: '🏭', color: '#6E6E6E' },
  market: { type: 'market', name: 'Market', emoji: '🏪', color: '#CC79A7' },
  well: { type: 'well', name: 'Well', emoji: '⛲', color: '#0072B2' },
};
