import type { BuildingType } from '../../engine/buildings';
import type { CharacterId, Line, Objective, Spec } from '../types';

export const NON_PARK: BuildingType[] = ['house', 'farm', 'factory', 'market', 'well'];

export function obj(id: string, label: string, spec: Spec, more: { hint?: string; pleases?: Partial<Record<CharacterId, number>>; done?: Line } = {}): Objective {
  return { id, label, spec, ...(more.hint ? { hint: more.hint } : {}), ...(more.pleases ? { pleases: more.pleases } : {}), ...(more.done ? { doneLine: more.done } : {}) };
}

export const say = (who: CharacterId, text: string, byLevel?: Line['byLevel']): Line => ({ who, text, ...(byLevel ? { byLevel } : {}) });
