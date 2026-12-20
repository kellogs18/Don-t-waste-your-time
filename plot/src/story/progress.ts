import { CELLS, BUILDING_TYPES, type Grid } from '../engine/buildings';
import { load, save } from '../storage/store';
import { CHAPTERS, CHAPTER_BY_ID } from './content';
import { relationshipLevels, type Ending } from './engine';
import type { ChapterId, CharacterId, FragmentId, Identity, Level } from './types';

export const CAMPAIGN_NS = 'campaign';

export interface ChapterPlay { score: number; grid: Grid; identity: Identity; restored: boolean; objectives: string[]; at: string }

export interface ChapterRecord {
  plays: number;
  /** Finished at least once (any result): unlocks the next chapter and the fragment. */
  completed: boolean;
  /** Main mission met at least once. */
  restored: boolean;
  /** Union of every objective met in any play. */
  objectivesDone: string[];
  /** The latest play: what the valley map and finale show. */
  last: ChapterPlay;
  best: ChapterPlay;
}

export interface CampaignState {
  v: 1;
  chapters: Partial<Record<ChapterId, ChapterRecord>>;
  finaleSeen: boolean;
}

export const EMPTY_CAMPAIGN: CampaignState = { v: 1, chapters: {}, finaleSeen: false };

const IDENTITIES: Identity[] = ['farming', 'market', 'working', 'garden', 'family', 'crossroads', 'thriving'];
const isGrid = (g: unknown): g is Grid => Array.isArray(g) && g.length === CELLS && g.every((t) => t === null || (BUILDING_TYPES as readonly string[]).includes(t as string));
const isPlay = (p: any): p is ChapterPlay =>
  p && typeof p.score === 'number' && isGrid(p.grid) && IDENTITIES.includes(p.identity) && typeof p.restored === 'boolean' && Array.isArray(p.objectives) && p.objectives.every((x: unknown) => typeof x === 'string');

/** Stored data is validated; anything malformed is dropped rather than trusted. */
export function sanitizeCampaign(raw: unknown): CampaignState {
  const out: CampaignState = { v: 1, chapters: {}, finaleSeen: false };
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as any;
  out.finaleSeen = r.finaleSeen === true;
  for (const c of CHAPTERS) {
    const rec = r.chapters?.[c.id];
    if (!rec || !isPlay(rec.last) || !isPlay(rec.best)) continue;
    out.chapters[c.id] = {
      plays: Number.isInteger(rec.plays) && rec.plays > 0 ? rec.plays : 1,
      completed: true,
      restored: rec.restored === true,
      objectivesDone: Array.isArray(rec.objectivesDone) ? rec.objectivesDone.filter((x: unknown) => typeof x === 'string') : [],
      last: rec.last,
      best: rec.best,
    };
  }
  return out;
}

export const getCampaign = (): CampaignState => sanitizeCampaign(load<unknown>(CAMPAIGN_NS, EMPTY_CAMPAIGN));
export const saveCampaign = (s: CampaignState) => save(CAMPAIGN_NS, s);

/** Pure: the campaign after finishing a chapter. Replays never double count. */
export function recordChapter(state: CampaignState, e: Ending, grid: Grid, at: string): CampaignState {
  const prev = state.chapters[e.chapter.id];
  const play: ChapterPlay = { score: e.score, grid: grid.slice(), identity: e.identity, restored: e.restored, objectives: e.objectivesDone, at };
  return {
    ...state,
    chapters: {
      ...state.chapters,
      [e.chapter.id]: {
        plays: (prev?.plays ?? 0) + 1,
        completed: true,
        restored: (prev?.restored ?? false) || e.restored,
        objectivesDone: [...new Set([...(prev?.objectivesDone ?? []), ...e.objectivesDone])],
        last: play,
        best: !prev || e.score > prev.best.score ? play : prev.best,
      },
    },
  };
}

// ── derived views ──
export function isUnlocked(state: CampaignState, id: ChapterId): boolean {
  const c = CHAPTER_BY_ID[id];
  if (c.number === 1) return true;
  return !!state.chapters[CHAPTERS[c.number - 2].id]?.completed;
}

export const completedCount = (s: CampaignState) => CHAPTERS.filter((c) => s.chapters[c.id]?.completed).length;
export const restoredCount = (s: CampaignState) => CHAPTERS.filter((c) => s.chapters[c.id]?.restored).length;
export const finaleUnlocked = (s: CampaignState) => completedCount(s) === CHAPTERS.length;

/** The next chapter to play: the first unlocked one not yet completed, else null. */
export function nextChapter(s: CampaignState): ChapterId | null {
  return CHAPTERS.find((c) => isUnlocked(s, c.id) && !s.chapters[c.id]?.completed)?.id ?? null;
}

export function fragmentsFound(s: CampaignState): FragmentId[] {
  return CHAPTERS.filter((c) => s.chapters[c.id]?.completed).map((c) => c.fragment);
}

export function allObjectivesDone(s: CampaignState): string[] {
  return CHAPTERS.flatMap((c) => s.chapters[c.id]?.objectivesDone ?? []);
}

export function levels(s: CampaignState): Record<CharacterId, Level> {
  return relationshipLevels(allObjectivesDone(s), restoredCount(s));
}

/** Characters met so far (featured in a played chapter, plus Elias who writes from the start). */
export function charactersMet(s: CampaignState): CharacterId[] {
  const met = new Set<CharacterId>(['elias']);
  for (const c of CHAPTERS) if (s.chapters[c.id]) met.add(c.featured);
  return [...met];
}
