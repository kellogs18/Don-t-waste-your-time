import { dayIndex } from '../engine/daily';

export const MAX_FREEZES = 2;
export const FREEZE_EVERY = 7;

export interface StreakState {
  lastDate: string | null;
  current: number;
  best: number;
  freezes: number;
}

export const EMPTY_STREAK: StreakState = { lastDate: null, current: 0, best: 0, freezes: 0 };

export interface StreakUpdate {
  state: StreakState;
  usedFreezes: number;
  earnedFreeze: boolean;
  reset: boolean;
}

/**
 * Record an official daily finished on `date`.
 * - Consecutive day → streak + 1.
 * - Gap of k missed days with ≥ k tokens → spend k tokens, streak + 1.
 * - Gap with too few tokens → streak restarts at 1 and tokens are kept
 *   (we don't burn tokens that couldn't save the streak).
 * - Each time the streak hits a multiple of 7 → +1 token (max 2).
 */
export function recordCompletion(prev: StreakState, date: string): StreakUpdate {
  const s = { ...prev };
  let usedFreezes = 0, reset = false;
  if (s.lastDate) {
    const gap = dayIndex(date) - dayIndex(s.lastDate);
    if (gap <= 0) return { state: prev, usedFreezes: 0, earnedFreeze: false, reset: false };
    const missed = gap - 1;
    if (missed === 0) s.current += 1;
    else if (missed <= s.freezes) { s.freezes -= missed; usedFreezes = missed; s.current += 1; }
    else { s.current = 1; reset = true; }
  } else {
    s.current = 1;
  }
  s.lastDate = date;
  let earnedFreeze = false;
  if (s.current % FREEZE_EVERY === 0 && s.freezes < MAX_FREEZES) { s.freezes += 1; earnedFreeze = true; }
  s.best = Math.max(s.best, s.current);
  return { state: s, usedFreezes, earnedFreeze, reset };
}

/** What to show today without mutating anything. */
export function streakStatus(s: StreakState, today: string): { current: number; alive: boolean; freezesAtRisk: number } {
  if (!s.lastDate) return { current: 0, alive: false, freezesAtRisk: 0 };
  const gap = dayIndex(today) - dayIndex(s.lastDate);
  if (gap <= 1) return { current: s.current, alive: true, freezesAtRisk: 0 };
  // Days missed so far excluding today (today can still be played).
  const missed = gap - 1;
  if (missed <= s.freezes) return { current: s.current, alive: true, freezesAtRisk: missed };
  return { current: 0, alive: false, freezesAtRisk: 0 };
}
