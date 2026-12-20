import type { BuildingType } from './buildings';

/** Every tunable number in the game. See BALANCE.md for how these were chosen. */
export interface ScoringConfig {
  house: { base: number; perPark: number; perFactory: number };
  farm: { perFarm: number };
  market: { perType: number };
  factory: { flat: number };
  park: { perNeighbour: number; max: number };
  well: { multiplier: number };
  deck: Record<BuildingType, number>;
  /**
   * Casual-mode card variants replacing a category's rule. Absent in ranked,
   * daily, challenge and campaign games, which always use the base rules.
   */
  variants?: Partial<Record<BuildingType, VariantRule>>;
}

type PerType = Partial<Record<BuildingType, number>>;

/**
 * A variant's own score: base + Σ coefficient × count, optionally capped.
 * Counts: orthogonal neighbours by type, distinct neighbour types, other
 * cells of each type in the same row / column, distinct types in the row.
 */
export interface LinearRule {
  kind: 'linear';
  base?: number;
  adj?: PerType;
  distinctAdj?: number;
  row?: PerType;
  col?: PerType;
  rowDistinct?: number;
  max?: number;
}

/** A Well variant that multiplies a neighbour, like the base Well, with its own multiplier / allowed targets. */
export interface DoubleRule {
  kind: 'double';
  multiplier: number;
  targets?: BuildingType[];
}

export type VariantRule = (LinearRule | DoubleRule) & { name: string; text: string };

/** v1 values, exactly as specced. Kept for the sim's before/after comparison. */
export const V1_CONFIG: ScoringConfig = {
  house: { base: 1, perPark: 2, perFactory: 2 },
  farm: { perFarm: 1 },
  market: { perType: 2 },
  factory: { flat: 3 },
  park: { perNeighbour: 1, max: 3 },
  well: { multiplier: 2 },
  deck: { house: 6, farm: 5, park: 5, factory: 4, market: 4, well: 3 },
};

/**
 * Shipped values (post balance pass). The only change from v1 is Farm 1 → 2
 * per other Farm in the row; see BALANCE.md for the measurements behind it.
 */
export const CONFIG: ScoringConfig = { ...V1_CONFIG, farm: { perFarm: 2 } };

export const DECK_SIZE = 27;
export const HAND_SIZE = 3;
