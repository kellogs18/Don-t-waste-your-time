import { describe, expect, it } from 'vitest';
import { newGame, place, undo, isOver, deckRemaining, PLACEMENTS } from '../src/engine/game';
import { costliestMoves } from '../src/engine/analysis';
import { totalScore } from '../src/engine/scoring';
import { shareText } from '../src/engine/share';

function playFirstFree(seed: string, n = 25) {
  let s = newGame(seed);
  for (let i = 0; i < n; i++) s = place(s, 0, s.grid.indexOf(null));
  return s;
}

describe('game flow', () => {
  it('starts with 3 in hand and an empty grid', () => {
    const s = newGame('a');
    expect(s.hand).toEqual(s.deck.slice(0, 3));
    expect(s.grid.every((c) => c === null)).toBe(true);
  });
  it('ends exactly at 25 placements', () => {
    let s = newGame('b');
    for (let i = 0; i < PLACEMENTS; i++) {
      expect(isOver(s)).toBe(false);
      s = place(s, 0, s.grid.indexOf(null));
    }
    expect(isOver(s)).toBe(true);
    expect(s.moves).toHaveLength(25);
    expect(s.grid.every((c) => c !== null)).toBe(true);
    expect(s.hand).toHaveLength(0);
    expect(() => place(s, 0, 0)).toThrow();
  });
  it('plays exactly the first 25 cards; the last 2 go unused', () => {
    const s = playFirstFree('c');
    expect(s.drawn).toBe(25);
    const placed = s.moves.map((m) => m.type).sort();
    expect(placed).toEqual(s.deck.slice(0, 25).sort());
  });
  it('hand shrinks only after the deck runs out', () => {
    let s = newGame('d');
    const sizes: number[] = [];
    for (let i = 0; i < 25; i++) { s = place(s, 0, s.grid.indexOf(null)); sizes.push(s.hand.length); }
    expect(sizes.slice(0, 22).every((x) => x === 3)).toBe(true);
    expect(sizes.slice(22)).toEqual([2, 1, 0]);
    expect(deckRemaining(s)).toBe(0);
  });
  it('rejects occupied cells and bad hand indices', () => {
    const s = place(newGame('e'), 0, 0);
    expect(() => place(s, 0, 0)).toThrow();
    expect(() => place(s, 5, 1)).toThrow();
  });
});

describe('undo', () => {
  it('restores exactly the previous state, once', () => {
    const s0 = place(newGame('f'), 1, 7);
    const s1 = place(s0, 2, 8);
    const u = undo(s1);
    expect(u.grid).toEqual(s0.grid);
    expect(u.hand).toEqual(s0.hand);
    expect(u.drawn).toBe(s0.drawn);
    expect(u.moves).toEqual(s0.moves);
    expect(() => undo(u)).toThrow();
    // A new move re-enables undo.
    expect(undo(place(u, 0, 9)).moves).toHaveLength(1);
  });
  it('cannot undo at start; can undo the final move', () => {
    expect(() => undo(newGame('g'))).toThrow();
    const end = playFirstFree('g');
    const back = undo(end);
    expect(isOver(back)).toBe(false);
    expect(back.hand).toHaveLength(1);
  });
});

describe('analysis + share', () => {
  it('costliest moves have positive loss, sorted, max 3', () => {
    const s = playFirstFree('h');
    const c = costliestMoves(s);
    expect(c.length).toBeLessThanOrEqual(3);
    for (const m of c) expect(m.loss).toBeGreaterThan(0);
    for (let i = 1; i < c.length; i++) expect(c[i - 1].loss).toBeGreaterThanOrEqual(c[i].loss);
  });
  it('share text has a title line and 5 emoji rows', () => {
    const s = { ...playFirstFree('i'), mode: 'daily' as const, date: '2026-12-21', official: true };
    const text = shareText(s, totalScore(s.grid));
    const lines = text.split('\n');
    expect(lines[0]).toBe(`Plot #2 — ${totalScore(s.grid)} pts`);
    expect(lines).toHaveLength(6);
    for (const l of lines.slice(1)) expect([...l]).toHaveLength(5);
  });
});
