import { BUILDING_TYPES, type BuildingType } from './buildings';
import { CONFIG, DECK_SIZE, type ScoringConfig } from './config';
import { rngFromString, shuffle } from './rng';

/**
 * The deck is the weighted multiset (House 6, Farm 5, …, 27 cards total)
 * shuffled by a PRNG seeded from the string. Same seed → same order, always.
 */
export function buildDeck(seed: string, cfg: ScoringConfig = CONFIG): BuildingType[] {
  const cards: BuildingType[] = [];
  for (const t of BUILDING_TYPES) for (let i = 0; i < cfg.deck[t]; i++) cards.push(t);
  if (cards.length !== DECK_SIZE) throw new Error(`Deck must have ${DECK_SIZE} cards, got ${cards.length}`);
  return shuffle(cards, rngFromString('plot-deck:' + seed));
}
