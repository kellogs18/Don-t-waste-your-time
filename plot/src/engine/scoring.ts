import { BUILDING_TYPES, CELLS, SIZE, type BuildingType, type Grid } from './buildings';
import { CONFIG, type LinearRule, type ScoringConfig } from './config';

const NEIGHBOURS: number[][] = Array.from({ length: CELLS }, (_, i) => {
  const r = Math.floor(i / SIZE), c = i % SIZE;
  const out: number[] = [];
  // Reading order: up, left, right, down.
  if (r > 0) out.push(i - SIZE);
  if (c > 0) out.push(i - 1);
  if (c < SIZE - 1) out.push(i + 1);
  if (r < SIZE - 1) out.push(i + SIZE);
  return out;
});

export function neighbours(i: number): readonly number[] {
  return NEIGHBOURS[i];
}

export interface ScoreResult {
  total: number;
  /** Points credited to each cell. A Well's cell holds the bonus it added. */
  cells: number[];
  byType: Record<BuildingType, number>;
  /** well index → index of the building it doubled. */
  doubled: Map<number, number>;
}

/** Score of one non-Well building, ignoring Wells' doubling. */
export function baseScore(grid: Grid, i: number, cfg: ScoringConfig = CONFIG): number {
  const t = grid[i];
  if (!t) return 0;
  const ns = NEIGHBOURS[i];
  const v = cfg.variants?.[t];
  if (v?.kind === 'linear') return linearScore(grid, i, v);
  if (v?.kind === 'double') return 0;
  switch (t) {
    case 'house': {
      let parks = 0, factories = 0;
      for (const n of ns) {
        if (grid[n] === 'park') parks++;
        else if (grid[n] === 'factory') factories++;
      }
      return cfg.house.base + cfg.house.perPark * parks - cfg.house.perFactory * factories;
    }
    case 'farm': {
      const row = Math.floor(i / SIZE);
      let others = 0;
      for (let c = 0; c < SIZE; c++) {
        const j = row * SIZE + c;
        if (j !== i && grid[j] === 'farm') others++;
      }
      return cfg.farm.perFarm * others;
    }
    case 'market': {
      const kinds = new Set<BuildingType>();
      for (const n of ns) { const g = grid[n]; if (g) kinds.add(g); }
      return cfg.market.perType * kinds.size;
    }
    case 'factory':
      return cfg.factory.flat;
    case 'park': {
      let k = 0;
      for (const n of ns) if (grid[n] && grid[n] !== 'park') k++;
      return Math.min(cfg.park.max, cfg.park.perNeighbour * k);
    }
    case 'well':
      return 0;
  }
}

/** Score of a cell under a linear variant rule. */
export function linearScore(grid: Grid, i: number, r: LinearRule): number {
  let s = r.base ?? 0;
  const ns = NEIGHBOURS[i];
  if (r.adj) for (const n of ns) { const g = grid[n]; if (g) s += r.adj[g] ?? 0; }
  if (r.distinctAdj) s += r.distinctAdj * new Set(ns.map((n) => grid[n]).filter(Boolean)).size;
  const row = Math.floor(i / SIZE), col = i % SIZE;
  if (r.row || r.rowDistinct) {
    const kinds = new Set<BuildingType>();
    for (let c = 0; c < SIZE; c++) {
      const j = row * SIZE + c, g = grid[j];
      if (!g || j === i) continue;
      kinds.add(g);
      s += r.row?.[g] ?? 0;
    }
    s += (r.rowDistinct ?? 0) * kinds.size;
  }
  if (r.col) for (let rr = 0; rr < SIZE; rr++) { const j = rr * SIZE + col, g = grid[j]; if (g && j !== i) s += r.col[g] ?? 0; }
  return r.max != null ? Math.min(r.max, s) : s;
}

/**
 * Wells resolve in reading order. Each Well picks its highest-scoring
 * non-Well neighbour that has not already been doubled (ties → first in
 * reading order) and adds (multiplier − 1) × that score. Only positive
 * scores are doubled; a Well with no positive candidate scores 0.
 */
export function scoreGrid(grid: Grid, cfg: ScoringConfig = CONFIG): ScoreResult {
  const cells = new Array<number>(CELLS).fill(0);
  const wellRule = cfg.variants?.well;
  for (let i = 0; i < CELLS; i++) {
    if (!grid[i]) continue;
    if (grid[i] !== 'well') cells[i] = baseScore(grid, i, cfg);
    else if (wellRule?.kind === 'linear') cells[i] = linearScore(grid, i, wellRule);
  }
  if (wellRule?.kind === 'linear') return finish(grid, cells, new Map());
  const mult = wellRule?.kind === 'double' ? wellRule.multiplier : cfg.well.multiplier;
  const targets = wellRule?.kind === 'double' ? wellRule.targets : undefined;

  const doubled = new Map<number, number>();
  const taken = new Set<number>();
  for (let i = 0; i < CELLS; i++) {
    if (grid[i] !== 'well') continue;
    let best = -1, bestScore = 0;
    // Neighbour list is already in reading order, so strict > keeps the first on ties.
    for (const n of NEIGHBOURS[i]) {
      if (!grid[n] || grid[n] === 'well' || taken.has(n)) continue;
      if (targets && !targets.includes(grid[n]!)) continue;
      if (cells[n] > bestScore) { best = n; bestScore = cells[n]; }
    }
    if (best >= 0) {
      taken.add(best);
      doubled.set(i, best);
      cells[i] = (mult - 1) * bestScore;
    }
  }
  return finish(grid, cells, doubled);
}

function finish(grid: Grid, cells: number[], doubled: Map<number, number>): ScoreResult {

  const byType = Object.fromEntries(BUILDING_TYPES.map((t) => [t, 0])) as Record<BuildingType, number>;
  let total = 0;
  for (let i = 0; i < CELLS; i++) {
    const t = grid[i];
    if (!t) continue;
    byType[t] += cells[i];
    total += cells[i];
  }
  return { total, cells, byType, doubled };
}

export function totalScore(grid: Grid, cfg: ScoringConfig = CONFIG): number {
  return scoreGrid(grid, cfg).total;
}

/** Points the placement would add to the running total. */
export function placementDelta(grid: Grid, cell: number, type: BuildingType, cfg: ScoringConfig = CONFIG): number {
  if (grid[cell]) throw new Error('Cell occupied');
  const next = grid.slice();
  next[cell] = type;
  return totalScore(next, cfg) - totalScore(grid, cfg);
}
