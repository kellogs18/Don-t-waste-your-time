import { BUILDING_TYPES, CELLS, SIZE, type BuildingType, type Grid } from '../engine/buildings';
import { neighbours, scoreGrid, type ScoreResult } from '../engine/scoring';
import type { Objective, Spec } from './types';

export interface Progress {
  done: boolean;
  /** Current value toward target (for progress bars / "2 of 3"). */
  value: number;
  target: number;
  /** True for constraints that can only be judged on the finished town. */
  finalOnly: boolean;
}

const CORNERS = [0, SIZE - 1, CELLS - SIZE, CELLS - 1];
const isEdge = (i: number) => i < SIZE || i >= CELLS - SIZE || i % SIZE === 0 || i % SIZE === SIZE - 1;

function largestGroup(grid: Grid, type: BuildingType): number {
  const seen = new Set<number>();
  let best = 0;
  for (let i = 0; i < CELLS; i++) {
    if (grid[i] !== type || seen.has(i)) continue;
    let size = 0;
    const stack = [i];
    seen.add(i);
    while (stack.length) {
      const c = stack.pop()!;
      size++;
      for (const n of neighbours(c)) if (grid[n] === type && !seen.has(n)) { seen.add(n); stack.push(n); }
    }
    best = Math.max(best, size);
  }
  return best;
}

const p = (value: number, target: number, finalOnly = false): Progress => ({ done: value >= target, value: Math.min(value, target), target, finalOnly });

/**
 * Evaluate a spec on a (possibly partial) grid. Pure; never mutates.
 * `isFinal` lets end-only constraints ("no House next to a Factory") complete.
 */
export function evaluate(spec: Spec, grid: Grid, isFinal = false, res: ScoreResult = scoreGrid(grid)): Progress {
  switch (spec.kind) {
    case 'touching': {
      let n = 0;
      grid.forEach((t, i) => { if (t === spec.type && neighbours(i).some((j) => spec.near.includes(grid[j]!))) n++; });
      return p(n, spec.min);
    }
    case 'hub': {
      let best = 0;
      grid.forEach((t, i) => { if (t === spec.type) best = Math.max(best, neighbours(i).filter((j) => spec.near.includes(grid[j]!)).length); });
      return p(best, spec.min);
    }
    case 'touchesAll': {
      let best = 0;
      grid.forEach((t, i) => {
        if (t !== spec.type) return;
        const around = new Set(neighbours(i).map((j) => grid[j]));
        best = Math.max(best, spec.near.filter((x) => around.has(x)).length);
      });
      return p(best, spec.near.length);
    }
    case 'variety': {
      let best = 0;
      grid.forEach((t, i) => { if (t === spec.type) best = Math.max(best, new Set(neighbours(i).map((j) => grid[j]).filter(Boolean)).size); });
      return p(best, spec.min);
    }
    case 'row': {
      let best = 0;
      for (let r = 0; r < SIZE; r++) best = Math.max(best, grid.slice(r * SIZE, r * SIZE + SIZE).filter((t) => t === spec.type).length);
      return p(best, spec.min);
    }
    case 'rowVariety': {
      let best = 0;
      for (let r = 0; r < SIZE; r++) best = Math.max(best, new Set(grid.slice(r * SIZE, r * SIZE + SIZE).filter(Boolean)).size);
      return p(best, spec.min);
    }
    case 'group':
      return p(largestGroup(grid, spec.type), spec.min);
    case 'scoring': {
      let n = 0;
      grid.forEach((t, i) => { if (t === spec.type && res.cells[i] >= spec.atLeast) n++; });
      return p(n, spec.min);
    }
    case 'points': {
      const v = spec.types ? spec.types.reduce((a, t) => a + res.byType[t], 0) : res.total;
      return p(Math.max(0, v), spec.min);
    }
    case 'apart': {
      const broken = grid.some((t, i) => t === spec.a && neighbours(i).some((j) => grid[j] === spec.b));
      if (broken) return { done: false, value: 0, target: 1, finalOnly: true };
      return { done: isFinal, value: isFinal ? 1 : 0, target: 1, finalOnly: true };
    }
    case 'wellDoubles': {
      const ok = [...res.doubled.values()].some((i) => spec.targets.includes(grid[i]!));
      return p(ok ? 1 : 0, 1);
    }
    case 'wellBonus': {
      let best = 0;
      grid.forEach((t, i) => { if (t === 'well') best = Math.max(best, res.cells[i]); });
      return p(best, spec.min);
    }
    case 'corner':
      return p(CORNERS.some((i) => grid[i] === spec.type) ? 1 : 0, 1);
    case 'edge':
      return p(grid.some((t, i) => t === spec.type && isEdge(i)) ? 1 : 0, 1);
    case 'allTypesScore': {
      const present = BUILDING_TYPES.filter((t) => grid.includes(t));
      const scoring = present.filter((t) => res.byType[t] > 0).length;
      return { done: present.length === BUILDING_TYPES.length && scoring === present.length, value: scoring, target: BUILDING_TYPES.length, finalOnly: false };
    }
    case 'allOf': {
      const parts = spec.parts.map((o) => evaluate(o.spec, grid, isFinal, res));
      const n = parts.filter((x) => x.done).length;
      return { done: n === parts.length, value: n, target: parts.length, finalOnly: parts.some((x) => x.finalOnly) };
    }
    case 'anyOf': {
      const parts = spec.parts.map((o) => evaluate(o.spec, grid, isFinal, res));
      const best = parts.reduce((a, b) => (b.done || b.value / b.target > a.value / a.target ? b : a));
      return { ...best, done: parts.some((x) => x.done) };
    }
  }
}

export function evaluateObjective(o: Objective, grid: Grid, isFinal = false, res?: ScoreResult): Progress {
  return evaluate(o.spec, grid, isFinal, res);
}

/** Flattened list of sub-objectives (for showing allOf parts as a checklist). */
export function parts(o: Objective): Objective[] {
  return o.spec.kind === 'allOf' ? o.spec.parts : [o];
}
