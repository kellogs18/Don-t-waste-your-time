import { beforeEach, describe, expect, it } from 'vitest';
import { memoryBackend, setBackend, clearAll, save, load, type Backend } from '../src/storage/store';
import {
  addToGallery, getDailyResults, getGallery, getRecords, getSelection, getStreak, makeSavedCity, owned,
  recordFinished, removeFromGallery, setSelection, GALLERY_LIMIT, isInGallery,
} from '../src/storage/persist';
import { newGame, place, type GameState } from '../src/engine/game';
import { scoreGrid } from '../src/engine/scoring';
import { dailySeed } from '../src/engine/daily';
import { DEFAULT_SELECTION } from '../src/cosmetics/catalog';
import { ACHIEVEMENTS } from '../src/cosmetics/achievements';
import { BY_ID } from '../src/cosmetics/catalog';
import { g } from './helpers';

function finish(s: GameState): GameState {
  while (s.moves.length < 25) s = place(s, 0, s.grid.indexOf(null));
  return s;
}
const DATE = '2027-01-05';

beforeEach(() => setBackend(memoryBackend()));

describe('official daily results', () => {
  it('stores score, date, number, seed, distribution, grid and version once', () => {
    const s = finish(newGame(dailySeed(DATE), { mode: 'daily', date: DATE, official: true }));
    const out = recordFinished(s, scoreGrid(s.grid), DATE);
    const r = getDailyResults()[DATE];
    expect(r).toMatchObject({ date: DATE, day: dayNum(DATE), seed: dailySeed(DATE), score: scoreGrid(s.grid).total, version: 1 });
    expect(Object.values(r.distribution).reduce((a, b) => a + b, 0)).toBe(25);
    expect(out.streak?.state.current).toBe(1);
    expect(getGallery()).toHaveLength(1);
  });
  it('replays, friend challenges and free play never overwrite or add a daily result', () => {
    const off = finish(newGame(dailySeed(DATE), { mode: 'daily', date: DATE, official: true }));
    recordFinished(off, scoreGrid(off.grid), DATE);
    const before = JSON.stringify(getDailyResults());
    // Different layout, same seed, as replay / challenge.
    let other = newGame(dailySeed(DATE), { mode: 'daily', date: DATE, official: false });
    for (let i = 24; i >= 0; i--) other = place(other, other.hand.length - 1, i);
    recordFinished(other, scoreGrid(other.grid), DATE);
    const ch = finish(newGame(dailySeed(DATE), { mode: 'challenge', challenge: { id: 'x', score: 999 } }));
    recordFinished(ch, scoreGrid(ch.grid), DATE);
    // Even a forged "official" non-daily state can't write one.
    const forged = { ...finish(newGame('zzz', { mode: 'free' })), official: true, date: '2027-01-06' };
    recordFinished(forged, scoreGrid(forged.grid), DATE);
    expect(JSON.stringify(getDailyResults())).toBe(before);
    expect(getStreak().current).toBe(1);
    expect(getRecords().map((r) => r.mode)).toEqual(['daily', 'daily', 'challenge', 'free']);
  });
  it('challenge games cannot be marked official', () => {
    expect(newGame('a', { mode: 'challenge', official: true }).official).toBe(false);
  });
});

function dayNum(d: string) { return Math.round((Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8)) - Date.UTC(2026, 11, 20)) / 864e5) + 1; }

describe('gallery', () => {
  const city = (i: number) => makeSavedCity({ ...newGame('s' + i), grid: g('HHHHH FFFFF PPPPP XXXXX MMMMM') } as GameState, i, DATE, 'theme-countryside');
  it('persists, deletes and caps at the limit', () => {
    for (let i = 0; i < GALLERY_LIMIT + 5; i++) addToGallery({ ...city(i), id: 'c' + i });
    const list = getGallery();
    expect(list).toHaveLength(GALLERY_LIMIT);
    expect(list[0].id).toBe('c5');
    removeFromGallery('c5');
    expect(getGallery()[0].id).toBe('c6');
  });
  it('drops oldest entries when storage quota is hit', () => {
    const mem = memoryBackend();
    const quota: Backend = { ...mem, setItem: (k, v) => { if (v.length > 4000) throw new DOMException('full', 'QuotaExceededError'); mem.setItem(k, v); } };
    setBackend(quota);
    let dropped = 0;
    for (let i = 0; i < 20; i++) dropped += Math.max(0, addToGallery({ ...city(i), id: 'q' + i }));
    const list = getGallery();
    expect(dropped).toBeGreaterThan(0);
    expect(list[list.length - 1].id).toBe('q19');
    expect(JSON.stringify(list).length).toBeLessThanOrEqual(4000);
  });
  it('knows whether a finished city is already saved', () => {
    const s = finish(newGame('free1'));
    expect(isInGallery(s)).toBe(false);
    addToGallery(makeSavedCity(s, 10, DATE, 'theme-countryside'));
    expect(isInGallery(s)).toBe(true);
  });
});

describe('cosmetics + achievements', () => {
  it('every achievement rewards a real cosmetic, each cosmetic at most once', () => {
    const rewards = ACHIEVEMENTS.map((a) => a.reward);
    for (const r of rewards) expect(BY_ID.has(r)).toBe(true);
    expect(new Set(rewards).size).toBe(rewards.length);
  });
  it('starts with only free cosmetics; finishing a city unlocks the first reward', () => {
    expect(owned().has('theme-spring')).toBe(false);
    const s = finish(newGame('first'));
    const out = recordFinished(s, scoreGrid(s.grid), DATE);
    expect(out.achievements.map((a) => a.id)).toContain('first-city');
    expect(owned().has('theme-spring')).toBe(true);
    expect(load<Record<string, unknown>>('cosmetics.owned', {})['theme-spring']).toBeTruthy();
  });
  it('selection persists, and unowned or bogus picks fall back to defaults', () => {
    setSelection({ ...DEFAULT_SELECTION, theme: 'theme-night', decorations: ['deco-trees', 'nope'] });
    expect(getSelection().theme).toBe('theme-countryside');
    expect(getSelection().decorations).toEqual(['deco-trees']);
    save('achievements', { 'daily-30': 'x' });
    setSelection({ ...DEFAULT_SELECTION, theme: 'theme-night' });
    expect(getSelection().theme).toBe('theme-night');
  });
  it('pattern achievements', () => {
    const farmRow = ACHIEVEMENTS.find((a) => a.id === 'farm-row')!;
    expect(farmRow.check({ citiesCompleted: 1, dailiesCompleted: 0, challengesCompleted: 0, bestStreak: 0, last: { grid: g('FFFFF HHHHH HHHHH HHHHH HHHHH'), score: 0 } })).toBe(true);
    const quiet = ACHIEVEMENTS.find((a) => a.id === 'quiet-industry')!;
    const ctx = (grid: string) => ({ citiesCompleted: 1, dailiesCompleted: 0, challengesCompleted: 0, bestStreak: 0, last: { grid: g(grid), score: 0 } });
    expect(quiet.check(ctx('XFXFF PPPPP HHHHH HHHHH HHHHH'))).toBe(true);
    expect(quiet.check(ctx('XFXFF HPPPP HHHHH HHHHH HHHHH'))).toBe(false);
  });
});

describe('reset', () => {
  it('clears every Plot key', () => {
    save('stats.records', [1]);
    save('gallery', [1]);
    clearAll();
    expect(getRecords()).toEqual([]);
    expect(getGallery()).toEqual([]);
  });
});
