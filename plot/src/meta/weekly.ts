import { dayIndex } from '../engine/daily';

/** One fixed map per UTC week (Sunday start, counted from the epoch), base rules, personal target. */
export const WEEKLY_EPOCH = '2026-12-20';
export const WEEKLY_TARGET = 90;
export const weekOf = (dateKey: string) => Math.floor((dayIndex(dateKey) - dayIndex(WEEKLY_EPOCH)) / 7) + 1;
export const weeklySeed = (week: number) => `weekly:${week}`;
export const weekFromSeed = (seed: string): number | null => { const m = /^weekly:(\d{1,6})$/.exec(seed); return m ? Number(m[1]) : null; };
export const daysLeftInWeek = (dateKey: string) => 7 - ((dayIndex(dateKey) - dayIndex(WEEKLY_EPOCH)) % 7);
