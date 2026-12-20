import type { BotSkill } from '../engine/bots';
import { hashString, mulberry32 } from '../engine/rng';
import { leagueIndex } from './leagues';

/**
 * Offline ranked rivals are computer players and are always labelled so.
 * Their names are deliberately not human names. Tiers rise with your league
 * (calibrated in BALANCE.md § Ranked rivals).
 */
export const BOT_TIERS: { name: string; skill: BotSkill; blurb: string }[] = [
  { name: 'Sprout', skill: { epsilon: 0.9, plan: false }, blurb: 'Builds mostly at random.' },
  { name: 'Pebble', skill: { epsilon: 0.6, plan: false }, blurb: 'Often finds the obvious move.' },
  { name: 'Copper', skill: { epsilon: 0.4, plan: false }, blurb: 'Takes the best immediate spot more often than not.' },
  { name: 'Silverleaf', skill: { epsilon: 0.2, plan: false }, blurb: 'Usually takes the best immediate spot.' },
  { name: 'Goldfinch', skill: { epsilon: 0.08, plan: false }, blurb: 'Almost always takes the best immediate spot.' },
  { name: 'Quartz', skill: { epsilon: 0.12, plan: true }, blurb: 'Plans a move ahead with the cards in its hand.' },
  { name: 'Grand Orrery', skill: { epsilon: 0, plan: true }, blurb: 'Always plans a move ahead with the cards in its hand.' },
];

const FIRST = ['Clockwork', 'Brass', 'Tin', 'Copper', 'Steam', 'Gear', 'Lantern', 'Pocket', 'Weather', 'Spindle'];
const SECOND = ['Badger', 'Wren', 'Heron', 'Otter', 'Hare', 'Owl', 'Finch', 'Vole', 'Stoat', 'Moth'];

export interface Rival { name: string; tier: number; tierName: string; trophies: number; skill: BotSkill; blurb: string }

export function makeRival(key: string, myTrophies: number): Rival {
  const r = mulberry32(hashString('rival:' + key));
  const trophies = Math.max(0, myTrophies + Math.round((r() - 0.5) * 120));
  const tier = leagueIndex(myTrophies);
  const t = BOT_TIERS[tier];
  const name = `${FIRST[Math.floor(r() * FIRST.length)]} ${SECOND[Math.floor(r() * SECOND.length)]}`;
  return { name, tier, tierName: t.name, trophies, skill: t.skill, blurb: t.blurb };
}
