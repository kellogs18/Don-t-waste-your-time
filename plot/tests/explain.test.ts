import { describe, expect, it } from 'vitest';
import { explainPlacement } from '../src/engine/explain';
import { totalScore } from '../src/engine/scoring';
import { cityName } from '../src/engine/names';
import { V1_CONFIG as C } from '../src/engine/config';
import { g } from './helpers';

describe('placement explanation (whole-board delta)', () => {
  it('a new Farm also raises the other Farms in its row', () => {
    const grid = g('FF... ..... ..... ..... .....');
    const e = explainPlacement(grid, 2, 'farm', C);
    expect(e.own).toBe(2);
    expect(e.changes).toEqual([{ cell: 0, type: 'farm', before: 1, after: 2 }, { cell: 1, type: 'farm', before: 1, after: 2 }]);
    expect(e.delta).toBe(4);
  });
  it('a Factory lowers a neighbouring House', () => {
    const e = explainPlacement(g('H.... ..... ..... ..... .....'), 1, 'factory', C);
    expect(e.own).toBe(3);
    expect(e.changes).toEqual([{ cell: 0, type: 'house', before: 1, after: -1 }]);
    expect(e.delta).toBe(1);
  });
  it('a Park raises a House and a Well that doubles it', () => {
    const grid = g('WH... ..... ..... ..... .....');
    const e = explainPlacement(grid, 2, 'park', C);
    const next = grid.slice(); next[2] = 'park';
    expect(e.delta).toBe(totalScore(next, C) - totalScore(grid, C));
    expect(e.changes.find((c) => c.type === 'house')).toEqual({ cell: 1, type: 'house', before: 1, after: 3 });
    expect(e.changes.find((c) => c.type === 'well')).toEqual({ cell: 0, type: 'well', before: 1, after: 3 });
  });
  it('does not mutate the grid', () => {
    const grid = g('H.... ..... ..... ..... .....');
    const copy = grid.slice();
    explainPlacement(grid, 3, 'well', C);
    expect(grid).toEqual(copy);
  });
});

describe('city names', () => {
  it('deterministic and two words+', () => {
    expect(cityName('a')).toBe(cityName('a'));
    expect(cityName('a').split(' ').length).toBeGreaterThanOrEqual(2);
    const names = new Set(Array.from({ length: 200 }, (_, i) => cityName('k' + i)));
    expect(names.size).toBeGreaterThan(100);
  });
});
