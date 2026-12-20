import { BUILDING_TYPES, CELLS, type BuildingType, type Grid } from './buildings';
import { CONFIG, type ScoringConfig } from './config';
import type { GameState } from './game';
import { totalScore } from './scoring';

export interface CostlyMove {
  moveIndex: number;
  cell: number;
  type: BuildingType;
  actualDelta: number;
  best: { cell: number; type: BuildingType; delta: number };
  loss: number;
}

/** Best one-step placement from a hand on a grid. Ties → lowest cell, then hand order. */
export function bestPlacement(grid: Grid, hand: readonly BuildingType[], cfg: ScoringConfig = CONFIG) {
  const before = totalScore(grid, cfg);
  let best: { cell: number; type: BuildingType; delta: number } | null = null;
  const types = BUILDING_TYPES.filter((t) => hand.includes(t));
  const g = grid.slice();
  for (let c = 0; c < CELLS; c++) {
    if (g[c]) continue;
    for (const t of types) {
      g[c] = t;
      const d = totalScore(g, cfg) - before;
      if (!best || d > best.delta) best = { cell: c, type: t, delta: d };
    }
    g[c] = null;
  }
  return best;
}

/**
 * Greedy one-step regret: for each placement, how many more points the best
 * immediate alternative (any card in hand × any empty tile) would have scored.
 */
export function costliestMoves(s: GameState, count = 3, cfg: ScoringConfig = CONFIG): CostlyMove[] {
  const grid: Grid = new Array(CELLS).fill(null);
  const out: CostlyMove[] = [];
  s.moves.forEach((m, i) => {
    const before = totalScore(grid, cfg);
    grid[m.cell] = m.type;
    const actualDelta = totalScore(grid, cfg) - before;
    grid[m.cell] = null;
    const best = bestPlacement(grid, m.handBefore, cfg);
    grid[m.cell] = m.type;
    if (best && best.delta > actualDelta) {
      out.push({ moveIndex: i, cell: m.cell, type: m.type, actualDelta, best, loss: best.delta - actualDelta });
    }
  });
  out.sort((a, b) => b.loss - a.loss || a.moveIndex - b.moveIndex);
  return out.slice(0, count);
}
