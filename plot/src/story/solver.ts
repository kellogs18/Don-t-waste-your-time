import type { BuildingType, Grid } from '../engine/buildings';
import { buildDeck } from '../engine/deck';
import { PLACEMENTS } from '../engine/game';
import { mulberry32, hashString } from '../engine/rng';
import { scoreGrid } from '../engine/scoring';
import { evaluate } from './objectives';
import type { Objective } from './types';

/**
 * Feasibility check. Every game places exactly the first 25 cards of its
 * deck, and any arrangement of them is reachable (each card can go on any
 * empty plot). So "can these objectives all be met on this deck?" is a
 * search over arrangements. Simulated annealing with swap moves.
 * Used by tests and the docs script; never at runtime.
 */
export function solve(cards: BuildingType[], objectives: Objective[], opts: { iterations?: number; restarts?: number; seed?: string } = {}): Grid | null {
  const iterations = opts.iterations ?? 20000;
  const restarts = opts.restarts ?? 8;
  const rand = mulberry32(hashString(opts.seed ?? 'solver'));
  const fitness = (g: Grid) => {
    const res = scoreGrid(g);
    let f = 0;
    for (const o of objectives) {
      const p = evaluate(o.spec, g, true, res);
      f += p.done ? 1 : 0.9 * (p.value / p.target);
    }
    return f;
  };
  const goal = objectives.length;
  for (let r = 0; r < restarts; r++) {
    const g: Grid = cards.slice();
    for (let i = g.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [g[i], g[j]] = [g[j], g[i]]; }
    let f = fitness(g);
    for (let it = 0; it < iterations; it++) {
      if (f >= goal) return g;
      const a = Math.floor(rand() * g.length), b = Math.floor(rand() * g.length);
      if (g[a] === g[b]) continue;
      [g[a], g[b]] = [g[b], g[a]];
      const nf = fitness(g);
      const t = 0.3 * (1 - it / iterations) + 0.005;
      if (nf >= f || rand() < Math.exp((nf - f) / t)) f = nf;
      else [g[a], g[b]] = [g[b], g[a]];
    }
    if (f >= goal) return g;
  }
  return null;
}

export const playedCards = (seed: string) => buildDeck(seed).slice(0, PLACEMENTS);
