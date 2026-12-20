### Config: v1

| Bot | Games | Mean | Median | SD | P10 | P90 | P99 | Min | Max |
|---|---|---|---|---|---|---|---|---|---|
| random | 10000 | 63.8 | 64 | 7.7 | 54 | 74 | 82 | 36 | 94 |
| greedy | 10000 | 92.3 | 92 | 7.3 | 83 | 102 | 109 | 68 | 122 |
| allFarm | 2000 | 91.1 | 91 | 8.0 | 81 | 101 | 110 | 66 | 119 |
| allFactory | 2000 | 91.9 | 92 | 7.3 | 82 | 101 | 111 | 68 | 118 |

Greedy − random: **28.5 pts** (1.45×; 3.7 random-SDs).

**Greedy pick share** (of all 250k decisions) and **pick rate** (chosen when in hand):

| | house | farm | park | factory | market | well |
|---|---|---|---|---|---|---|
| share | 22.2% | 18.5% | 18.6% | 14.8% | 14.8% | 11.1% |
| rate when in hand | 43.4% | 24.1% | 58.2% | 72.5% | 73.2% | 66.6% |
| **share of contested picks** | 22.4% | 9.4% | 21.3% | 17.0% | 17.1% | 12.8% |

**Greedy grids — avg count per building, all vs top decile; share of points:**

| | house | farm | park | factory | market | well |
|---|---|---|---|---|---|---|
| count (all) | 5.55 | 4.63 | 4.64 | 3.70 | 3.70 | 2.77 |
| count (top 10%) | 5.44 | 4.56 | 4.79 | 3.56 | 3.82 | 2.83 |
| points share (all) | 22.0% | 7.7% | 14.5% | 12.0% | 25.6% | 18.1% |
| points share (top 10%) | 23.0% | 10.7% | 13.3% | 10.1% | 24.4% | 18.4% |

**Mechanics (greedy):**

- Well: avg bonus 6.01 pts/well; 0.0% of Wells double nothing.
- Farm clustering: max Farms in one row 2.95 on average; Farms score 7.1 pts/game.
- Factory concentration: 0.17 House neighbours per Factory; 34.6% of Factories touch another Factory.

**Greedy score histogram:** 60s: 3, 70s: 375, 80s: 3133, 90s: 4914, 100s: 1480, 110s: 94, 120s: 1

Strategy check: all-Farm 91.1, all-Factory 91.9 vs greedy 92.3.

_10000 games per main bot, 15s._
