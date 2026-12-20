# Plot — balance report

Reproduce everything here with `npm run sim` (shipped values) and `npm run sim -- --config v1` (original values).
Full tables: [`sim/results-shipped.md`](sim/results-shipped.md), [`sim/results-v1.md`](sim/results-v1.md).

## Method

- `sim/simulate.ts` plays the **real engine** headlessly: real 27-card deck (House 6, Farm 5, Park 5, Factory 4, Market 4, Well 3), real hand/draw rules, real scoring. No bot can ever hold more than 5 Farms or 4 Factories.
- Seeds `sim-0 … sim-9999` are shared by all bots, so every bot faces the same 10,000 decks.
- Bots:
  - **random**: random card from hand, random empty tile.
  - **greedy**: the placement (any card × any tile) that most raises the *whole-board* score right now; random tie-break. **A benchmark, not an optimal solver.** It never plans ahead (it won't save a row for Farms), and a thoughtful human can beat it.
  - **Farm-first / Factory-first**: always plays that building when it's in hand (at its best greedy tile), otherwise greedy.
- 10,000 games each for random and greedy, 2,000 each for the two strategy bots (~15 s total).

## A structural finding that changes how the brief's criteria read

**Every game places exactly the first 25 cards of the deck, whatever the player does.** The city's *composition* is fixed by the deck; a player only chooses **order and position**. Consequences:

1. "How often each building is the greedy pick" measured over all decisions just reproduces the deck weights (House 22.2% = 6/27, and so on). It can never exceed 22%, so it says nothing about balance. The meaningful version is **the share of *contested* decisions** (hand holds ≥ 2 different types) won by each type. That's what the ~35% target is checked against below.
2. An "all-Farm" or "all-Factory" city is impossible: there are only 5 Farms and 4 Factories, and you must also place every other card you draw. The closest real strategy is **Farm-first / Factory-first** ordering, which is what the strategy bots test.

## v1 (values exactly as specced)

| Bot | Mean | Median | SD | P10 | P90 | P99 |
|---|---|---|---|---|---|---|
| random | 63.8 | 64 | 7.7 | 54 | 74 | 82 |
| greedy | 92.3 | 92 | 7.3 | 83 | 102 | 109 |
| Farm-first | 91.1 | 91 | 8.0 | 81 | 101 | 110 |
| Factory-first | 91.9 | 92 | 7.3 | 82 | 101 | 111 |

| Greedy grids | House | Farm | Park | Factory | Market | Well |
|---|---|---|---|---|---|---|
| contested-pick share | 22.4% | **9.4%** | 21.3% | 17.0% | 17.1% | 12.8% |
| chosen when in hand | 43.4% | **24.1%** | 58.2% | 72.5% | 73.2% | 66.6% |
| share of points | 22.0% | **7.7%** | 14.5% | 12.0% | 25.6% | 18.1% |
| ≈ points per card | 3.7 | **1.5** | 2.9 | 3.0 | 6.4 | 6.0 |

**Measured problem:** Farm is a dead card. It earns ~1.5 points per card (every other building earns 3–6.4), greedy takes it only 24% of the time it's held, and it ends up dumped late wherever it does least harm. Farm placement is rarely a real decision. Nothing else was out of line: no building dominated contested picks (max 22.4%), and skill already mattered (greedy +28.5 over random).

## Adjustment (the only one)

| Value | v1 | Shipped |
|---|---|---|
| Farm: points per other Farm in the same row | 1 | **2** |

One number. Nothing else changed: House, Market, Factory, Park, Well rules and the deck weights are exactly as specced. (`CONFIG` in `src/engine/config.ts`; a test asserts it differs from v1 only in this field.)

## Shipped results

| Bot | Mean | Median | SD | P10 | P90 | P99 | Max |
|---|---|---|---|---|---|---|---|
| random | 66.9 | 67 | 8.5 | 56 | 78 | 88 | 106 |
| greedy | 101.8 | 101 | 10.5 | 89 | 115 | 132 | 140 |
| Farm-first | 100.7 | 99 | 10.9 | 88 | 115 | 132 | 137 |
| Factory-first | 101.0 | 100 | 10.5 | 89 | 114 | 131 | 139 |

Greedy score histogram (10,000 games): 70s 51 · 80s 959 · 90s 3,485 · 100s 3,447 · 110s 1,444 · 120s 451 · 130s 162 · 140s 1.

| Greedy grids | House | Farm | Park | Factory | Market | Well |
|---|---|---|---|---|---|---|
| contested-pick share | 21.0% | 12.2% | 20.8% | 16.6% | 16.8% | 12.6% |
| chosen when in hand | 38.9% | 27.6% | 52.2% | 59.9% | 67.6% | 64.9% |
| avg count, all games | 5.55 | 4.63 | 4.64 | 3.70 | 3.70 | 2.77 |
| avg count, top 10% | 5.46 | 4.79 | 4.69 | 3.58 | 3.72 | 2.77 |
| share of points, all | 19.5% | 16.0% | 13.2% | 10.9% | 23.3% | 17.1% |
| share of points, top 10% | 17.2% | 26.9% | 11.1% | 8.7% | 19.9% | 16.2% |

Mechanics (greedy):
- **Well effectiveness:** +6.3 points per Well on average; 0% of Wells end up with nothing to double. Wells are reliably good but bounded by their best neighbour.
- **Farm clustering:** the fullest Farm row holds 3.2 Farms on average; Farms score 16.3 points a game (was 7.1).
- **Factory concentration:** 0.21 Houses touch each Factory (greedy keeps them apart, so the −2 penalty does its job); 36% of Factories touch another Factory.

## Criteria check

| Criterion | Result | |
|---|---|---|
| Greedy beats random by a clear margin | +34.9 pts (1.52×; 4.1 random-SDs). v1 was +28.5 | ✅ |
| No building is the best greedy pick > ~35% of the time | Max 21.0% of contested decisions (House). Over *all* decisions the max is 22.2%, set by deck weights | ✅ |
| All-Farm / all-Factory not optimal | Impossible as stated (fixed composition). Farm-first −1.1 and Factory-first −0.8 vs greedy, on the same 2,000 decks | ✅ (small margins, explained above) |

## Honest caveats

- **Variance went up** (greedy SD 7.3 → 10.5). Most of the extra spread is Farm rows: in the top 10% of games Farms earn 26.9% of points. This is a strategic tension (reserve a row for Farms, or not?), not a dominant building. For the daily it adds no unfairness, because everyone has the same deck. In free play, deck luck matters a little more than in v1.
- **Greedy is a floor for skilled play, not a ceiling.** It can't plan Farm rows or hold space for Wells. These numbers say the rules reward *immediate* good placement; they don't measure how much deeper planning pays. A lookahead bot would be the next experiment.
- Per-card value is uneven (Market and Well > House > Farm ≈ Factory > Park). Since every player receives the same cards in the same order, that affects which placements are interesting, not fairness.
- Achievement score thresholds (90 / 110 / 125) sit near greedy's 15th / 80th / 97th percentiles. Human play may land below greedy at first, so the top two are meant to take time.
