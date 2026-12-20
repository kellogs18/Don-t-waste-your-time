import type { BuildingType, Grid } from './buildings';
import { CONFIG, type ScoringConfig } from './config';
import { scoreGrid } from './scoring';

export interface CellChange {
  cell: number;
  type: BuildingType;
  before: number;
  after: number;
}

export interface PlacementExplanation {
  /** projectedBoardScore − currentBoardScore. */
  delta: number;
  /** Points the new building itself scores (for a Well: the bonus it adds). */
  own: number;
  /** Existing buildings whose score changes (incl. Well bonuses moving around). */
  changes: CellChange[];
}

/** Whole-board before/after comparison of a hypothetical placement. Never mutates `grid`. */
export function explainPlacement(grid: Grid, cell: number, type: BuildingType, cfg: ScoringConfig = CONFIG): PlacementExplanation {
  if (grid[cell]) throw new Error('Cell occupied');
  const before = scoreGrid(grid, cfg);
  const next = grid.slice();
  next[cell] = type;
  const after = scoreGrid(next, cfg);
  const changes: CellChange[] = [];
  for (let i = 0; i < grid.length; i++) {
    const t = grid[i];
    if (!t || i === cell) continue;
    if (before.cells[i] !== after.cells[i]) changes.push({ cell: i, type: t, before: before.cells[i], after: after.cells[i] });
  }
  return { delta: after.total - before.total, own: after.cells[cell], changes };
}
