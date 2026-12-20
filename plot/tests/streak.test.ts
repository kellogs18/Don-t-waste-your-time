import { describe, expect, it } from 'vitest';
import { recordCompletion, streakStatus, EMPTY_STREAK, type StreakState } from '../src/storage/streak';
import { addDays } from '../src/engine/daily';
import { computeStats } from '../src/storage/stats';

function playDays(dates: string[], start: StreakState = EMPTY_STREAK) {
  let s = start;
  for (const d of dates) s = recordCompletion(s, d).state;
  return s;
}
function run(from: string, n: number) {
  return Array.from({ length: n }, (_, i) => addDays(from, i));
}

describe('streak', () => {
  it('counts consecutive days across a month boundary', () => {
    expect(playDays(['2027-01-30', '2027-01-31', '2027-02-01']).current).toBe(3);
  });
  it('handles Feb in non-leap and leap years, and year end', () => {
    expect(playDays(['2027-02-28', '2027-03-01']).current).toBe(2);
    expect(playDays(['2028-02-28', '2028-03-01']).current).toBe(1); // missed Feb 29, no token
    expect(playDays(['2028-02-28', '2028-02-29', '2028-03-01']).current).toBe(3);
    expect(playDays(['2026-12-31', '2027-01-01']).current).toBe(2);
  });
  it('same-day replays do not change anything', () => {
    const s = playDays(['2027-01-01']);
    expect(recordCompletion(s, '2027-01-01').state).toEqual(s);
  });
  it('earns a token every 7 days, max 2', () => {
    expect(playDays(run('2027-01-01', 6)).freezes).toBe(0);
    expect(playDays(run('2027-01-01', 7)).freezes).toBe(1);
    expect(playDays(run('2027-01-01', 14)).freezes).toBe(2);
    expect(playDays(run('2027-01-01', 28)).freezes).toBe(2);
  });
  it('a missed day consumes a token instead of resetting (across a month boundary)', () => {
    const s = playDays(run('2027-01-25', 7)); // Jan 25..31, 1 token
    expect(s.freezes).toBe(1);
    const u = recordCompletion(s, '2027-02-02'); // missed Feb 1
    expect(u.usedFreezes).toBe(1);
    expect(u.state.current).toBe(8);
    expect(u.state.freezes).toBe(0);
    expect(u.reset).toBe(false);
  });
  it('two missed days with two tokens survive; with one token reset and keep the token', () => {
    const two = playDays(run('2027-01-01', 14));
    const ok = recordCompletion(two, addDays('2027-01-14', 3));
    expect(ok.state.current).toBe(15);
    expect(ok.state.freezes).toBe(0);

    const one = playDays(run('2027-01-01', 7));
    const bad = recordCompletion(one, '2027-01-10'); // missed 8th, 9th
    expect(bad.reset).toBe(true);
    expect(bad.state.current).toBe(1);
    expect(bad.state.freezes).toBe(1);
    expect(bad.state.best).toBe(7);
  });
  it('missing with no tokens resets', () => {
    expect(playDays(['2027-03-30', '2027-04-01']).current).toBe(1);
  });
  it('status: alive today/tomorrow, covered by tokens, or broken', () => {
    const s = playDays(run('2027-01-01', 7)); // last = Jan 7, 1 token
    expect(streakStatus(s, '2027-01-07')).toEqual({ current: 7, alive: true, freezesAtRisk: 0 });
    expect(streakStatus(s, '2027-01-08')).toEqual({ current: 7, alive: true, freezesAtRisk: 0 });
    expect(streakStatus(s, '2027-01-09')).toEqual({ current: 7, alive: true, freezesAtRisk: 1 });
    expect(streakStatus(s, '2027-01-10').alive).toBe(false);
    expect(streakStatus(EMPTY_STREAK, '2027-01-10').current).toBe(0);
  });
});

describe('stats', () => {
  it('played/best/average/histogram', () => {
    const recs = [50, 55, 61, 72].map((score, i) => ({ mode: 'daily' as const, date: `2027-01-0${i + 1}`, score, official: true }));
    const st = computeStats(recs, (r) => r.official);
    expect(st.played).toBe(4);
    expect(st.best).toBe(72);
    expect(st.average).toBe(59.5);
    expect(st.histogram.map((h) => [h.from, h.count])).toEqual([[50, 2], [60, 1], [70, 1]]);
    expect(computeStats([], () => true)).toEqual({ played: 0, best: 0, average: 0, histogram: [] });
  });
});
