import type { GameState } from '../engine/game';
import { isValidState } from '../engine/game';
import { load, save, remove } from '../storage/store';
import { EMPTY_STREAK, recordCompletion, type StreakState, type StreakUpdate } from '../storage/streak';
import type { GalleryEntry, GameRecord } from '../storage/stats';
import { dayNumber } from '../engine/daily';
import type { ScoreResult } from '../engine/scoring';

export type Slot = 'daily' | 'replay' | 'free';

export interface Settings {
  hints: boolean;
  tutorialSeen: boolean;
}

export const getSettings = (): Settings => ({ hints: true, tutorialSeen: false, ...load<Partial<Settings>>('settings', {}) });
export const setSettings = (s: Settings) => save('settings', s);

export function loadGame(slot: Slot): GameState | null {
  const s = load<unknown>('game.' + slot, null);
  return isValidState(s) ? s : null;
}
export const saveGame = (slot: Slot, s: GameState) => save('game.' + slot, s);
export const clearGame = (slot: Slot) => remove('game.' + slot);

export const getRecords = () => load<GameRecord[]>('records', []);
export const getDailyResults = () => load<Record<string, number>>('dailyResults', {});
export const getStreak = () => load<StreakState>('streak', EMPTY_STREAK);
export const getGallery = () => load<GalleryEntry[]>('gallery', []);

/** Persist a finished game. Returns the streak update for official dailies. */
export function recordFinished(s: GameState, result: ScoreResult, today: string): StreakUpdate | null {
  const isOfficialDaily = s.mode === 'daily' && s.official && !!s.date;
  if (s.mode === 'daily' && !s.official) return null; // replays are unofficial: no stats
  const records = getRecords();
  records.push({ mode: s.mode, date: s.date ?? today, score: result.total, official: isOfficialDaily, byType: result.byType });
  save('records', records);
  if (!isOfficialDaily || !s.date) return null;

  const results = getDailyResults();
  if (s.date in results) return null; // already counted
  results[s.date] = result.total;
  save('dailyResults', results);

  const gallery = getGallery();
  gallery.push({ date: s.date, day: dayNumber(s.date), score: result.total, grid: s.grid.slice() });
  save('gallery', gallery);

  const upd = recordCompletion(getStreak(), s.date);
  save('streak', upd.state);
  return upd;
}
