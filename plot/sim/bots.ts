// Mean / SD of each bot tier, for calibrating ranked rivals (BALANCE.md § Ranked rivals).
import { botPlay } from '../src/engine/bots';
import { totalScore } from '../src/engine/scoring';
const N = Number(process.argv[2] ?? 300);
const tiers = [[0.9, false], [0.6, false], [0.4, false], [0.2, false], [0.08, false], [0.12, true], [0, true]] as const;
for (const [epsilon, plan] of tiers) {
  const xs: number[] = [];
  const t = Date.now();
  for (let g = 0; g < N; g++) xs.push(totalScore(botPlay('cal:' + g, { epsilon, plan }, 'k' + g).grid));
  const m = xs.reduce((a, b) => a + b, 0) / N;
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / N);
  console.log(`eps ${epsilon} plan ${plan}: mean ${m.toFixed(1)} sd ${sd.toFixed(1)}  ${((Date.now() - t) / N).toFixed(0)} ms/game`);
}
