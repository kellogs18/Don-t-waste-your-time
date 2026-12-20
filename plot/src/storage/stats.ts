import type { BuildingType, Grid } from '../engine/buildings';
import type { Mode } from '../engine/game';

export interface GameRecord {
  mode: Mode;
  date: string; // UTC date the game finished (daily: the puzzle date)
  score: number;
  official: boolean;
  byType?: Partial<Record<BuildingType, number>>;
}

export interface GalleryEntry {
  date: string;
  day: number;
  score: number;
  grid: Grid;
}

export interface Stats {
  played: number;
  best: number;
  average: number;
  histogram: { from: number; to: number; count: number }[];
}

export const BUCKET = 10;

export function computeStats(records: GameRecord[], filter: (r: GameRecord) => boolean): Stats {
  const rs = records.filter(filter);
  const played = rs.length;
  const best = played ? Math.max(...rs.map((r) => r.score)) : 0;
  const average = played ? rs.reduce((a, r) => a + r.score, 0) / played : 0;
  const histogram: Stats['histogram'] = [];
  if (played) {
    const lo = Math.floor(Math.min(...rs.map((r) => r.score)) / BUCKET) * BUCKET;
    const hi = Math.floor(best / BUCKET) * BUCKET;
    for (let f = lo; f <= hi; f += BUCKET) histogram.push({ from: f, to: f + BUCKET - 1, count: 0 });
    for (const r of rs) histogram[Math.floor((r.score - lo) / BUCKET)].count++;
  }
  return { played, best, average, histogram };
}
