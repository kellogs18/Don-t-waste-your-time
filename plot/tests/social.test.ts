import { describe, expect, it } from 'vitest';
import { challengeFromHash, challengeId, challengeUrl, decodeChallenge, encodeChallenge, makeChallenge } from '../src/social/challenge';
import { buildDeck } from '../src/engine/deck';
import { GAME_VERSION } from '../src/engine/version';

const enc = (o: unknown) => Buffer.from(JSON.stringify(o), 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

describe('challenge links', () => {
  it('round-trips and reproduces the same deck', () => {
    const p = makeChallenge('abc123', { name: 'Sam', msg: 'Beat my town 🏡', score: 64 });
    const url = challengeUrl('https://x.test/plot/#old', p);
    expect(url.startsWith('https://x.test/plot/#challenge=')).toBe(true);
    const back = challengeFromHash(new URL(url).hash);
    expect(back).toEqual({ ok: true, payload: p });
    if (back?.ok) expect(buildDeck(back.payload.seed)).toEqual(buildDeck('abc123'));
  });
  it('rejects garbage, wrong types, bad ids and oversized input', () => {
    expect(decodeChallenge('').ok).toBe(false);
    expect(decodeChallenge('!!!').ok).toBe(false);
    expect(decodeChallenge('a'.repeat(5000)).ok).toBe(false);
    expect(decodeChallenge(enc([1, 2])).ok).toBe(false);
    expect(decodeChallenge(enc({ v: GAME_VERSION, seed: 'abc', id: 'wrong' })).ok).toBe(false);
    expect(decodeChallenge(enc({ v: GAME_VERSION, seed: '<script>', id: challengeId('<script>') })).ok).toBe(false);
    expect(decodeChallenge(enc({ v: GAME_VERSION, seed: 'abc', id: challengeId('abc'), score: '9' })).ok).toBe(false);
    expect(decodeChallenge(enc({ v: GAME_VERSION, seed: 'abc', id: challengeId('abc'), score: 1e9 })).ok).toBe(false);
  });
  it('refuses unsupported rules versions with a specific reason', () => {
    expect(decodeChallenge(enc({ v: 999, seed: 'abc', id: challengeId('abc') }))).toEqual({ ok: false, reason: 'version', version: 999 });
  });
  it('cleans names and messages: control chars stripped, length clamped, unknown keys dropped', () => {
    const r = decodeChallenge(enc({ v: GAME_VERSION, seed: 'abc', id: challengeId('abc'), name: ' A\u202eB\n  C '.padEnd(60, 'x'), msg: '<img src=x onerror=alert(1)>', evil: 1 }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.payload.name).toHaveLength(24);
      expect(r.payload.name!.startsWith('AB C')).toBe(true);
      // Kept as inert text; the UI only ever renders it via textContent.
      expect(r.payload.msg).toBe('<img src=x onerror=alert(1)>');
      expect('evil' in r.payload).toBe(false);
    }
  });
  it('encodes unicode safely', () => {
    const p = makeChallenge('s1', { name: 'Zoë 🌻' });
    expect(decodeChallenge(encodeChallenge(p))).toEqual({ ok: true, payload: p });
  });
});
