import type { BuildingType, Grid } from '../engine/buildings';
import type { Mode } from '../engine/game';

export type Distribution = Record<BuildingType, number>;

export interface GameRecord {
  mode: Mode;
  date: string;
  score: number;
  official: boolean;
}

/** One official daily, stored once and never overwritten. */
export interface DailyResult {
  date: string;
  day: number;
  seed: string;
  score: number;
  distribution: Distribution;
  grid: Grid;
  version: number;
  name: string;
}

/** A city in the gallery ("City DNA"). */
export interface SavedCity {
  id: string;
  date: string;
  seed: string;
  mode: Mode;
  day?: number;
  score: number;
  grid: Grid;
  distribution: Distribution;
  theme: string;
  name: string;
  version: number;
}

export interface Stats {
  played: number;
  best: number;
  average: number;
  median: number;
  histogram: { from: number; to: number; count: number }[];
}

export const BUCKET = 10;

export function computeStats(records: { score: number }[]): Stats {
  const played = records.length;
  if (!played) return { played: 0, best: 0, average: 0, median: 0, histogram: [] };
  const scores = records.map((r) => r.score).sort((a, b) => a - b);
  const best = scores[played - 1];
  const average = scores.reduce((a, b) => a + b, 0) / played;
  const mid = Math.floor(played / 2);
  const median = played % 2 ? scores[mid] : (scores[mid - 1] + scores[mid]) / 2;
  const lo = Math.floor(scores[0] / BUCKET) * BUCKET;
  const hi = Math.floor(best / BUCKET) * BUCKET;
  const histogram: Stats['histogram'] = [];
  for (let f = lo; f <= hi; f += BUCKET) histogram.push({ from: f, to: f + BUCKET - 1, count: 0 });
  for (const s of scores) histogram[Math.floor((s - lo) / BUCKET)].count++;
  return { played, best, average, median, histogram };
}
