import { CELLS, type BuildingType, type Grid } from '../engine/buildings';
import { neighbours, scoreGrid, type ScoreResult } from '../engine/scoring';
import type { Identity } from './types';

export type Dimension = 'agriculture' | 'commerce' | 'industry' | 'wellbeing' | 'residential' | 'connectivity';
export const DIMENSIONS: Dimension[] = ['agriculture', 'commerce', 'industry', 'wellbeing', 'residential', 'connectivity'];

export const IDENTITY_OF: Record<Dimension, Identity> = {
  agriculture: 'farming',
  commerce: 'market',
  industry: 'working',
  wellbeing: 'garden',
  residential: 'family',
  connectivity: 'crossroads',
};

export const IDENTITY_NAME: Record<Identity, string> = {
  farming: 'Farming town',
  market: 'Market town',
  working: 'Working town',
  garden: 'Garden town',
  family: 'Family town',
  crossroads: 'Crossroads town',
  thriving: 'Thriving town',
};

/**
 * Typical value of each dimension on a board built by the greedy benchmark bot
 * (mean over 2,000 random decks, shipped scoring; regenerate with
 * `npx tsx scripts/identity-pars.ts`). Every dimension is a ratio to its par,
 * so the deck's fixed composition doesn't decide the identity; the
 * arrangement does.
 */
export const PARS: Record<Dimension, number> = {
  agriculture: 14.3,
  commerce: 23.4,
  industry: 14.9,
  wellbeing: 29.3,
  residential: 20.7,
  connectivity: 34.3,
};

function pairs(grid: Grid, a: BuildingType, b: BuildingType): number {
  let n = 0;
  for (let i = 0; i < CELLS; i++) {
    for (const j of neighbours(i)) {
      if (j < i) continue;
      if ((grid[i] === a && grid[j] === b) || (grid[i] === b && grid[j] === a)) n++;
    }
  }
  return n;
}

function mixedPairs(grid: Grid): number {
  let n = 0;
  for (let i = 0; i < CELLS; i++) for (const j of neighbours(i)) if (j > i && grid[i] && grid[j] && grid[i] !== grid[j]) n++;
  return n;
}

/** Raw dimension values. Every term comes from the board, so endings can only describe what's there. */
export function dimensions(grid: Grid, res: ScoreResult = scoreGrid(grid)): Record<Dimension, number> {
  return {
    agriculture: res.byType.farm,
    commerce: res.byType.market,
    industry: res.byType.factory + 4 * pairs(grid, 'factory', 'factory'),
    wellbeing: res.byType.park + 2 * pairs(grid, 'house', 'park'),
    residential: Math.max(0, res.byType.house),
    connectivity: res.byType.well + mixedPairs(grid) / 2,
  };
}

export interface IdentityResult {
  identity: Identity;
  /** Dimension ratio to par, highest first. */
  ranked: { dim: Dimension; ratio: number }[];
}

/** Balanced → thriving: every dimension within 20% of the others' typical level. */
export function townIdentity(grid: Grid, res: ScoreResult = scoreGrid(grid)): IdentityResult {
  const d = dimensions(grid, res);
  const ranked = DIMENSIONS.map((dim) => ({ dim, ratio: PARS[dim] > 0 ? d[dim] / PARS[dim] : 0 }))
    .sort((a, b) => b.ratio - a.ratio || DIMENSIONS.indexOf(a.dim) - DIMENSIONS.indexOf(b.dim));
  const top = ranked[0].ratio, bottom = ranked[ranked.length - 1].ratio;
  const thriving = top < 1.2 && bottom >= 0.8;
  return { identity: thriving ? 'thriving' : IDENTITY_OF[ranked[0].dim], ranked };
}
