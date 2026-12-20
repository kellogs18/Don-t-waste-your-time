import { CELLS, type BuildingType } from './buildings';
import { isOver, newGame, place, type GameState } from './game';
import { totalScore } from './scoring';
import { GAME_VERSION, SUPPORTED_VERSIONS } from './version';

/**
 * Ranked match record and its validator.
 *
 * This module is deliberately pure and dependency-free (engine only), so the
 * exact same code can run on a server to reconstruct and validate a match:
 * rebuild the deck from the seed, replay each placement through the real
 * rules (legal hand index, empty cell, the card actually in hand), then
 * recompute the score. Offline, the device runs it on its own results; that
 * proves the record is internally consistent, not that nobody edited it.
 */
export interface Placement { handIndex: number; cell: number; type: BuildingType }

export interface MatchRecord {
  matchId: string;
  scenarioId: string;
  scenarioVersion: number;
  playerId: string;
  deckSeed: string;
  boardSize: 5;
  placements: Placement[];
  finalScore: number;
  /** Ranked v1 scenarios carry no objectives; the field is kept for scenario types that do. */
  objectiveResults: { id: string; done: boolean }[];
  completedAt: string;
  validation: { status: 'unverified' | 'valid' | 'invalid'; by?: 'device' | 'server'; reason?: string };
}

export const scenarioId = (seed: string, version = GAME_VERSION) => `ranked-v${version}:${seed}`;

export function recordFromGame(s: GameState, ids: { matchId: string; playerId: string }, completedAt: string): MatchRecord {
  return {
    matchId: ids.matchId,
    scenarioId: scenarioId(s.seed),
    scenarioVersion: GAME_VERSION,
    playerId: ids.playerId,
    deckSeed: s.seed,
    boardSize: 5,
    placements: s.moves.map((m) => ({ handIndex: m.handIndex, cell: m.cell, type: m.type })),
    finalScore: totalScore(s.grid),
    objectiveResults: [],
    completedAt,
    validation: { status: 'unverified' },
  };
}

export type ValidationResult = { ok: true; score: number; state: GameState } | { ok: false; reason: string };

/** Replays a record from scratch. Never trusts anything but the seed and the placement list. */
export function validateMatch(r: unknown): ValidationResult {
  if (!r || typeof r !== 'object') return { ok: false, reason: 'not an object' };
  const m = r as Partial<MatchRecord>;
  if (typeof m.deckSeed !== 'string' || !/^[A-Za-z0-9:._-]{1,96}$/.test(m.deckSeed)) return { ok: false, reason: 'bad seed' };
  if (typeof m.scenarioVersion !== 'number' || !SUPPORTED_VERSIONS.includes(m.scenarioVersion)) return { ok: false, reason: 'unsupported ruleset version' };
  if (m.scenarioId !== scenarioId(m.deckSeed, m.scenarioVersion)) return { ok: false, reason: 'scenario does not match seed' };
  if (m.boardSize !== 5) return { ok: false, reason: 'bad board size' };
  if (!Array.isArray(m.placements) || m.placements.length !== CELLS) return { ok: false, reason: 'incomplete placement sequence' };
  let s = newGame(m.deckSeed, { mode: 'ranked' });
  for (let i = 0; i < m.placements.length; i++) {
    const p = m.placements[i] as Partial<Placement>;
    if (!p || !Number.isInteger(p.handIndex) || !Number.isInteger(p.cell)) return { ok: false, reason: `placement ${i + 1} malformed` };
    if (p.handIndex! < 0 || p.handIndex! >= s.hand.length) return { ok: false, reason: `placement ${i + 1}: no such card in hand` };
    if (p.cell! < 0 || p.cell! >= CELLS || s.grid[p.cell!] !== null) return { ok: false, reason: `placement ${i + 1}: plot not free` };
    if (s.hand[p.handIndex!] !== p.type) return { ok: false, reason: `placement ${i + 1}: card in hand was ${s.hand[p.handIndex!]}, not ${p.type}` };
    s = place(s, p.handIndex!, p.cell!);
  }
  if (!isOver(s)) return { ok: false, reason: 'game not finished' };
  const score = totalScore(s.grid);
  if (m.finalScore !== score) return { ok: false, reason: `claimed ${m.finalScore}, replay scores ${score}` };
  return { ok: true, score, state: s };
}

export function withValidation(r: MatchRecord, by: 'device' | 'server'): MatchRecord {
  const v = validateMatch(r);
  return { ...r, validation: v.ok ? { status: 'valid', by } : { status: 'invalid', by, reason: v.reason } };
}
