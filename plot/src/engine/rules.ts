import type { BuildingType } from './buildings';
import { CONFIG, type ScoringConfig } from './config';

const n = (x: number) => (x === 1 ? '1' : String(x));

export function ruleText(t: BuildingType, cfg: ScoringConfig = CONFIG): string {
  const v = cfg.variants?.[t];
  if (v) return v.text;
  switch (t) {
    case 'house':
      return `${n(cfg.house.base)} pt, +${cfg.house.perPark} per adjacent Park, −${cfg.house.perFactory} per adjacent Factory.`;
    case 'farm':
      return `${cfg.farm.perFarm} per other Farm in the same row.`;
    case 'market':
      return `${cfg.market.perType} × the number of different building types next to it.`;
    case 'factory':
      return `Flat ${cfg.factory.flat} pts. Houses next to it lose points.`;
    case 'park':
      return `${cfg.park.perNeighbour} per adjacent non-Park building (max ${cfg.park.max}).`;
    case 'well':
      return `Doubles its highest-scoring neighbour. Each building can only be doubled once; ties go to the first in reading order.`;
  }
}
