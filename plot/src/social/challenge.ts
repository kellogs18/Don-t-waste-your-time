import { GAME_VERSION, SUPPORTED_VERSIONS } from '../engine/version';
import { hashString } from '../engine/rng';

/**
 * Friend challenge payload, carried in the URL hash (#challenge=…) so it never
 * reaches a server. Everything in it is self-reported and unverifiable.
 */
export interface ChallengePayload {
  /** Rules version the challenge was created under. */
  v: number;
  seed: string;
  /** Short id derived from the seed: identifies "the same challenge" across replies. */
  id: string;
  name?: string;
  msg?: string;
  /** Sender's self-reported score, if they played it first. */
  score?: number;
}

export const LIMITS = { seed: 64, name: 24, msg: 80, raw: 1024, score: 500 };
const SEED_RE = /^[A-Za-z0-9:._-]{1,64}$/;
const ID_RE = /^[a-z0-9]{1,12}$/;

export function challengeId(seed: string): string {
  return hashString('plot-challenge:' + seed).toString(36);
}

/** Strip control chars, collapse whitespace, clamp length. Result is only ever rendered as text. */
export function cleanText(s: unknown, max: number): string | undefined {
  if (typeof s !== 'string') return undefined;
  const t = s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
  return t ? [...t].slice(0, max).join('') : undefined;
}

export function b64urlEncode(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function b64urlDecode(s: string): string {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
  const bin = atob(b64);
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function makeChallenge(seed: string, opts: { name?: string; msg?: string; score?: number } = {}): ChallengePayload {
  const p: ChallengePayload = { v: GAME_VERSION, seed, id: challengeId(seed) };
  const name = cleanText(opts.name, LIMITS.name);
  const msg = cleanText(opts.msg, LIMITS.msg);
  if (name) p.name = name;
  if (msg) p.msg = msg;
  if (opts.score != null && Number.isInteger(opts.score)) p.score = opts.score;
  return p;
}

export function encodeChallenge(p: ChallengePayload): string {
  return b64urlEncode(JSON.stringify(p));
}

export function challengeUrl(base: string, p: ChallengePayload): string {
  return `${base.split('#')[0]}#challenge=${encodeChallenge(p)}`;
}

export type DecodeResult =
  | { ok: true; payload: ChallengePayload }
  | { ok: false; reason: 'malformed' | 'version'; version?: number };

/** Parse and validate untrusted input. Never evaluates anything; unknown keys are dropped. */
export function decodeChallenge(raw: string): DecodeResult {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > LIMITS.raw || !/^[A-Za-z0-9_-]+$/.test(raw)) {
    return { ok: false, reason: 'malformed' };
  }
  let obj: unknown;
  try {
    obj = JSON.parse(b64urlDecode(raw));
  } catch {
    return { ok: false, reason: 'malformed' };
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { ok: false, reason: 'malformed' };
  const o = obj as Record<string, unknown>;
  if (typeof o.v !== 'number' || !Number.isInteger(o.v)) return { ok: false, reason: 'malformed' };
  if (!SUPPORTED_VERSIONS.includes(o.v)) return { ok: false, reason: 'version', version: o.v };
  if (typeof o.seed !== 'string' || !SEED_RE.test(o.seed)) return { ok: false, reason: 'malformed' };
  if (typeof o.id !== 'string' || !ID_RE.test(o.id) || o.id !== challengeId(o.seed)) return { ok: false, reason: 'malformed' };
  const p: ChallengePayload = { v: o.v, seed: o.seed, id: o.id };
  const name = cleanText(o.name, LIMITS.name);
  const msg = cleanText(o.msg, LIMITS.msg);
  if (name) p.name = name;
  if (msg) p.msg = msg;
  if (o.score !== undefined) {
    if (typeof o.score !== 'number' || !Number.isInteger(o.score) || Math.abs(o.score) > LIMITS.score) return { ok: false, reason: 'malformed' };
    p.score = o.score;
  }
  return { ok: true, payload: p };
}

/** Read #challenge=… from a location hash. */
export function challengeFromHash(hash: string): DecodeResult | null {
  const m = /(?:^#|&)challenge=([^&]*)/.exec(hash);
  return m ? decodeChallenge(decodeURIComponent(m[1])) : null;
}
