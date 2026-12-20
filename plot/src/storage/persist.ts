import { BUILDING_TYPES, type Grid } from '../engine/buildings';
import { dayNumber } from '../engine/daily';
import { isValidState, type GameState } from '../engine/game';
import { cityName } from '../engine/names';
import type { ScoreResult } from '../engine/scoring';
import { GAME_VERSION } from '../engine/version';
import { newlyEarned, type Achievement } from '../cosmetics/achievements';
import { sanitizeSelection, type Selection } from '../cosmetics/catalog';
import { achievementSource, freeSource, ownedSet } from '../cosmetics/entitlements';
import type { DailyResult, Distribution, GameRecord, SavedCity } from './stats';
import { EMPTY_STREAK, recordCompletion, type StreakState, type StreakUpdate } from './streak';
import { load, remove, save } from './store';
import { CHAPTER_BY_ID } from '../story/content';
import { computeEnding, type Ending } from '../story/engine';
import { completedCount, getCampaign, levels, recordChapter, restoredCount, saveCampaign } from '../story/progress';
import type { ChapterId, CharacterId, Level } from '../story/types';
import { onGameFinished, type MetaOutcome } from '../meta/state';
import { weekFromSeed, WEEKLY_TARGET } from '../meta/weekly';
import { CHAPTERS } from '../story/content';

/** Storage namespaces (each its own key). */
export const NS = {
  settings: 'settings',
  save: (slot: Slot) => `save.${slot}`,
  daily: 'daily.results',
  records: 'stats.records',
  streak: 'streak',
  gallery: 'gallery',
  owned: 'cosmetics.owned',
  selected: 'cosmetics.selected',
  achievements: 'achievements',
} as const;

export const GALLERY_LIMIT = 200;
export const RECORDS_LIMIT = 5000;

export type Slot = 'daily' | 'replay' | 'free' | 'challenge' | 'campaign' | 'ranked' | 'weekly';

// ── settings ──
export type TextSize = 'standard' | 'large' | 'larger';
export type MotionPref = 'system' | 'reduce' | 'full';
export interface Settings {
  hints: boolean;
  tutorialSeen: boolean;
  displayName?: string;
  /** Accessibility (all presentation-only). */
  textSize?: TextSize;
  motion?: MotionPref;
  cvAssist?: boolean;
  /** Single-key shortcuts in a game (1–3 pick a card, U undo). Default on. */
  keyShortcuts?: boolean;
  /** First-Visit Cards already dismissed. */
  seenIntro?: string[];
}
export const getSettings = (): Settings => ({ hints: true, tutorialSeen: false, ...load<Partial<Settings>>(NS.settings, {}) });
export const setSettings = (s: Settings) => save(NS.settings, s);

// ── game saves ──
export function loadGame(slot: Slot): GameState | null {
  const s = load<unknown>(NS.save(slot), null);
  return isValidState(s) ? s : null;
}
export const saveGame = (slot: Slot, s: GameState) => save(NS.save(slot), s);
export const clearGame = (slot: Slot) => remove(NS.save(slot));

// ── results / stats ──
export const getRecords = () => load<GameRecord[]>(NS.records, []);
export const getDailyResults = () => load<Record<string, DailyResult>>(NS.daily, {});
export const getStreak = () => load<StreakState>(NS.streak, EMPTY_STREAK);

export function distribution(grid: Grid): Distribution {
  const d = Object.fromEntries(BUILDING_TYPES.map((t) => [t, 0])) as Distribution;
  for (const t of grid) if (t) d[t]++;
  return d;
}

// ── gallery ──
export const getGallery = () => load<SavedCity[]>(NS.gallery, []);

export function cityKey(s: { seed: string; date?: string }) {
  return s.date ? `${s.seed}@${s.date}` : s.seed;
}

export function makeSavedCity(s: GameState, score: number, today: string, theme: string, name?: string): SavedCity {
  const date = s.date ?? today;
  return {
    id: `${s.mode}-${cityKey(s)}-${Date.now().toString(36)}`,
    date,
    seed: s.seed,
    mode: s.mode,
    ...(s.mode === 'daily' && s.date ? { day: dayNumber(s.date) } : {}),
    score,
    grid: s.grid.slice(),
    distribution: distribution(s.grid),
    theme,
    name: name ?? cityName(cityKey(s)),
    version: GAME_VERSION,
  };
}

/**
 * Add a city. Oldest entries are dropped beyond GALLERY_LIMIT, and if storage
 * is full we keep dropping the oldest until it fits. Returns how many were dropped,
 * or -1 if it could not be saved at all.
 */
export function addToGallery(city: SavedCity): number {
  let list = [...getGallery().filter((c) => c.id !== city.id), city];
  let dropped = 0;
  while (list.length > GALLERY_LIMIT) { list.shift(); dropped++; }
  while (!save(NS.gallery, list)) {
    if (list.length <= 1) return -1;
    list.shift();
    dropped++;
  }
  return dropped;
}

export function removeFromGallery(id: string) {
  save(NS.gallery, getGallery().filter((c) => c.id !== id));
}

export function renameCity(id: string, name: string) {
  save(NS.gallery, getGallery().map((c) => (c.id === id ? { ...c, name } : c)));
}

export function isInGallery(s: GameState): boolean {
  const layout = s.grid.join();
  return getGallery().some((c) => c.mode === s.mode && c.seed === s.seed && c.grid.join() === layout);
}

// ── cosmetics ──
export const getEarned = () => load<Record<string, string>>(NS.achievements, {});

export function owned(): Set<string> {
  return ownedSet([freeSource, achievementSource(getEarned())]);
}

export function getSelection(): Selection {
  const own = owned();
  return sanitizeSelection(load<unknown>(NS.selected, null), (id) => own.has(id));
}
export function setSelection(sel: Selection) {
  const own = owned();
  save(NS.selected, sanitizeSelection(sel, (id) => own.has(id)));
}

function syncOwned() {
  const prev = load<Record<string, { source: string; at: string }>>(NS.owned, {});
  const earned = getEarned();
  const next: typeof prev = {};
  for (const id of freeSource.owned()) next[id] = prev[id] ?? { source: 'free', at: '' };
  for (const id of achievementSource(earned).owned()) next[id] = prev[id] ?? { source: 'achievement', at: new Date().toISOString() };
  save(NS.owned, next);
}

// ── finishing a game ──
export interface FinishOutcome {
  streak: StreakUpdate | null;
  achievements: Achievement[];
  savedCity: SavedCity | null;
  dailyResult: DailyResult | null;
  /** Campaign games only. */
  chapter: ChapterOutcome | null;
  /** Rewards, harvest, unlocked cards and (ranked) the duel result. */
  meta: MetaOutcome | null;
}

export interface ChapterOutcome {
  ending: Ending;
  firstCompletion: boolean;
  newlyRestored: boolean;
  levelsBefore: Record<CharacterId, Level>;
  levelsAfter: Record<CharacterId, Level>;
}

export function recordFinished(s: GameState, result: ScoreResult, today: string): FinishOutcome {
  const out: FinishOutcome = { streak: null, achievements: [], savedCity: null, dailyResult: null, chapter: null, meta: null };
  const isOfficialDaily = s.mode === 'daily' && s.official && !!s.date;

  const records = getRecords();
  records.push({ mode: s.mode, date: s.date ?? today, score: result.total, official: isOfficialDaily });
  while (records.length > RECORDS_LIMIT) records.shift();
  save(NS.records, records);

  if (isOfficialDaily && s.date) {
    const results = getDailyResults();
    if (!(s.date in results)) {
      // An official result is written once and never overwritten.
      const dr: DailyResult = {
        date: s.date, day: dayNumber(s.date), seed: s.seed, score: result.total,
        distribution: distribution(s.grid), grid: s.grid.slice(), version: GAME_VERSION, name: cityName(cityKey(s)),
      };
      results[s.date] = dr;
      save(NS.daily, results);
      out.dailyResult = dr;
      const city = makeSavedCity(s, result.total, today, getSelection().theme);
      if (addToGallery(city) >= 0) out.savedCity = city;
      out.streak = recordCompletion(getStreak(), s.date);
      save(NS.streak, out.streak.state);
    }
  }

  if (s.mode === 'campaign' && s.chapter && s.chapter in CHAPTER_BY_ID) {
    // Campaign progress lives in its own namespace; daily results and streaks are never touched.
    const c = CHAPTER_BY_ID[s.chapter as ChapterId];
    const before = getCampaign();
    const ending = computeEnding(c, s.grid);
    const after = recordChapter(before, ending, s.grid, new Date().toISOString());
    saveCampaign(after);
    out.chapter = {
      ending,
      firstCompletion: !before.chapters[c.id],
      newlyRestored: ending.restored && !before.chapters[c.id]?.restored,
      levelsBefore: levels(before),
      levelsAfter: levels(after),
    };
  }

  const all = getRecords();
  const campaign = getCampaign();
  const earned = getEarned();
  out.achievements = newlyEarned({
    citiesCompleted: all.length,
    dailiesCompleted: Object.keys(getDailyResults()).length,
    challengesCompleted: all.filter((r) => r.mode === 'challenge').length,
    bestStreak: getStreak().best,
    chaptersCompleted: completedCount(campaign),
    chaptersRestored: restoredCount(campaign),
    // Casual variant games don't count toward score achievements (different rules).
    last: s.loadout ? undefined : { grid: s.grid, score: result.total },
  }, earned);
  if (out.achievements.length) {
    const at = new Date().toISOString();
    for (const a of out.achievements) earned[a.id] = at;
    save(NS.achievements, earned);
    syncOwned();
  }

  const camp = getCampaign();
  const week = s.mode === 'free' && !s.loadout ? weekFromSeed(s.seed) : null;
  try {
    out.meta = onGameFinished(s, {
      battles: getRecords().length,
      chaptersDone: CHAPTERS.filter((c) => camp.chapters[c.id]?.completed).map((c) => c.id),
      chaptersRestored: CHAPTERS.filter((c) => camp.chapters[c.id]?.restored).map((c) => c.id),
      dailyStreak: getStreak().current,
    }, {
      officialDaily: out.dailyResult?.date,
      challengeId: s.mode === 'challenge' ? s.challenge?.id : undefined,
      chapterId: out.chapter ? s.chapter : undefined,
      chapterFirst: out.chapter?.firstCompletion,
      restoredFirst: out.chapter?.newlyRestored,
      weekly: week != null && result.total >= WEEKLY_TARGET ? week : undefined,
    }, `${today}T${new Date().toISOString().slice(11)}`);
  } catch (e) {
    // Progression must never block finishing a game; the score above is already saved.
    console.warn('Progression update failed', e);
  }
  return out;
}
