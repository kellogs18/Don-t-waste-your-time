import { describe, expect, it } from 'vitest';
import { buildDeck } from '../src/engine/deck';
import { dailySeed, dayNumber, addDays, msUntilNextDaily, utcDateKey } from '../src/engine/daily';
import { hashString, mulberry32 } from '../src/engine/rng';
import { V1_CONFIG } from '../src/engine/config';

describe('PRNG', () => {
  it('mulberry32 is deterministic', () => {
    const a = mulberry32(42), b = mulberry32(42);
    for (let i = 0; i < 100; i++) expect(a()).toBe(b());
  });
  it('hash is stable', () => {
    expect(hashString('2026-12-20')).toBe(hashString('2026-12-20'));
    expect(hashString('2026-12-20')).not.toBe(hashString('2026-12-21'));
  });
});

describe('daily deck', () => {
  it('same date → same deck on every run (pinned)', () => {
    const deck = buildDeck(dailySeed('2026-12-20'), V1_CONFIG);
    expect(deck).toEqual(buildDeck(dailySeed('2026-12-20'), V1_CONFIG));
    // Pinned so a change to the PRNG, hash or seed format can't slip by unnoticed.
    expect(deck.slice(0, 8).join(',')).toMatchInlineSnapshot(`"park,well,house,well,house,farm,park,farm"`);
  });
  it('different dates give different decks', () => {
    expect(buildDeck(dailySeed('2026-12-20'))).not.toEqual(buildDeck(dailySeed('2026-12-21')));
  });
  it('has 27 cards with the configured weights', () => {
    const deck = buildDeck('x', V1_CONFIG);
    expect(deck).toHaveLength(27);
    const count = (t: string) => deck.filter((d) => d === t).length;
    expect([count('house'), count('farm'), count('park'), count('factory'), count('market'), count('well')]).toEqual([6, 5, 5, 4, 4, 3]);
  });
});

describe('daily calendar', () => {
  it('day numbers', () => {
    expect(dayNumber('2026-12-20')).toBe(1);
    expect(dayNumber('2027-01-01')).toBe(13);
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });
  it('UTC key and countdown', () => {
    const d = new Date(Date.UTC(2026, 11, 20, 23, 59, 30));
    expect(utcDateKey(d)).toBe('2026-12-20');
    expect(msUntilNextDaily(d)).toBe(30_000);
  });
});
