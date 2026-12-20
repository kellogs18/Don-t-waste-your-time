import type { Grid } from '../engine/buildings';
import { scoreGrid, type ScoreResult } from '../engine/scoring';
import { CHARACTERS, CHAPTERS, FRAGMENTS } from './content';
import { boardFacts, type Fact } from './facts';
import { townIdentity } from './identity';
import { evaluate, type Progress } from './objectives';
import type { Chapter, CharacterId, Identity, Level, Line, Objective, StoryEvent } from './types';

// ── relationships ──
/** Points needed for each level: stranger, acquaintance, friend, close friend, kindred. */
export const LEVEL_AT = [0, 1, 3, 5, 8] as const;

export function levelFor(points: number): Level {
  let l = 0;
  for (let i = 0; i < LEVEL_AT.length; i++) if (points >= LEVEL_AT[i]) l = i;
  return l as Level;
}

/** Every objective in the campaign, by id (mission parts included). */
export const OBJECTIVES: Map<string, Objective> = (() => {
  const m = new Map<string, Objective>();
  const add = (o: Objective) => { m.set(o.id, o); if (o.spec.kind === 'allOf' || o.spec.kind === 'anyOf') o.spec.parts.forEach(add); };
  for (const c of CHAPTERS) [c.mission, ...c.secondary, c.request].forEach(add);
  return m;
})();

/**
 * Relationship points come only from objectives (story goals), never from
 * score. Each objective counts once however many times it's met. Elias also
 * gains a point for each town fully restored.
 */
export function relationshipPoints(objectivesDone: Iterable<string>, restoredCount: number): Record<CharacterId, number> {
  const pts = Object.fromEntries(Object.keys(CHARACTERS).map((k) => [k, 0])) as Record<CharacterId, number>;
  for (const id of new Set(objectivesDone)) {
    const o = OBJECTIVES.get(id);
    for (const [who, n] of Object.entries(o?.pleases ?? {})) pts[who as CharacterId] += n ?? 0;
  }
  pts.elias += restoredCount;
  return pts;
}

export function relationshipLevels(objectivesDone: Iterable<string>, restoredCount: number): Record<CharacterId, Level> {
  const pts = relationshipPoints(objectivesDone, restoredCount);
  return Object.fromEntries(Object.entries(pts).map(([k, v]) => [k, levelFor(v)])) as Record<CharacterId, Level>;
}

/** Text of a line at the speaker's relationship level (highest variant at or below it). */
export function lineText(line: Line, levels: Partial<Record<CharacterId, Level>>): string {
  const lvl = levels[line.who] ?? 0;
  let text = line.text;
  for (let l = 0; l <= lvl; l++) { const v = line.byLevel?.[l as Level]; if (v) text = v; }
  return text;
}

// ── in-game session ──
export interface SpokenLine { id: string; who: CharacterId; text: string; kind: 'objective' | 'milestone' | 'reaction' }

export const chapterObjectives = (c: Chapter): Objective[] => [c.mission, ...c.secondary, c.request];

/**
 * Tracks one playthrough of a chapter and decides what, if anything, a
 * character says after each placement. Each line is spoken at most once,
 * and at most one line is shown per placement (others wait their turn), so
 * the story never chatters over the game.
 */
export class Session {
  readonly fired = new Set<string>();
  private queue: SpokenLine[] = [];

  constructor(readonly chapter: Chapter, private levels: Partial<Record<CharacterId, Level>> = {}) {}

  /** Resuming a saved game: mark what already happened as said, without saying it. */
  static resume(chapter: Chapter, grid: Grid, turn: number, levels: Partial<Record<CharacterId, Level>> = {}): Session {
    const s = new Session(chapter, levels);
    s.collect(grid, turn, scoreGrid(grid));
    s.queue = [];
    return s;
  }

  private say(id: string, line: Line, kind: SpokenLine['kind']) {
    if (this.fired.has(id)) return;
    this.fired.add(id);
    this.queue.push({ id, who: line.who, text: lineText(line, this.levels), kind });
  }

  private collect(grid: Grid, turn: number, res: ScoreResult) {
    const c = this.chapter;
    const objs: Objective[] = [];
    for (const o of chapterObjectives(c)) { if (o.spec.kind === 'allOf') objs.push(...o.spec.parts); objs.push(o); }
    const completedNow = new Set<string>();
    for (const o of objs) {
      if (this.fired.has('obj:' + o.id)) continue;
      if (evaluate(o.spec, grid, false, res).done) {
        completedNow.add(o.id);
        if (o.doneLine) this.say('obj:' + o.id, o.doneLine, 'objective');
        else this.fired.add('obj:' + o.id);
      }
    }
    const milestone = (e: StoryEvent) => {
      const t = e.trigger;
      if (t.on === 'turn') return turn >= t.n;
      if (t.on === 'objective') return this.fired.has('obj:' + t.id);
      return evaluate(t.spec, grid, false, res).done;
    };
    for (const e of c.milestones) if (milestone(e)) this.say(e.id, e.line, 'milestone');
    for (const e of c.reactions) if (milestone(e)) this.say(e.id, e.line, 'reaction');
    return completedNow;
  }

  /** Call after each placement (turn = placements made). Returns at most one line. */
  step(grid: Grid, turn: number, res: ScoreResult = scoreGrid(grid)): SpokenLine | null {
    this.collect(grid, turn, res);
    // Objective news first, then milestones, then neighbourhood reactions.
    const rank = { objective: 0, milestone: 1, reaction: 2 } as const;
    this.queue.sort((a, b) => rank[a.kind] - rank[b.kind]);
    return this.queue.shift() ?? null;
  }

  get pending() { return this.queue.length; }
}

export interface GoalStatus { objective: Objective; role: 'mission' | 'secondary' | 'request'; progress: Progress; parts?: { objective: Objective; progress: Progress }[] }

export function goalStatus(c: Chapter, grid: Grid, isFinal = false): GoalStatus[] {
  const res = scoreGrid(grid);
  const one = (o: Objective, role: GoalStatus['role']): GoalStatus => ({
    objective: o, role, progress: evaluate(o.spec, grid, isFinal, res),
    ...(o.spec.kind === 'allOf' ? { parts: o.spec.parts.map((p) => ({ objective: p, progress: evaluate(p.spec, grid, isFinal, res) })) } : {}),
  });
  return [one(c.mission, 'mission'), one(c.secondary[0], 'secondary'), one(c.secondary[1], 'secondary'), one(c.request, 'request')];
}

// ── ending ──
export interface Ending {
  chapter: Chapter;
  restored: boolean;
  identity: Identity;
  /** Objective ids met on the finished board (parts included). */
  objectivesDone: string[];
  requestDone: boolean;
  secondaryDone: number;
  facts: Fact[];
  /** Ending text, built only from what's true of the board. */
  outcome: string;
  reaction: string;
  requestText: string | null;
  postscript: string;
  fragment: (typeof FRAGMENTS)[keyof typeof FRAGMENTS];
  score: number;
}

export function computeEnding(c: Chapter, grid: Grid): Ending {
  const res = scoreGrid(grid);
  const done: string[] = [];
  for (const g of goalStatus(c, grid, true)) {
    if (g.progress.done) done.push(g.objective.id);
    for (const p of g.parts ?? []) if (p.progress.done) done.push(p.objective.id);
  }
  const restored = done.includes(c.mission.id);
  const requestDone = done.includes(c.request.id);
  const { identity } = townIdentity(grid, res);
  return {
    chapter: c,
    restored,
    identity,
    objectivesDone: done,
    requestDone,
    secondaryDone: c.secondary.filter((o) => done.includes(o.id)).length,
    facts: boardFacts(grid, res).filter((f) => f.id !== 'total').slice(0, 3),
    outcome: restored ? c.endings.restored : c.endings.recovering,
    reaction: c.endings.identity[identity],
    requestText: requestDone ? c.endings.request : null,
    postscript: c.endings.postscript,
    fragment: FRAGMENTS[c.fragment],
    score: res.total,
  };
}
