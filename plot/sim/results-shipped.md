### Config: shipped

| Bot | Games | Mean | Median | SD | P10 | P90 | P99 | Min | Max |
|---|---|---|---|---|---|---|---|---|---|
| random | 10000 | 66.9 | 67 | 8.5 | 56 | 78 | 88 | 36 | 106 |
| greedy | 10000 | 101.8 | 101 | 10.5 | 89 | 115 | 132 | 72 | 140 |
| allFarm | 2000 | 100.7 | 99 | 10.9 | 88 | 115 | 132 | 68 | 137 |
| allFactory | 2000 | 101.0 | 100 | 10.5 | 89 | 114 | 131 | 73 | 139 |

Greedy − random: **34.9 pts** (1.52×; 4.1 random-SDs).

**Greedy pick share** (of all 250k decisions) and **pick rate** (chosen when in hand):

| | house | farm | park | factory | market | well |
|---|---|---|---|---|---|---|
| share | 22.2% | 18.5% | 18.6% | 14.8% | 14.8% | 11.1% |
| rate when in hand | 38.9% | 27.6% | 52.2% | 59.9% | 67.6% | 64.9% |
| **share of contested picks** | 21.0% | 12.2% | 20.8% | 16.6% | 16.8% | 12.6% |

**Greedy grids — avg count per building, all vs top decile; share of points:**

| | house | farm | park | factory | market | well |
|---|---|---|---|---|---|---|
| count (all) | 5.55 | 4.63 | 4.64 | 3.70 | 3.70 | 2.77 |
| count (top 10%) | 5.46 | 4.79 | 4.69 | 3.58 | 3.72 | 2.77 |
| points share (all) | 19.5% | 16.0% | 13.2% | 10.9% | 23.3% | 17.1% |
| points share (top 10%) | 17.2% | 26.9% | 11.1% | 8.7% | 19.9% | 16.2% |

**Mechanics (greedy):**

- Well: avg bonus 6.28 pts/well; 0.0% of Wells double nothing.
- Farm clustering: max Farms in one row 3.17 on average; Farms score 16.3 pts/game.
- Factory concentration: 0.21 House neighbours per Factory; 35.9% of Factories touch another Factory.

**Greedy score histogram:** 70s: 51, 80s: 959, 90s: 3485, 100s: 3447, 110s: 1444, 120s: 451, 130s: 162, 140s: 1

Strategy check: all-Farm 100.7, all-Factory 101.0 vs greedy 101.8.

_10000 games per main bot, 15s._
