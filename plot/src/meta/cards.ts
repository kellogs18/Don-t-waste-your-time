import { VARIANTS, VARIANT_BY_ID, isVariantId, sanitizeLoadout, type Loadout, type VariantId } from '../engine/variants';
import { ECONOMY, scale, type Cost } from './economy';

/**
 * Card collection. The six base cards are everyone's from the start and are
 * the only cards in ranked, daily, friend-challenge and story games. Variants
 * are earned by playing (story chapters, league milestones) or crafted at the
 * Workshop, and only change casual free play. None is ever sold.
 */
export type UnlockSource = { kind: 'chapter'; chapter: string } | { kind: 'league'; league: number };

export const CARD_UNLOCKS: Record<VariantId, UnlockSource> = {
  cottage: { kind: 'chapter', chapter: 'willowbrook' },
  'flower-garden': { kind: 'chapter', chapter: 'willowbrook' },
  orchard: { kind: 'chapter', chapter: 'millhaven' },
  bakery: { kind: 'chapter', chapter: 'millhaven' },
  fountain: { kind: 'chapter', chapter: 'bellwater' },
  'botanical-garden': { kind: 'chapter', chapter: 'bellwater' },
  workshop: { kind: 'chapter', chapter: 'ironwood' },
  'artisan-factory': { kind: 'chapter', chapter: 'ironwood' },
  'general-store': { kind: 'chapter', chapter: 'marketcross' },
  'trading-post': { kind: 'chapter', chapter: 'marketcross' },
  vineyard: { kind: 'chapter', chapter: 'fernhill' },
  'community-well': { kind: 'chapter', chapter: 'fernhill' },
  'town-square': { kind: 'chapter', chapter: 'oldstation' },
  'water-tower': { kind: 'chapter', chapter: 'oldstation' },
  townhouse: { kind: 'league', league: 1 },
  greenhouse: { kind: 'league', league: 2 },
  mill: { kind: 'league', league: 3 },
  manor: { kind: 'league', league: 4 },
};

export interface CardState { v: 1; owned: Partial<Record<VariantId, { how: 'chapter' | 'league' | 'craft'; at: string }>>; loadout: Loadout }
export const EMPTY_CARDS: CardState = { v: 1, owned: {}, loadout: {} };

/** Cards newly earned by progress (chapters finished, peak league). Pure. */
export function earnedCards(state: CardState, chaptersDone: string[], peakLeague: number): VariantId[] {
  return VARIANTS.map((v) => v.id).filter((id) => {
    if (state.owned[id]) return false;
    const u = CARD_UNLOCKS[id];
    return u.kind === 'chapter' ? chaptersDone.includes(u.chapter) : peakLeague >= u.league;
  });
}

export function grantCards(state: CardState, ids: VariantId[], how: 'chapter' | 'league' | 'craft', at: string): CardState {
  if (!ids.length) return state;
  const owned = { ...state.owned };
  for (const id of ids) owned[id] ??= { how, at };
  return { ...state, owned };
}

export const craftCost = (workshopLevel: number): Cost => scale(ECONOMY.craft, Math.max(0, 1 - ECONOMY.craftDiscountPerLevel * workshopLevel));

/** Only owned cards can be equipped, one per category. */
export function setLoadout(state: CardState, loadout: Loadout): CardState {
  const clean = sanitizeLoadout(loadout);
  for (const [k, v] of Object.entries(clean)) if (!state.owned[v!]) delete clean[k as keyof Loadout];
  return { ...state, loadout: clean };
}

export function sanitizeCards(raw: unknown): CardState {
  if (!raw || typeof raw !== 'object') return EMPTY_CARDS;
  const r = raw as Partial<CardState>;
  const owned: CardState['owned'] = {};
  for (const [k, v] of Object.entries(r.owned ?? {})) {
    if (isVariantId(k) && v && typeof v === 'object' && ['chapter', 'league', 'craft'].includes((v as { how: string }).how)) owned[k] = { how: (v as { how: 'chapter' }).how, at: String((v as { at: unknown }).at ?? '') };
  }
  return setLoadout({ v: 1, owned, loadout: {} }, sanitizeLoadout(r.loadout));
}

export function unlockText(id: VariantId): string {
  const u = CARD_UNLOCKS[id];
  return u.kind === 'chapter' ? `Finish the story chapter in ${CHAPTER_TOWN[u.chapter]}` : `Reach ${['Wood', 'Stone', 'Bronze', 'Silver', 'Gold', 'Crystal', 'Master'][u.league]} league`;
}
const CHAPTER_TOWN: Record<string, string> = { willowbrook: 'Willowbrook', millhaven: 'Millhaven', bellwater: 'Bellwater', ironwood: 'Ironwood', marketcross: 'Market Cross', fernhill: 'Fernhill', oldstation: 'Old Station' };
export const baseOf = (id: VariantId) => VARIANT_BY_ID[id].base;
