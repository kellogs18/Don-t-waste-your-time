// Greedy-bot mean score with each single variant swapped in, vs base rules.
import { bestPlacement } from '../src/engine/analysis';
import { isOver, newGame, place } from '../src/engine/game';
import { totalScore } from '../src/engine/scoring';
import { CONFIG } from '../src/engine/config';
import { configFor, VARIANTS } from '../src/engine/variants';

const N = Number(process.argv[2] ?? 1000);
function run(cfg: typeof CONFIG) {
  let sum = 0;
  for (let g = 0; g < N; g++) {
    let s = newGame('var:' + g);
    while (!isOver(s)) { const b = bestPlacement(s.grid, s.hand, cfg)!; s = place(s, s.hand.indexOf(b.type), b.cell); }
    sum += totalScore(s.grid, cfg);
  }
  return sum / N;
}
const base = run(CONFIG);
console.log('base', base.toFixed(1));
for (const v of VARIANTS) {
  const m = run(configFor({ [v.base]: v.id }));
  console.log(v.id.padEnd(18), m.toFixed(1), ((m / base - 1) * 100).toFixed(1) + '%');
}
