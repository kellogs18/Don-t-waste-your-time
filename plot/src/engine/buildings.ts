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
  color: string;
}

/** Cozy identities. Colour is never the only cue: each also has an illustration, emoji and label. */
export const BUILDINGS: Record<BuildingType, BuildingMeta> = {
  house: { type: 'house', name: 'House', emoji: '🏠', color: '#CF7F62' }, // warm terracotta
  farm: { type: 'farm', name: 'Farm', emoji: '🌾', color: '#E3B95A' }, // soft golden yellow
  park: { type: 'park', name: 'Park', emoji: '🌳', color: '#8FB584' }, // sage green
  factory: { type: 'factory', name: 'Factory', emoji: '🏭', color: '#8C9BAA' }, // dusty blue-grey
  market: { type: 'market', name: 'Market', emoji: '🏪', color: '#EC9A86' }, // muted coral
  well: { type: 'well', name: 'Well', emoji: '⛲', color: '#AE9FD3' }, // soft lavender
};
