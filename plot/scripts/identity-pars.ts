// Prints greedy-benchmark means for each identity dimension (paste into src/story/identity.ts PARS).
import { bestPlacement } from '../src/engine/analysis';
import { isOver, newGame, place } from '../src/engine/game';
import { scoreGrid } from '../src/engine/scoring';
import { DIMENSIONS, dimensions, townIdentity } from '../src/story/identity';

const N = Number(process.argv[2] ?? 2000);
const sum = Object.fromEntries(DIMENSIONS.map((d) => [d, 0])) as Record<string, number>;
const ids: Record<string, number> = {};
const grids = [];
for (let g = 0; g < N; g++) {
  let s = newGame('pars:' + g);
  while (!isOver(s)) {
    const b = bestPlacement(s.grid, s.hand)!;
    s = place(s, s.hand.indexOf(b.type), b.cell);
  }
  const d = dimensions(s.grid, scoreGrid(s.grid));
  for (const k of DIMENSIONS) sum[k] += d[k];
  grids.push(s.grid);
}
const pars = Object.fromEntries(DIMENSIONS.map((k) => [k, Math.round((sum[k] / N) * 10) / 10]));
console.log(JSON.stringify(pars, null, 2));
if (process.argv[3] === 'dist') {
  for (const gr of grids) { const i = townIdentity(gr).identity; ids[i] = (ids[i] ?? 0) + 1; }
  console.log(ids);
}
