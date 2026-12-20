import { CELLS, type BuildingType, type Grid } from './buildings';
import { CONFIG, HAND_SIZE, type ScoringConfig } from './config';
import { buildDeck } from './deck';
import { sanitizeLoadout, type Loadout } from './variants';

export type Mode = 'daily' | 'free' | 'challenge' | 'campaign' | 'ranked';

/** The friend challenge a game was started from (self-reported, unverified). */
export interface ChallengeInfo {
  id: string;
  name?: string;
  msg?: string;
  score?: number;
}

export interface Move {
  cell: number;
  type: BuildingType;
  handIndex: number;
  handBefore: BuildingType[];
  drew: boolean;
}

export interface GameState {
  seed: string;
  mode: Mode;
  /** UTC date for daily games. */
  date?: string;
  /** Only an official daily counts toward daily results and streaks. */
  official: boolean;
  challenge?: ChallengeInfo;
  /** Story chapter id, for campaign games. Never official; never touches daily results. */
  chapter?: string;
  /** Casual (free play) card variants. Only free play may carry one. */
  loadout?: Loadout;
  /** Ranked match id (the match record lives in meta storage). */
  matchId?: string;
  deck: BuildingType[];
  /** Number of cards drawn from deck so far (hand included). */
  drawn: number;
  hand: BuildingType[];
  grid: Grid;
  moves: Move[];
  undoAvailable: boolean;
}

export const PLACEMENTS = CELLS;

export function newGame(
  seed: string,
  opts: { mode?: Mode; date?: string; official?: boolean; challenge?: ChallengeInfo; chapter?: string; loadout?: Loadout; matchId?: string; cfg?: ScoringConfig } = {},
): GameState {
  const deck = buildDeck(seed, opts.cfg ?? CONFIG);
  return {
    seed,
    mode: opts.mode ?? 'free',
    date: opts.date,
    official: opts.mode === 'daily' ? (opts.official ?? false) : false,
    ...(opts.challenge ? { challenge: opts.challenge } : {}),
    ...(opts.mode === 'campaign' && opts.chapter ? { chapter: opts.chapter } : {}),
    ...(opts.mode === 'ranked' && opts.matchId ? { matchId: opts.matchId } : {}),
    ...((opts.mode ?? 'free') === 'free' && opts.loadout && Object.keys(sanitizeLoadout(opts.loadout)).length ? { loadout: sanitizeLoadout(opts.loadout) } : {}),
    deck,
    drawn: HAND_SIZE,
    hand: deck.slice(0, HAND_SIZE),
    grid: new Array(CELLS).fill(null),
    moves: [],
    undoAvailable: false,
  };
}

export function isOver(s: GameState): boolean {
  return s.moves.length >= PLACEMENTS;
}

export function canPlace(s: GameState, handIndex: number, cell: number): boolean {
  return !isOver(s) && handIndex >= 0 && handIndex < s.hand.length && cell >= 0 && cell < CELLS && s.grid[cell] === null;
}

/** Place hand[handIndex] at cell, then draw 1 into the same hand slot (if the 25 playable cards aren't exhausted). */
export function place(s: GameState, handIndex: number, cell: number): GameState {
  if (!canPlace(s, handIndex, cell)) throw new Error(`Illegal move: hand ${handIndex} → cell ${cell}`);
  const type = s.hand[handIndex];
  const grid = s.grid.slice();
  grid[cell] = type;
  const hand = s.hand.slice();
  // Only the first 25 cards are ever played; the last 2 stay in the deck.
  const drew = s.drawn < PLACEMENTS;
  if (drew) hand[handIndex] = s.deck[s.drawn];
  else hand.splice(handIndex, 1);
  return {
    ...s,
    grid,
    hand,
    drawn: s.drawn + (drew ? 1 : 0),
    moves: [...s.moves, { cell, type, handIndex, handBefore: s.hand.slice(), drew }],
    undoAvailable: true,
  };
}

/** Undo the last move. Only one level: undoing twice in a row is not allowed. */
export function undo(s: GameState): GameState {
  if (!s.undoAvailable || s.moves.length === 0) throw new Error('Nothing to undo');
  const last = s.moves[s.moves.length - 1];
  const grid = s.grid.slice();
  grid[last.cell] = null;
  return {
    ...s,
    grid,
    hand: last.handBefore.slice(),
    drawn: s.drawn - (last.drew ? 1 : 0),
    moves: s.moves.slice(0, -1),
    undoAvailable: false,
  };
}

export function deckRemaining(s: GameState): number {
  return Math.max(0, PLACEMENTS - s.drawn);
}

/** Basic shape validation for state loaded from storage. */
export function isValidState(x: unknown): x is GameState {
  if (!x || typeof x !== 'object') return false;
  const s = x as GameState;
  return (
    typeof s.seed === 'string' &&
    Array.isArray(s.deck) && s.deck.length === 27 &&
    Array.isArray(s.grid) && s.grid.length === CELLS &&
    Array.isArray(s.hand) && Array.isArray(s.moves) &&
    typeof s.drawn === 'number'
  );
}
