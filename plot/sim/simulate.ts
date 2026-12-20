/**
 * Headless balance simulation. Uses the real engine (deck, rules, scoring),
 * so every game draws from the actual 27-card deck: never more than 5 Farms
 * or 4 Factories.
 *
 *   npm run sim                      # shipped CONFIG, 10,000 games per bot
 *   npm run sim -- --config v1       # original spec values
 *   npm run sim -- --games 2000      # quicker run
 */
import { writeFileSync } from 'node:fs';
import { BUILDING_TYPES, CELLS, type BuildingType, type Grid } from '../src/engine/buildings';
import { CONFIG, V1_CONFIG, type ScoringConfig } from '../src/engine/config';
import { newGame, place, type GameState } from '../src/engine/game';
import { mulberry32, hashString } from '../src/engine/rng';
import { scoreGrid, neighbours } from '../src/engine/scoring';

type Bot = (s: GameState, rand: () => number, cfg: ScoringConfig) => { hand: number; cell: number };

const empties = (g: Grid) => g.flatMap((c, i) => (c ? [] : [i]));

/** Greedy over the given hand indices; uniform random tie-break. */
function greedyOver(s: GameState, idxs: number[], rand: () => number, cfg: ScoringConfig) {
  const base = scoreGrid(s.grid, cfg).total;
  const g = s.grid.slice();
  let best = -Infinity;
  let ties: { hand: number; cell: number }[] = [];
  const seen = new Set<BuildingType>();
  for (const hi of idxs) {
    const t = s.hand[hi];
    if (seen.has(t)) continue; // identical cards give identical results
    seen.add(t);
    for (const c of empties(g)) {
      g[c] = t;
      const d = scoreGrid(g, cfg).total - base;
      g[c] = null;
      if (d > best) { best = d; ties = [{ hand: hi, cell: c }]; }
      else if (d === best) ties.push({ hand: hi, cell: c });
    }
  }
  return ties[Math.floor(rand() * ties.length)];
}

const BOTS: Record<string, Bot> = {
  random: (s, rand) => {
    const e = empties(s.grid);
    return { hand: Math.floor(rand() * s.hand.length), cell: e[Math.floor(rand() * e.length)] };
  },
  greedy: (s, rand, cfg) => greedyOver(s, s.hand.map((_, i) => i), rand, cfg),
  /** Always plays a Farm when holding one (best Farm spot), otherwise greedy. */
  allFarm: (s, rand, cfg) => {
    const f = s.hand.flatMap((t, i) => (t === 'farm' ? [i] : []));
    return greedyOver(s, f.length ? f : s.hand.map((_, i) => i), rand, cfg);
  },
  allFactory: (s, rand, cfg) => {
    const f = s.hand.flatMap((t, i) => (t === 'factory' ? [i] : []));
    return greedyOver(s, f.length ? f : s.hand.map((_, i) => i), rand, cfg);
  },
};

interface Run {
  scores: number[];
  picks: Record<BuildingType, number>;
  inHand: Record<BuildingType, number>; // decisions where the type was available
  contested: Record<BuildingType, number>; // chosen type, when the hand held ≥2 distinct types
  contestedN: number;
  grids: Grid[];
}

const zero = () => Object.fromEntries(BUILDING_TYPES.map((t) => [t, 0])) as Record<BuildingType, number>;

function run(botName: string, games: number, cfg: ScoringConfig): Run {
  const bot = BOTS[botName];
  const r: Run = { scores: [], picks: zero(), inHand: zero(), contested: zero(), contestedN: 0, grids: [] };
  for (let i = 0; i < games; i++) {
    const seed = `sim-${i}`; // same 10,000 decks for every bot
    const rand = mulberry32(hashString(`${botName}:${i}`));
    let s = newGame(seed, { cfg });
    while (s.moves.length < CELLS) {
      const m = bot(s, rand, cfg);
      r.picks[s.hand[m.hand]]++;
      const distinct = new Set(s.hand);
      for (const t of distinct) r.inHand[t]++;
      if (distinct.size >= 2) { r.contested[s.hand[m.hand]]++; r.contestedN++; }
      s = place(s, m.hand, m.cell);
    }
    r.scores.push(scoreGrid(s.grid, cfg).total);
    r.grids.push(s.grid);
  }
  return r;
}

const pct = (x: number, d = 1) => `${(x * 100).toFixed(d)}%`;
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
function quantile(a: number[], q: number) { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; }
function sd(a: number[]) { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); }

function analyse(name: string, r: Run, cfg: ScoringConfig) {
  const n = r.scores.length;
  const totalPicks = Object.values(r.picks).reduce((a, b) => a + b, 0);
  const pickShare = Object.fromEntries(BUILDING_TYPES.map((t) => [t, r.picks[t] / totalPicks]));
  const pickRate = Object.fromEntries(BUILDING_TYPES.map((t) => [t, r.picks[t] / r.inHand[t]]));
  const contested = Object.fromEntries(BUILDING_TYPES.map((t) => [t, r.contested[t] / r.contestedN]));

  // Top decile composition + points share
  const order = r.scores.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]);
  const top = order.slice(0, Math.ceil(n / 10)).map(([, i]) => r.grids[i]);
  const avgCount = (gs: Grid[], t: BuildingType) => mean(gs.map((g) => g.filter((c) => c === t).length));
  const share = zero(), shareTop = zero();
  let tot = 0, totTop = 0;
  const topSet = new Set(order.slice(0, Math.ceil(n / 10)).map(([, i]) => i));
  // Well effectiveness, farm clustering, factory concentration
  let wells = 0, wellBonus = 0, wellIdle = 0, farmRowMax = 0, farmPts = 0, factHouseAdj = 0, factories = 0, factoryClusters = 0;
  r.grids.forEach((g, gi) => {
    const res = scoreGrid(g, cfg);
    for (const t of BUILDING_TYPES) { share[t] += res.byType[t]; if (topSet.has(gi)) shareTop[t] += res.byType[t]; }
    tot += res.total; if (topSet.has(gi)) totTop += res.total;
    g.forEach((t, i) => {
      if (t === 'well') { wells++; wellBonus += res.cells[i]; if (!res.doubled.has(i)) wellIdle++; }
      if (t === 'factory') {
        factories++;
        factHouseAdj += neighbours(i).filter((nb) => g[nb] === 'house').length;
        if (neighbours(i).some((nb) => g[nb] === 'factory')) factoryClusters++;
      }
    });
    let rowMax = 0;
    for (let row = 0; row < 5; row++) rowMax = Math.max(rowMax, g.slice(row * 5, row * 5 + 5).filter((t) => t === 'farm').length);
    farmRowMax += rowMax;
    farmPts += res.byType.farm;
  });

  return {
    name, n,
    mean: mean(r.scores), median: quantile(r.scores, 0.5), sd: sd(r.scores),
    p10: quantile(r.scores, 0.1), p25: quantile(r.scores, 0.25), p75: quantile(r.scores, 0.75), p90: quantile(r.scores, 0.9), p99: quantile(r.scores, 0.99),
    min: Math.min(...r.scores), max: Math.max(...r.scores),
    pickShare, pickRate, contested,
    topCount: Object.fromEntries(BUILDING_TYPES.map((t) => [t, avgCount(top, t)])),
    allCount: Object.fromEntries(BUILDING_TYPES.map((t) => [t, avgCount(r.grids, t)])),
    ptsShare: Object.fromEntries(BUILDING_TYPES.map((t) => [t, share[t] / tot])),
    ptsShareTop: Object.fromEntries(BUILDING_TYPES.map((t) => [t, shareTop[t] / totTop])),
    well: { avgBonus: wellBonus / wells, idle: wellIdle / wells },
    farm: { avgMaxInRow: farmRowMax / n, avgPts: farmPts / n },
    factory: { houseNeighbours: factHouseAdj / factories, clustered: factoryClusters / factories },
    histogram: (() => {
      const lo = Math.floor(Math.min(...r.scores) / 10) * 10, hi = Math.floor(Math.max(...r.scores) / 10) * 10;
      const out: [number, number][] = [];
      for (let f = lo; f <= hi; f += 10) out.push([f, r.scores.filter((s) => s >= f && s < f + 10).length]);
      return out;
    })(),
  };
}

// ── CLI ──
const args = process.argv.slice(2);
const games = Number(args[args.indexOf('--games') + 1]) || 10_000;
const cfgName = args.includes('--config') ? args[args.indexOf('--config') + 1] : 'shipped';
const cfg: ScoringConfig = structuredClone(cfgName === 'v1' ? V1_CONFIG : CONFIG);
// --set farm.perFarm=2 (repeatable) for experiments
args.forEach((a, i) => {
  if (a !== '--set') return;
  const [path, v] = args[i + 1].split('=');
  const [k1, k2] = path.split('.') as [keyof ScoringConfig, string];
  (cfg[k1] as Record<string, number>)[k2] = Number(v);
});
const label = cfgName + args.flatMap((a, i) => (a === '--set' ? [` ${args[i + 1]}`] : [])).join('');

const t0 = Date.now();
const out: ReturnType<typeof analyse>[] = [];
for (const [bot, n] of [['random', games], ['greedy', games], ['allFarm', Math.ceil(games / 5)], ['allFactory', Math.ceil(games / 5)]] as const) {
  out.push(analyse(bot, run(bot, n, cfg), cfg));
  process.stderr.write(`${bot}: ${n} games (${((Date.now() - t0) / 1000).toFixed(1)}s)\n`);
}

const T = BUILDING_TYPES;
const lines: string[] = [];
lines.push(`### Config: ${label}`, '');
lines.push('| Bot | Games | Mean | Median | SD | P10 | P90 | P99 | Min | Max |', '|---|---|---|---|---|---|---|---|---|---|');
for (const o of out) lines.push(`| ${o.name} | ${o.n} | ${o.mean.toFixed(1)} | ${o.median} | ${o.sd.toFixed(1)} | ${o.p10} | ${o.p90} | ${o.p99} | ${o.min} | ${o.max} |`);
const [rnd, gr] = out;
lines.push('', `Greedy − random: **${(gr.mean - rnd.mean).toFixed(1)} pts** (${(gr.mean / rnd.mean).toFixed(2)}×; ${((gr.mean - rnd.mean) / rnd.sd).toFixed(1)} random-SDs).`, '');
lines.push('**Greedy pick share** (of all 250k decisions) and **pick rate** (chosen when in hand):', '');
lines.push(`| | ${T.join(' | ')} |`, `|---|${T.map(() => '---').join('|')}|`);
lines.push(`| share | ${T.map((t) => pct(gr.pickShare[t])).join(' | ')} |`);
lines.push(`| rate when in hand | ${T.map((t) => pct(gr.pickRate[t])).join(' | ')} |`);
lines.push(`| **share of contested picks** | ${T.map((t) => pct(gr.contested[t])).join(' | ')} |`);
lines.push('', '**Greedy grids — avg count per building, all vs top decile; share of points:**', '');
lines.push(`| | ${T.join(' | ')} |`, `|---|${T.map(() => '---').join('|')}|`);
lines.push(`| count (all) | ${T.map((t) => gr.allCount[t].toFixed(2)).join(' | ')} |`);
lines.push(`| count (top 10%) | ${T.map((t) => gr.topCount[t].toFixed(2)).join(' | ')} |`);
lines.push(`| points share (all) | ${T.map((t) => pct(gr.ptsShare[t])).join(' | ')} |`);
lines.push(`| points share (top 10%) | ${T.map((t) => pct(gr.ptsShareTop[t])).join(' | ')} |`);
lines.push('', '**Mechanics (greedy):**', '');
lines.push(`- Well: avg bonus ${gr.well.avgBonus.toFixed(2)} pts/well; ${pct(gr.well.idle)} of Wells double nothing.`);
lines.push(`- Farm clustering: max Farms in one row ${gr.farm.avgMaxInRow.toFixed(2)} on average; Farms score ${gr.farm.avgPts.toFixed(1)} pts/game.`);
lines.push(`- Factory concentration: ${gr.factory.houseNeighbours.toFixed(2)} House neighbours per Factory; ${pct(gr.factory.clustered)} of Factories touch another Factory.`);
lines.push('', '**Greedy score histogram:** ' + gr.histogram.map(([f, c]) => `${f}s: ${c}`).join(', '));
lines.push('', `Strategy check: all-Farm ${out[2].mean.toFixed(1)}, all-Factory ${out[3].mean.toFixed(1)} vs greedy ${gr.mean.toFixed(1)}.`);
lines.push('', `_${games} games per main bot, ${((Date.now() - t0) / 1000).toFixed(0)}s._`);

const md = lines.join('\n');
console.log(md);
if (label === cfgName) writeFileSync(`sim/results-${cfgName}.md`, md + '\n');
