import { botPlay } from '../engine/bots';
import type { Grid } from '../engine/buildings';
import type { GameState } from '../engine/game';
import { recordFromGame, withValidation, type MatchRecord } from '../engine/match';
import { randomSeed } from '../engine/rng';
import { scoreGrid } from '../engine/scoring';
import { applyTrophies, leagueIndex, LEAGUES, outcomeOf, seasonOf, seasonReset, trophyDelta, type Outcome } from './leagues';
import { makeRival, type Rival } from './rivals';

export interface PendingMatch { matchId: string; seed: string; rival: Rival; startedAt: string }

export interface MatchSummary {
  matchId: string;
  seed: string;
  rival: Rival;
  outcome: Outcome;
  myScore: number;
  rivalScore: number;
  delta: number;
  trophiesBefore: number;
  trophiesAfter: number;
  myGrid: Grid;
  rivalGrid: Grid;
  record: MatchRecord;
  rivalRecord: MatchRecord;
  at: string;
}

export interface RankedState {
  v: 1;
  playerId: string;
  trophies: number;
  peakTrophies: number;
  peakLeague: number;
  season: number;
  seasonPeakLeague: number;
  /** League you can't drop below this season. */
  floorLeague: number;
  wins: number; losses: number; draws: number;
  history: MatchSummary[];
  seasons: { season: number; peakLeague: number; endTrophies: number }[];
  pending: PendingMatch | null;
}

export function newRanked(today: string, playerId: string): RankedState {
  return { v: 1, playerId, trophies: 0, peakTrophies: 0, peakLeague: 0, season: seasonOf(today), seasonPeakLeague: 0, floorLeague: 0, wins: 0, losses: 0, draws: 0, history: [], seasons: [], pending: null };
}

/** Same rival for a rematch keeps their name and tier; a new scenario seed every time. */
export function startMatch(st: RankedState, today: string, rematchOf?: Rival): RankedState {
  const matchId = `m-${randomSeed()}`;
  const seed = `ranked:${randomSeed()}`;
  const rival = rematchOf ? { ...rematchOf, trophies: rematchOf.trophies } : makeRival(matchId, st.trophies);
  return { ...st, pending: { matchId, seed, rival, startedAt: today } };
}

/** Pure: resolve the pending match against the finished game. */
export function finishMatch(st: RankedState, s: GameState, at: string, historyLimit = 20): { state: RankedState; summary: MatchSummary } {
  const p = st.pending;
  if (!p || s.matchId !== p.matchId || s.seed !== p.seed) throw new Error('No matching ranked game in progress');
  const rivalGame = botPlay(p.seed, p.rival.skill, p.matchId);
  const record = withValidation(recordFromGame(s, { matchId: p.matchId, playerId: st.playerId }, at), 'device');
  const rivalRecord = withValidation(recordFromGame(rivalGame, { matchId: p.matchId, playerId: `bot:${p.rival.name}` }, at), 'device');
  if (record.validation.status !== 'valid') throw new Error('Match failed validation: ' + record.validation.reason);
  const myScore = record.finalScore, rivalScore = rivalRecord.finalScore;
  const outcome = outcomeOf(myScore, rivalScore);
  const delta0 = trophyDelta(st.trophies, p.rival.trophies, outcome);
  const trophies = applyTrophies(st.trophies, delta0, LEAGUES[st.floorLeague].floor);
  const lg = leagueIndex(trophies);
  const summary: MatchSummary = {
    matchId: p.matchId, seed: p.seed, rival: p.rival, outcome, myScore, rivalScore,
    delta: trophies - st.trophies, trophiesBefore: st.trophies, trophiesAfter: trophies,
    myGrid: s.grid.slice(), rivalGrid: rivalGame.grid.slice(), record, rivalRecord, at,
  };
  const state: RankedState = {
    ...st,
    trophies,
    peakTrophies: Math.max(st.peakTrophies, trophies),
    peakLeague: Math.max(st.peakLeague, lg),
    seasonPeakLeague: Math.max(st.seasonPeakLeague, lg),
    floorLeague: Math.max(st.floorLeague, lg),
    wins: st.wins + (outcome === 'win' ? 1 : 0),
    losses: st.losses + (outcome === 'loss' ? 1 : 0),
    draws: st.draws + (outcome === 'draw' ? 1 : 0),
    history: [summary, ...st.history].slice(0, historyLimit),
    pending: null,
  };
  return { state, summary };
}

/** Season rollover. Returns the finished seasons' peak leagues so rewards can be granted once each. */
export function rollSeason(st: RankedState, today: string): { state: RankedState; ended: { season: number; peakLeague: number }[] } {
  const now = seasonOf(today);
  if (now <= st.season) return { state: st, ended: [] };
  const ended = [{ season: st.season, peakLeague: st.seasonPeakLeague }];
  const trophies = seasonReset(st.trophies);
  // Seasons skipped entirely (nobody played) end at the reset level, no extra rewards.
  const lg = leagueIndex(trophies);
  return {
    state: {
      ...st, trophies, season: now, seasonPeakLeague: lg, floorLeague: lg,
      seasons: [...st.seasons, { season: st.season, peakLeague: st.seasonPeakLeague, endTrophies: st.trophies }].slice(-50),
    },
    ended,
  };
}

export const breakdownDiff = (a: Grid, b: Grid) => {
  const ra = scoreGrid(a).byType, rb = scoreGrid(b).byType;
  return (Object.keys(ra) as (keyof typeof ra)[]).map((t) => ({ type: t, mine: ra[t], theirs: rb[t], diff: ra[t] - rb[t] }));
};

export function sanitizeRanked(raw: unknown, today: string, newId: () => string): RankedState {
  const base = newRanked(today, newId());
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<RankedState>;
  const int = (x: unknown, d: number, max = 1e7) => (Number.isInteger(x) && (x as number) >= 0 ? Math.min(x as number, max) : d);
  const lg = (x: unknown, d: number) => int(x, d, LEAGUES.length - 1);
  return {
    v: 1,
    playerId: typeof r.playerId === 'string' && /^[a-z0-9-]{4,40}$/.test(r.playerId) ? r.playerId : base.playerId,
    trophies: int(r.trophies, 0), peakTrophies: int(r.peakTrophies, 0), peakLeague: lg(r.peakLeague, 0),
    season: int(r.season, base.season), seasonPeakLeague: lg(r.seasonPeakLeague, 0), floorLeague: lg(r.floorLeague, 0),
    wins: int(r.wins, 0), losses: int(r.losses, 0), draws: int(r.draws, 0),
    history: Array.isArray(r.history) ? r.history.filter((m) => m && typeof m === 'object' && typeof m.matchId === 'string' && Array.isArray(m.myGrid) && Array.isArray(m.rivalGrid)).slice(0, 100) : [],
    seasons: Array.isArray(r.seasons) ? r.seasons.filter((x) => x && Number.isInteger(x.season)) : [],
    pending: r.pending && typeof r.pending === 'object' && typeof r.pending.seed === 'string' && typeof r.pending.matchId === 'string' && r.pending.rival ? r.pending : null,
  };
}
