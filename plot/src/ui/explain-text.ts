import { BUILDINGS, type BuildingType } from '../engine/buildings';
import type { PlacementExplanation } from '../engine/explain';
import { signed } from './dom';

/** "Park 3 · Houses +4 · Well bonus +2" — the new building plus every existing building it changed. */
export function explainText(type: BuildingType, e: PlacementExplanation): string {
  const parts = [`${BUILDINGS[type].name} ${type === 'well' ? 'bonus ' : ''}${signed(e.own)}`];
  const by = new Map<string, { n: number; d: number }>();
  for (const c of e.changes) {
    const key = c.type === 'well' ? 'Well bonus' : BUILDINGS[c.type].name;
    const v = by.get(key) ?? { n: 0, d: 0 };
    v.n++; v.d += c.after - c.before;
    by.set(key, v);
  }
  for (const [k, v] of by) if (v.d !== 0) parts.push(`${k}${v.n > 1 && k !== 'Well bonus' ? 's' : ''} ${signed(v.d)}`);
  return parts.join(' · ');
}

const FLAVOUR: Partial<Record<BuildingType, string>> = {
  park: 'A lovely spot for a park.',
  market: 'The market is bustling.',
  farm: 'The fields are filling in.',
  well: 'Fresh water for the neighbours.',
  house: 'A cosy new home.',
};

export function flavour(type: BuildingType, e: PlacementExplanation): string | null {
  return e.delta >= 4 ? FLAVOUR[type] ?? null : null;
}
