import type { BuildingType, Grid } from '../src/engine/buildings';

const MAP: Record<string, BuildingType | null> = { H: 'house', F: 'farm', P: 'park', X: 'factory', M: 'market', W: 'well', '.': null };

/** Build a grid from 5 rows of 5 chars: H F P X(factory) M W .(empty) */
export function g(rows: string): Grid {
  const chars = rows.replace(/\s+/g, '');
  if (chars.length !== 25) throw new Error('grid needs 25 cells, got ' + chars.length);
  return [...chars].map((ch) => {
    if (!(ch in MAP)) throw new Error('bad cell ' + ch);
    return MAP[ch];
  });
}
