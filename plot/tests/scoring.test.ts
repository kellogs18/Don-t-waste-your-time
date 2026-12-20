import { describe, expect, it } from 'vitest';
import { scoreGrid, baseScore, placementDelta, neighbours } from '../src/engine/scoring';
import { V1_CONFIG as C, CONFIG } from '../src/engine/config';
import { g } from './helpers';

const at = (r: number, c: number) => r * 5 + c;

describe('adjacency', () => {
  it('corners have 2, edges 3, interior 4 orthogonal neighbours in reading order', () => {
    expect(neighbours(0)).toEqual([1, 5]);
    expect(neighbours(24)).toEqual([19, 23]);
    expect(neighbours(2)).toEqual([1, 3, 7]);
    expect(neighbours(12)).toEqual([7, 11, 13, 17]);
  });
});

describe('House', () => {
  it('scores 1 alone, in a corner', () => {
    expect(baseScore(g('H.... ..... ..... ..... .....'), 0, C)).toBe(1);
  });
  it('+2 per adjacent Park, −2 per adjacent Factory (interior)', () => {
    const grid = g('..... ..P.. .PHX. ..... .....');
    expect(baseScore(grid, at(2, 2), C)).toBe(1 + 4 - 2);
  });
  it('corner tile with one Park and one Factory', () => {
    expect(baseScore(g('HP... X.... ..... ..... .....'), 0, C)).toBe(1);
  });
  it('can go negative and diagonal neighbours do not count', () => {
    expect(baseScore(g('.X... XHX.. .X... ..... .....'), at(1, 1), C)).toBe(1 - 8);
    expect(baseScore(g('P.P.. .H... P.P.. ..... .....'), at(1, 1), C)).toBe(1);
  });
  it('edge tile (bottom) with Park above and Parks either side', () => {
    expect(baseScore(g('..... ..... ..... ..P.. .PHP.'), at(4, 2), C)).toBe(1 + 6);
  });
});

describe('Farm', () => {
  it('scores 1 per other Farm in the same row', () => {
    const grid = g('F.F.F ..... ..... ..... .....');
    expect(baseScore(grid, 0, C)).toBe(2);
    expect(baseScore(grid, 4, C)).toBe(2);
  });
  it('lone farm scores 0 and column-mates do not count', () => {
    const grid = g('F.... F.... F.... ..... .....');
    expect(baseScore(grid, 0, C)).toBe(0);
    expect(baseScore(grid, 5, C)).toBe(0);
  });
  it('full row of farms = 5 × 4 = 20', () => {
    expect(scoreGrid(g('..... ..... ..... ..... FFFFF'), C).total).toBe(20);
  });
});

describe('Market', () => {
  it('2 × distinct neighbour types (interior, 4 types = 8)', () => {
    expect(baseScore(g('..... ..H.. .FMP. ..X.. .....'), at(2, 2), C)).toBe(8);
  });
  it('duplicates count once; corner with 2 Houses = 2', () => {
    expect(baseScore(g('MH... H.... ..... ..... .....'), 0, C)).toBe(2);
  });
  it('empty neighbours ignored; Wells and Markets count as types', () => {
    expect(baseScore(g('..... ..W.. ..M.. ..M.. .....'), at(2, 2), C)).toBe(4);
    expect(baseScore(g('..M.. ..... ..... ..... .....'), 2, C)).toBe(0);
  });
});

describe('Factory', () => {
  it('flat 3 anywhere', () => {
    expect(baseScore(g('X.... ..... ..... ..... .....'), 0, C)).toBe(3);
    expect(baseScore(g('..... .HHH. .HXH. .HHH. .....'), at(2, 2), C)).toBe(3);
  });
});

describe('Park', () => {
  it('1 per adjacent non-Park, capped at 3', () => {
    expect(baseScore(g('..... ..H.. .FPX. ..M.. .....'), at(2, 2), C)).toBe(3);
  });
  it('corner park with 2 non-park neighbours = 2', () => {
    expect(baseScore(g('PH... X.... ..... ..... .....'), 0, C)).toBe(2);
  });
  it('adjacent Parks do not count', () => {
    expect(baseScore(g('PP... P.... ..... ..... .....'), 0, C)).toBe(0);
    expect(baseScore(g('..... ..P.. .PPH. ..... .....'), at(2, 2), C)).toBe(1);
  });
});

describe('Well', () => {
  it('doubles the single highest neighbour; bonus credited to the Well', () => {
    // Factory (3) above, House (1) left.
    const r = scoreGrid(g('..... ..X.. .HW.. ..... .....'), C);
    expect(r.doubled.get(at(2, 2))).toBe(at(1, 2));
    expect(r.cells[at(2, 2)]).toBe(3);
    expect(r.total).toBe(3 + 1 + 3);
    expect(r.byType.well).toBe(3);
  });
  it('ties go to the first neighbour in reading order', () => {
    // Factories left and right and below; the one left (index 11) comes first after "up" (empty).
    const r = scoreGrid(g('..... ..... .XWX. ..X.. .....'), C);
    expect(r.doubled.get(at(2, 2))).toBe(at(2, 1));
    // Up beats left when tied.
    const r2 = scoreGrid(g('..... ..X.. .XW.. ..... .....'), C);
    expect(r2.doubled.get(at(2, 2))).toBe(at(1, 2));
  });
  it('a building can only be doubled once: second Well takes its next best', () => {
    // Wells at 0 and 2 share Factory at 1. Well 0 also sees House at 5; Well 2 sees Factory at 7.
    const grid = g('WXW.. H.X.. ..... ..... .....');
    const r = scoreGrid(grid, C);
    expect(r.doubled.get(0)).toBe(1);
    expect(r.doubled.get(2)).toBe(7);
    expect(r.total).toBe(3 + 1 + 3 + /*w0*/ 3 + /*w2*/ 3);
  });
  it('second Well with no other candidate scores 0', () => {
    const r = scoreGrid(g('WXW.. ..... ..... ..... .....'), C);
    expect(r.doubled.size).toBe(1);
    expect(r.total).toBe(6);
  });
  it('never doubles negative or zero scores, nor other Wells', () => {
    const r = scoreGrid(g('WH... X.... ..... ..... .....'), C); // house: 1 (factory not adjacent to house)
    expect(r.doubled.get(0)).toBe(5); // factory 3 > house 1
    const neg = scoreGrid(g('.X... XHW.. .X... ..... .....'), C);
    expect(neg.cells[at(1, 2)]).toBe(0);
    const ww = scoreGrid(g('WW... ..... ..... ..... .....'), C);
    expect(ww.total).toBe(0);
  });
  it('corner Well doubles a Market', () => {
    const r = scoreGrid(g('WM... .HP.. ..... ..... .....'), C);
    // Market at 1 sees Well (0), empty (2), House (6) → 2 types = 4
    expect(r.cells[1]).toBe(4);
    expect(r.doubled.get(0)).toBe(1);
  });
});

describe('totals', () => {
  it('byType sums to total and delta preview matches', () => {
    const grid = g('HPXFF MWHPF ..... ..... .....');
    const r = scoreGrid(grid, C);
    expect(Object.values(r.byType).reduce((a, b) => a + b, 0)).toBe(r.total);
    const next = grid.slice(); next[10] = 'park';
    expect(placementDelta(grid, 10, 'park', C)).toBe(scoreGrid(next, C).total - r.total);
  });
  it('placementDelta throws on occupied cell', () => {
    expect(() => placementDelta(g('H.... ..... ..... ..... .....'), 0, 'farm', C)).toThrow();
  });
});

describe('shipped config (post-balance)', () => {
  it('differs from v1 only in Farm per-farm value', () => {
    expect({ ...CONFIG, farm: C.farm }).toEqual(C);
    expect(CONFIG.farm.perFarm).toBe(2);
    expect(scoreGrid(g('..... ..... ..... ..... FFFFF')).total).toBe(40);
    expect(baseScore(g('F.F.. ..... ..... ..... .....'), 0)).toBe(2);
  });
});
