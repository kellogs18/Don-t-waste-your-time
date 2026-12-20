import type { GameState } from '../engine/game';
import { randomSeed } from '../engine/rng';
import { load, save } from '../storage/store';
import type { VariantId } from '../engine/variants';
import { add, canAfford, ECONOMY, sanitizeWallet, spend, sum, type Cost, type Wallet } from './economy';
import { CARD_UNLOCKS, craftCost, earnedCards, grantCards, sanitizeCards, setLoadout, type CardState } from './cards';
import { finishMatch, rollSeason, sanitizeRanked, startMatch, type MatchSummary, type RankedState } from './ranked';
import { applyHarvest, build, harvest, historyLimit, levelOf, sanitizeVillage, upgrade, type Progress, type VillageBuildingId, type VillageState } from './village';
import type { Rival } from './rivals';

/** Storage namespaces for progression (each its own key, like the rest of the app). */
export const META_NS = {
  wallet: 'meta.wallet',
  village: 'meta.village',
  cards: 'meta.cards',
  ranked: 'meta.ranked',
  claims: 'meta.claims',
} as const;

const newId = () => `p-${randomSeed()}`.toLowerCase().replace(/[^a-z0-9-]/g, '');

export const getWallet = (): Wallet => {
  const raw = load<unknown>(META_NS.wallet, null);
  return raw == null ? { ...ECONOMY.start } : sanitizeWallet(raw);
};
export const setWallet = (w: Wallet) => save(META_NS.wallet, w);
export const getVillage = (): VillageState => sanitizeVillage(load<unknown>(META_NS.village, null));
export const setVillage = (v: VillageState) => save(META_NS.village, v);
export const getCards = (): CardState => sanitizeCards(load<unknown>(META_NS.cards, null));
export const setCards = (c: CardState) => save(META_NS.cards, c);
/** Reading never writes: a fresh ladder (and its player id) is only stored once a duel starts. */
export const getRanked = (today: string): RankedState => sanitizeRanked(load<unknown>(META_NS.ranked, null), today, newId);
export const setRanked = (r: RankedState) => save(META_NS.ranked, r);
const getClaims = () => load<Record<string, string>>(META_NS.claims, {});

export interface Reward { label: string; cost: Cost }

/** Grants a reward once per key, ever. Returns whether it was new. */
export function claim(key: string, label: string, cost: Cost, at: string, into: Reward[]): boolean {
  const claims = getClaims();
  if (key in claims) return false;
  claims[key] = at;
  save(META_NS.claims, claims);
  setWallet(add(getWallet(), cost));
  into.push({ label, cost });
  return true;
}
export const isClaimed = (key: string) => key in getClaims();

/** Facts from the rest of the game that unlock things (passed in, so meta stays independent). */
export interface GameFacts { battles: number; chaptersDone: string[]; chaptersRestored: string[]; dailyStreak: number }

export const progressOf = (f: GameFacts, r: RankedState): Progress => ({ battles: f.battles, chaptersDone: f.chaptersDone, peakLeague: r.peakLeague });

export interface MetaOutcome {
  rewards: Reward[];
  harvest: Cost;
  newCards: VariantId[];
  ranked: MatchSummary | null;
  seasonRewards: Reward[];
}

/** Cards earned from progress; call after anything that can unlock them. */
export function syncCards(f: GameFacts, at: string): VariantId[] {
  const cards = getCards();
  const r = getRanked(at.slice(0, 10));
  const ids = earnedCards(cards, f.chaptersDone, r.peakLeague);
  let next = cards;
  for (const id of ids) next = grantCards(next, [id], CARD_UNLOCKS[id].kind, at);
  if (ids.length) setCards(next);
  return ids;
}

/** Season rollover: call on app start and before ranked play. */
export function syncSeason(today: string, at: string): Reward[] {
  const out: Reward[] = [];
  const { state, ended } = rollSeason(getRanked(today), today);
  if (ended.length) {
    setRanked(state);
    for (const e of ended) claim(`season:${e.season}`, `Season ${e.season} reward`, ECONOMY.seasonByLeague[e.peakLeague], at, out);
  }
  return out;
}

/**
 * The single after-game hook. Every finished game harvests the village;
 * first-time events pay out once. Ranked games also resolve the duel.
 */
export function onGameFinished(s: GameState, f: GameFacts, extra: { officialDaily?: string; challengeId?: string; chapterId?: string; chapterFirst?: boolean; restoredFirst?: boolean; weekly?: number }, at: string): MetaOutcome {
  const today = at.slice(0, 10);
  const out: MetaOutcome = { rewards: [], harvest: {}, newCards: [], ranked: null, seasonRewards: syncSeason(today, at) };

  if (s.mode === 'ranked') {
    const r = getRanked(today);
    const { state, summary } = finishMatch(r, s, at, historyLimit(getVillage()));
    setRanked(state);
    out.ranked = summary;
    const key = `ranked:${summary.matchId}`;
    const cost = summary.outcome === 'win' ? ECONOMY.rewards.rankedWin : summary.outcome === 'draw' ? ECONOMY.rewards.rankedDraw : ECONOMY.rewards.rankedLoss;
    claim(key, summary.outcome === 'win' ? 'Victory' : summary.outcome === 'draw' ? 'Draw' : 'Good game', cost, at, out.rewards);
  } else if (s.mode === 'free' || (s.mode === 'daily' && !s.official)) {
    out.rewards.push({ label: 'Practice', cost: ECONOMY.rewards.casual });
    setWallet(add(getWallet(), ECONOMY.rewards.casual));
  }
  if (extra.officialDaily) {
    claim(`daily:${extra.officialDaily}`, 'Daily challenge', ECONOMY.rewards.dailyFirst, at, out.rewards);
    if (f.dailyStreak > 0 && f.dailyStreak % 7 === 0) claim(`daily-streak:${extra.officialDaily}`, `${f.dailyStreak}-day streak`, ECONOMY.rewards.dailyStreakWeek, at, out.rewards);
  }
  if (extra.challengeId) claim(`challenge:${extra.challengeId}`, 'Friend challenge', ECONOMY.rewards.friendChallenge, at, out.rewards);
  if (extra.weekly != null) claim(`weekly:${extra.weekly}`, 'Weekly challenge', ECONOMY.rewards.weeklyChallenge, at, out.rewards);
  if (extra.chapterId && extra.chapterFirst) claim(`chapter:${extra.chapterId}`, 'Story chapter', ECONOMY.rewards.chapterFirst, at, out.rewards);
  if (extra.chapterId && extra.restoredFirst) claim(`restored:${extra.chapterId}`, 'Town restored', ECONOMY.rewards.chapterRestoredFirst, at, out.rewards);

  out.harvest = harvest(getVillage());
  setWallet(applyHarvest(getVillage(), getWallet()));
  out.newCards = syncCards(f, at);
  return out;
}

// ── player actions ──
export function doBuild(f: GameFacts, lot: number, id: VillageBuildingId, today: string) {
  const r = build(getVillage(), progressOf(f, getRanked(today)), getWallet(), lot, id);
  setVillage(r.village); setWallet(r.wallet);
}
export function doUpgrade(lot: number) {
  const r = upgrade(getVillage(), getWallet(), lot);
  setVillage(r.village); setWallet(r.wallet);
}
export function doCraft(id: VariantId, at: string): boolean {
  const lvl = levelOf(getVillage(), 'workshop');
  const cards = getCards();
  if (lvl < 1 || cards.owned[id]) return false;
  const cost = craftCost(lvl);
  const w = getWallet();
  if (!canAfford(w, cost)) return false;
  setWallet(spend(w, cost));
  setCards(grantCards(cards, [id], 'craft', at));
  return true;
}
export const doSetLoadout = (l: CardState['loadout']) => setCards(setLoadout(getCards(), l));

export function beginRanked(today: string, rematch?: Rival): RankedState {
  const r = getRanked(today);
  if (r.pending) return r; // an unfinished match must be finished first (no rerolling a bad hand)
  const next = startMatch(r, today, rematch);
  setRanked(next);
  return next;
}

export const totalOf = (rs: Reward[]) => sum(...rs.map((r) => r.cost));
