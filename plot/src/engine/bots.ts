import { CELLS, type BuildingType, type Grid } from './buildings';
import { CONFIG, type ScoringConfig } from './config';
import { isOver, newGame, place, type GameState } from './game';
import { hashString, mulberry32 } from './rng';
import { totalScore } from './scoring';

/**
 * Computer opponents for offline ranked duels. They see exactly what a
 * player sees (their hand and the board), never the deck order.
 *  - epsilon: chance of a random legal move instead of the best immediate one.
 *  - plan: also weigh the best follow-up with the other cards already in hand.
 */
export interface BotSkill { epsilon: number; plan: boolean }

function candidates(grid: Grid, hand: readonly BuildingType[], cfg: ScoringConfig) {
  const base = totalScore(grid, cfg);
  const out: { hi: number; cell: number; delta: number }[] = [];
  const g = grid.slice();
  const seen = new Set<BuildingType>();
  hand.forEach((t, hi) => {
    if (seen.has(t)) return;
    seen.add(t);
    for (let c = 0; c < CELLS; c++) {
      if (g[c]) continue;
      g[c] = t;
      out.push({ hi, cell: c, delta: totalScore(g, cfg) - base });
      g[c] = null;
    }
  });
  return out;
}

function bestFollowUp(grid: Grid, hand: readonly BuildingType[], cfg: ScoringConfig): number {
  let best = -Infinity;
  for (const c of candidates(grid, hand, cfg)) if (c.delta > best) best = c.delta;
  return best === -Infinity ? 0 : best;
}

export function chooseMove(s: GameState, skill: BotSkill, rand: () => number, cfg: ScoringConfig = CONFIG): { handIndex: number; cell: number } {
  const cs = candidates(s.grid, s.hand, cfg);
  if (rand() < skill.epsilon) {
    const c = cs[Math.floor(rand() * cs.length)];
    return { handIndex: c.hi, cell: c.cell };
  }
  let pick = cs[0], bestVal = -Infinity;
  // Planner: shortlist the top immediate moves, then add half the best next move with the remaining hand.
  const pool = skill.plan ? [...cs].sort((a, b) => b.delta - a.delta).slice(0, 12) : cs;
  for (const c of pool) {
    let v = c.delta;
    if (skill.plan && s.moves.length < CELLS - 1) {
      const g = s.grid.slice();
      g[c.cell] = s.hand[c.hi];
      const rest = s.hand.filter((_, i) => i !== c.hi);
      v += 0.5 * bestFollowUp(g, rest, cfg);
    }
    if (v > bestVal || (v === bestVal && rand() < 0.5)) { bestVal = v; pick = c; }
  }
  return { handIndex: pick.hi, cell: pick.cell };
}

/** Deterministic: the same seed, skill and key always produce the same town. */
export function botPlay(seed: string, skill: BotSkill, key: string, cfg: ScoringConfig = CONFIG): GameState {
  const rand = mulberry32(hashString('bot:' + key));
  let s = newGame(seed, { mode: 'ranked' });
  while (!isOver(s)) { const m = chooseMove(s, skill, rand, cfg); s = place(s, m.handIndex, m.cell); }
  return s;
}
