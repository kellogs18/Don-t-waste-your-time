import { cleanText, b64urlDecode, b64urlEncode } from './challenge';
import { BUILDINGS_V, LOT_COUNT, sanitizeVillage, type VillageBuildingId, type VillageState } from '../meta/village';

/**
 * Village visits without a server: the village layout travels in the link
 * (#visit=…). Visitors see a read-only copy. Everything is validated and
 * rendered as data; nothing in a link can run.
 */
export interface VisitPayload { v: 1; name: string; lots: ([VillageBuildingId, number] | 0)[]; peakLeague: number; cards: number; owner?: string }
export const VISIT_LIMIT = 1600;

export function makeVisit(v: VillageState, extra: { peakLeague: number; cards: number; owner?: string }): VisitPayload {
  return {
    v: 1, name: v.name, peakLeague: extra.peakLeague, cards: extra.cards,
    lots: v.lots.map((l) => (l.building ? [l.building, l.level] : 0)),
    ...(extra.owner ? { owner: extra.owner } : {}),
  };
}

export const encodeVisit = (p: VisitPayload) => b64urlEncode(JSON.stringify(p));
export const visitUrl = (base: string, p: VisitPayload) => `${base}#visit=${encodeVisit(p)}`;

export function decodeVisit(raw: string): { village: VillageState; peakLeague: number; cards: number; owner?: string } | null {
  if (typeof raw !== 'string' || raw.length > VISIT_LIMIT || !/^[A-Za-z0-9_-]+$/.test(raw)) return null;
  let data: unknown;
  try { data = JSON.parse(b64urlDecode(raw)); } catch { return null; }
  if (!data || typeof data !== 'object') return null;
  const d = data as Partial<VisitPayload>;
  if (d.v !== 1 || !Array.isArray(d.lots) || d.lots.length !== LOT_COUNT) return null;
  const lots = d.lots.map((x) => (Array.isArray(x) && typeof x[0] === 'string' && x[0] in BUILDINGS_V ? { building: x[0], level: x[1] } : { building: null }));
  const village = sanitizeVillage({ name: cleanText(d.name, 30) ?? 'A village', lots });
  const int = (x: unknown, max: number) => (Number.isInteger(x) ? Math.max(0, Math.min(max, x as number)) : 0);
  return { village, peakLeague: int(d.peakLeague, 6), cards: int(d.cards, 18), owner: cleanText(d.owner, 24) };
}

export function visitFromHash(hash: string) {
  const m = /^#visit=(.+)$/.exec(hash);
  return m ? decodeVisit(m[1]) : null;
}
