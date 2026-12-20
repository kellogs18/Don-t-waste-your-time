import type { Grid } from '../engine/buildings';
import { scoreGrid, neighbours } from '../engine/scoring';
import { CONFIG } from '../engine/config';

export interface AchievementContext {
  citiesCompleted: number;
  dailiesCompleted: number;
  challengesCompleted: number;
  bestStreak: number;
  /** Story campaign progress (0–7). Optional so older callers still type-check. */
  chaptersCompleted?: number;
  chaptersRestored?: number;
  /** The city just finished, if any. */
  last?: { grid: Grid; score: number };
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  /** Cosmetic unlocked. Rewards are cosmetic only. */
  reward: string;
  check(ctx: AchievementContext): boolean;
}

const lastGrid = (ctx: AchievementContext) => ctx.last?.grid;

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-city', name: 'First foundations', description: 'Finish your first city.', reward: 'theme-spring', check: (c) => c.citiesCompleted >= 1 },
  { id: 'daily-3', name: 'Morning routine', description: 'Complete 3 daily challenges.', reward: 'deco-flowers', check: (c) => c.dailiesCompleted >= 3 },
  { id: 'streak-3', name: 'Settling in', description: 'Reach a 3-day streak.', reward: 'deco-benches', check: (c) => c.bestStreak >= 3 },
  { id: 'daily-7', name: 'A week of towns', description: 'Complete 7 daily challenges.', reward: 'theme-autumn', check: (c) => c.dailiesCompleted >= 7 },
  { id: 'streak-7', name: 'Regular resident', description: 'Reach a 7-day streak.', reward: 'skin-house-cottage', check: (c) => c.bestStreak >= 7 },
  { id: 'cities-10', name: 'Town planner', description: 'Finish 10 cities.', reward: 'deco-lamps', check: (c) => c.citiesCompleted >= 10 },
  { id: 'streak-14', name: 'Part of the furniture', description: 'Reach a 14-day streak.', reward: 'bg-snow', check: (c) => c.bestStreak >= 14 },
  { id: 'daily-14', name: 'Fortnight of fields', description: 'Complete 14 daily challenges.', reward: 'theme-winter', check: (c) => c.dailiesCompleted >= 14 },
  { id: 'cities-25', name: 'Well travelled', description: 'Finish 25 cities.', reward: 'deco-paths', check: (c) => c.citiesCompleted >= 25 },
  { id: 'daily-25', name: 'Old friend', description: 'Complete 25 daily challenges.', reward: 'deco-fountains', check: (c) => c.dailiesCompleted >= 25 },
  { id: 'daily-30', name: 'Lights on', description: 'Complete 30 daily challenges.', reward: 'theme-night', check: (c) => c.dailiesCompleted >= 30 },
  { id: 'cities-50', name: 'Map maker', description: 'Finish 50 cities.', reward: 'bg-hills', check: (c) => c.citiesCompleted >= 50 },
  { id: 'challenge-1', name: 'Friendly rivalry', description: 'Finish a friend challenge.', reward: 'bg-sea', check: (c) => c.challengesCompleted >= 1 },
  // Score thresholds sit near the greedy benchmark's 15th / 80th / 97th percentiles (BALANCE.md).
  { id: 'score-90', name: 'Golden hour', description: 'Score 90 or more in one city.', reward: 'bg-sunset', check: (c) => (c.last?.score ?? -Infinity) >= 90 },
  { id: 'score-110', name: 'Postcard town', description: 'Score 110 or more in one city.', reward: 'theme-seaside', check: (c) => (c.last?.score ?? -Infinity) >= 110 },
  { id: 'score-125', name: 'Stargazer', description: 'Score 125 or more in one city.', reward: 'bg-stars', check: (c) => (c.last?.score ?? -Infinity) >= 125 },
  {
    id: 'farm-row', name: 'Amber waves', description: 'Fill a whole row with Farms.', reward: 'skin-farm-windmill',
    check: (c) => { const g = lastGrid(c); return !!g && [0, 1, 2, 3, 4].some((r) => g.slice(r * 5, r * 5 + 5).every((t) => t === 'farm')); },
  },
  {
    id: 'market-4', name: 'Bustling square', description: 'Surround a Market with 4 different building types.', reward: 'skin-market-bakery',
    check: (c) => { const g = lastGrid(c); return !!g && g.some((t, i) => t === 'market' && new Set(neighbours(i).map((n) => g[n])).size === 4 && neighbours(i).every((n) => g[n])); },
  },
  {
    id: 'quiet-industry', name: 'Quiet industry', description: 'Finish with 2+ Factories and no House next to any Factory.', reward: 'skin-factory-workshop',
    check: (c) => {
      const g = lastGrid(c);
      if (!g || g.filter((t) => t === 'factory').length < 2) return false;
      return g.every((t, i) => t !== 'factory' || neighbours(i).every((n) => g[n] !== 'house'));
    },
  },
  {
    id: 'park-life', name: 'Park life', description: 'Finish with 3+ Parks, every one at its maximum.', reward: 'skin-park-pond',
    check: (c) => {
      const g = lastGrid(c);
      if (!g) return false;
      const cells = scoreGrid(g).cells;
      const parks = g.map((t, i) => (t === 'park' ? i : -1)).filter((i) => i >= 0);
      return parks.length >= 3 && parks.every((i) => cells[i] >= CONFIG.park.max);
    },
  },
  { id: 'chapter-1', name: 'A letter answered', description: 'Finish the first chapter of the story.', reward: 'bg-meadow', check: (c) => (c.chaptersCompleted ?? 0) >= 1 },
  { id: 'valley-lit', name: 'Festival of Lights', description: 'Finish all seven chapters of the story.', reward: 'deco-lanterns', check: (c) => (c.chaptersCompleted ?? 0) >= 7 },
  { id: 'valley-restored', name: 'Lanthorn Vale', description: 'Fully restore all seven towns in the story.', reward: 'theme-lanthorn', check: (c) => (c.chaptersRestored ?? 0) >= 7 },
  {
    id: 'wishing-well', name: 'Wishing well', description: 'Have a single Well add 6 or more points.', reward: 'skin-well-fountain',
    check: (c) => { const g = lastGrid(c); if (!g) return false; const r = scoreGrid(g); return g.some((t, i) => t === 'well' && r.cells[i] >= 6); },
  },
];

/** Ids of achievements newly satisfied by ctx (not already in `earned`). */
export function newlyEarned(ctx: AchievementContext, earned: Record<string, string>): Achievement[] {
  return ACHIEVEMENTS.filter((a) => !(a.id in earned) && a.check(ctx));
}
