import { BUILDINGS, CELLS, SIZE, type Grid } from '../engine/buildings';
import { neighbours, scoreGrid, type ScoreResult } from '../engine/scoring';

/**
 * Board facts: short, true observations about a finished town. Each fact is
 * a predicate on the board; its sentence is built from what it measured, so
 * an ending can never claim something the board doesn't show.
 */
export interface Fact { id: string; text: string; weight: number }

const name = (t: keyof typeof BUILDINGS) => BUILDINGS[t].name;

export function boardFacts(grid: Grid, res: ScoreResult = scoreGrid(grid)): Fact[] {
  const out: Fact[] = [];
  const idx = (t: string) => grid.flatMap((g, i) => (g === t ? [i] : []));

  // Farm rows
  let bestRow = 0, bestRowN = 0;
  for (let r = 0; r < SIZE; r++) {
    const n = grid.slice(r * SIZE, r * SIZE + SIZE).filter((t) => t === 'farm').length;
    if (n > bestRowN) { bestRowN = n; bestRow = r; }
  }
  if (bestRowN >= 3) out.push({ id: 'farm-row', weight: bestRowN, text: `${bestRowN} Farms share row ${bestRow + 1}, worth ${res.byType.farm} points of harvest between them.` });
  const lonely = idx('farm').filter((i) => res.cells[i] === 0).length;
  if (lonely > 0 && idx('farm').length > 0) out.push({ id: 'farm-lone', weight: 1, text: lonely === 1 ? 'One Farm works a row on its own.' : `${lonely} Farms work rows on their own.` });

  // Markets
  let bestVar = 0;
  for (const i of idx('market')) bestVar = Math.max(bestVar, new Set(neighbours(i).map((j) => grid[j]).filter(Boolean)).size);
  if (bestVar >= 3) out.push({ id: 'market-variety', weight: bestVar, text: `The busiest Market trades with ${bestVar} different kinds of neighbour.` });

  // Houses and factories
  const houses = idx('house');
  const nearFactory = houses.filter((i) => neighbours(i).some((j) => grid[j] === 'factory')).length;
  if (houses.length && idx('factory').length && nearFactory === 0) out.push({ id: 'house-quiet', weight: 3, text: 'Not one House sits beside a Factory.' });
  if (nearFactory > 0) out.push({ id: 'house-noisy', weight: 1, text: nearFactory === 1 ? 'One House lives next door to a Factory.' : `${nearFactory} Houses live next door to a Factory.` });
  const parkHomes = houses.filter((i) => neighbours(i).some((j) => grid[j] === 'park')).length;
  if (parkHomes >= 3) out.push({ id: 'house-park', weight: parkHomes / 2, text: `${parkHomes} of ${houses.length} Houses look out onto a Park.` });
  const bestHouse = houses.reduce((m, i) => Math.max(m, res.cells[i]), -Infinity);
  if (bestHouse >= 5) out.push({ id: 'house-best', weight: 2, text: `The best-loved House scores ${bestHouse} on its own.` });

  // Factory quarter
  const factoryPairs = idx('factory').reduce((a, i) => a + neighbours(i).filter((j) => j > i && grid[j] === 'factory').length, 0);
  if (factoryPairs >= 2) out.push({ id: 'factory-quarter', weight: factoryPairs, text: 'The Factories stand together in one working quarter.' });

  // Parks
  const fullParks = idx('park').filter((i) => res.cells[i] >= 3).length;
  if (fullParks >= 2) out.push({ id: 'park-full', weight: fullParks, text: `${fullParks} Parks are surrounded by town on three sides or more.` });

  // Wells
  const wellTargets = [...res.doubled.values()].map((i) => grid[i]!);
  if (wellTargets.length) {
    const best = [...res.doubled.entries()].reduce((a, b) => (res.cells[b[0]] > res.cells[a[0]] ? b : a));
    out.push({ id: 'well-best', weight: 2, text: `A Well doubles a ${name(grid[best[1]]!)}, adding ${res.cells[best[0]]} points.` });
  }
  const idleWells = idx('well').filter((i) => !res.doubled.has(i)).length;
  if (idleWells) out.push({ id: 'well-idle', weight: 0.5, text: idleWells === 1 ? 'One Well found nothing to double.' : `${idleWells} Wells found nothing to double.` });

  // Overall
  const types = new Set(grid.filter(Boolean)).size;
  if (grid.every(Boolean) && types === 6) out.push({ id: 'all-types', weight: 0.5, text: 'Every kind of building has a place here.' });
  if (grid.filter(Boolean).length === CELLS) out.push({ id: 'total', weight: 0, text: `Final count: ${res.total} points across 25 plots.` });
  return out.sort((a, b) => b.weight - a.weight);
}
