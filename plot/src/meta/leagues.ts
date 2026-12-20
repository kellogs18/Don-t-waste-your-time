import { addDays, dayIndex, keyFromDayIndex } from '../engine/daily';

export interface League { id: string; name: string; floor: number; icon: string; color: string }

export const LEAGUES: League[] = [
  { id: 'wood', name: 'Wood', floor: 0, icon: '🪵', color: '#B08A62' },
  { id: 'stone', name: 'Stone', floor: 200, icon: '🪨', color: '#9AA0A6' },
  { id: 'bronze', name: 'Bronze', floor: 450, icon: '🥉', color: '#C98A54' },
  { id: 'silver', name: 'Silver', floor: 750, icon: '🥈', color: '#A9B4C2' },
  { id: 'gold', name: 'Gold', floor: 1100, icon: '🥇', color: '#E3B95A' },
  { id: 'crystal', name: 'Crystal', floor: 1500, icon: '💎', color: '#8FC1DC' },
  { id: 'master', name: 'Master', floor: 2000, icon: '👑', color: '#AE9FD3' },
];

export function leagueIndex(trophies: number): number {
  let i = 0;
  for (let k = 0; k < LEAGUES.length; k++) if (trophies >= LEAGUES[k].floor) i = k;
  return i;
}
export const leagueOf = (t: number) => LEAGUES[leagueIndex(t)];

/** Progress to the next league, 0–1 (1 in Master). */
export function leagueProgress(t: number): number {
  const i = leagueIndex(t);
  if (i === LEAGUES.length - 1) return 1;
  return (t - LEAGUES[i].floor) / (LEAGUES[i + 1].floor - LEAGUES[i].floor);
}

export type Outcome = 'win' | 'draw' | 'loss';
export const outcomeOf = (mine: number, theirs: number): Outcome => (mine > theirs ? 'win' : mine < theirs ? 'loss' : 'draw');

/**
 * Trophy change. Wins are worth a bit more than losses cost, so steady play
 * climbs gently; beating a higher-rated rival is worth more. You can never
 * fall out of a league you reached this season (floor protection), so a bad
 * evening costs some trophies but never a league.
 */
export const TROPHIES = { win: 30, loss: 20, draw: 5, swing: 8, swingPer: 25 } as const;

export function trophyDelta(mine: number, rival: number, outcome: Outcome): number {
  const adj = Math.max(-TROPHIES.swing, Math.min(TROPHIES.swing, Math.round((rival - mine) / TROPHIES.swingPer)));
  if (outcome === 'win') return TROPHIES.win + adj;
  if (outcome === 'loss') return -Math.max(5, TROPHIES.loss - adj);
  return TROPHIES.draw + Math.max(0, adj);
}

export function applyTrophies(trophies: number, delta: number, protectedFloor: number): number {
  return Math.max(protectedFloor, trophies + delta);
}

// ── seasons: 4 weeks, counted from the game epoch, in UTC ──
export const SEASON_DAYS = 28;
export const SEASON_EPOCH = '2026-12-20';

export function seasonOf(dateKey: string): number {
  return Math.floor((dayIndex(dateKey) - dayIndex(SEASON_EPOCH)) / SEASON_DAYS) + 1;
}
export function seasonStart(season: number): string {
  return keyFromDayIndex(dayIndex(SEASON_EPOCH) + (season - 1) * SEASON_DAYS);
}
export const seasonEnd = (season: number) => addDays(seasonStart(season + 1), -1);
export const daysLeftInSeason = (dateKey: string) => dayIndex(seasonStart(seasonOf(dateKey) + 1)) - dayIndex(dateKey);

/**
 * Gentle season reset: nothing below Silver changes; above it, half of the
 * excess is kept. Peak records are never touched.
 */
export function seasonReset(trophies: number): number {
  const keepFrom = LEAGUES[3].floor;
  return trophies <= keepFrom ? trophies : keepFrom + Math.floor((trophies - keepFrom) / 2);
}
