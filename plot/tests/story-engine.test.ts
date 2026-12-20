import { beforeEach, describe, expect, it } from 'vitest';
import { buildDeck } from '../src/engine/deck';
import { newGame, place, type GameState } from '../src/engine/game';
import { scoreGrid } from '../src/engine/scoring';
import { dailySeed } from '../src/engine/daily';
import { memoryBackend, setBackend, load } from '../src/storage/store';
import { getDailyResults, getRecords, getStreak, recordFinished } from '../src/storage/persist';
import { CHAPTERS, CHAPTER_BY_ID } from '../src/story/content';
import { chapterObjectives, computeEnding, goalStatus, levelFor, lineText, Session } from '../src/story/engine';
import { boardFacts } from '../src/story/facts';
import { townIdentity } from '../src/story/identity';
import { evaluate } from '../src/story/objectives';
import {
  CAMPAIGN_NS, EMPTY_CAMPAIGN, finaleUnlocked, fragmentsFound, getCampaign, isUnlocked, levels, nextChapter, recordChapter, sanitizeCampaign, saveCampaign,
} from '../src/story/progress';
import { playedCards, solve } from '../src/story/solver';
import type { Spec } from '../src/story/types';
import { g } from './helpers';

const E = '.....';
const empty = g(E + E + E + E + E);

describe('objective evaluation', () => {
  const ev = (spec: Spec, rows: string, final = false) => evaluate(spec, g(rows), final);
  it('touching / hub / touchesAll / variety', () => {
    // Row 1: H P H . .   Row 2: F M X . .
    // Park (r1c2) touches both Houses (and the Market below); Market (r2c2) touches Park, Farm, Factory.
    const b = 'HPH.. FMX.. ..... ..... .....';
    expect(ev({ kind: 'touching', type: 'house', near: ['park'], min: 2 }, b).done).toBe(true);
    expect(ev({ kind: 'touching', type: 'house', near: ['park'], min: 3 }, b)).toMatchObject({ done: false, value: 2, target: 3 });
    expect(ev({ kind: 'hub', type: 'park', near: ['house'], min: 2 }, b).done).toBe(true);
    expect(ev({ kind: 'hub', type: 'park', near: ['house'], min: 3 }, b).value).toBe(2);
    // House r1c3 touches Park and Factory; House r1c1 touches Park and Farm.
    expect(ev({ kind: 'touchesAll', type: 'house', near: ['park', 'factory'] }, b).done).toBe(true);
    expect(ev({ kind: 'touchesAll', type: 'house', near: ['farm', 'factory'] }, b)).toMatchObject({ done: false, value: 1, target: 2 });
    expect(ev({ kind: 'variety', type: 'market', min: 3 }, b).done).toBe(true);
    expect(ev({ kind: 'variety', type: 'market', min: 4 }, b).value).toBe(3);
  });
  it('rows, groups, scoring and points', () => {
    const b = 'FFF.. PPP.. HHHHX ..... .....';
    expect(ev({ kind: 'row', type: 'farm', min: 3 }, b).done).toBe(true);
    expect(ev({ kind: 'rowVariety', min: 3 }, 'HFPX. ..... ..... ..... .....').done).toBe(true);
    expect(ev({ kind: 'rowVariety', min: 5 }, 'HFPX. ..... ..... ..... .....').value).toBe(4);
    expect(ev({ kind: 'group', type: 'park', min: 3 }, b).done).toBe(true);
    expect(ev({ kind: 'group', type: 'park', min: 3 }, 'P.P.P ..... ..... ..... .....').value).toBe(1);
    // Houses under parks score 3; the one next to the factory scores 1 + 2 − 2 = 1.
    expect(ev({ kind: 'scoring', type: 'house', atLeast: 3, min: 3 }, b).done).toBe(true);
    expect(ev({ kind: 'points', types: ['farm'], min: 12 }, b).done).toBe(true);
  });
  it('apart only completes on the finished town, and breaks for good', () => {
    const ok = 'X.H.. ..... ..... ..... .....';
    expect(ev({ kind: 'apart', a: 'house', b: 'factory' }, ok)).toMatchObject({ done: false, finalOnly: true });
    expect(ev({ kind: 'apart', a: 'house', b: 'factory' }, ok, true).done).toBe(true);
    expect(ev({ kind: 'apart', a: 'house', b: 'factory' }, 'XH... ..... ..... ..... .....', true).done).toBe(false);
  });
  it('wells, corners, edges and every-type', () => {
    expect(ev({ kind: 'wellDoubles', targets: ['farm'] }, 'FWF.. ..... ..... ..... .....').done).toBe(true);
    expect(ev({ kind: 'wellDoubles', targets: ['farm'] }, 'FW... ..... ..... ..... .....').done).toBe(false); // lone farm scores 0
    expect(ev({ kind: 'wellBonus', min: 5 }, 'PHP.. .W... ..... ..... .....').done).toBe(true);
    expect(ev({ kind: 'corner', type: 'park' }, '....P ..... ..... ..... .....').done).toBe(true);
    expect(ev({ kind: 'corner', type: 'park' }, '..P.. ..... ..... ..... .....').done).toBe(false);
    expect(ev({ kind: 'edge', type: 'market' }, '..... ..... ....M ..... .....').done).toBe(true);
    expect(ev({ kind: 'edge', type: 'market' }, '..... ..... ..M.. ..... .....').done).toBe(false);
    expect(ev({ kind: 'allTypesScore' }, 'FFHPW XM... ..... ..... .....').done).toBe(true);
    expect(ev({ kind: 'allTypesScore' }, 'FHHPW XM... ..... ..... .....').done).toBe(false); // lone farm
  });
  it('anyOf accepts either alternative', () => {
    const spec: Spec = { kind: 'anyOf', parts: [
      { id: 'a', label: 'a', spec: { kind: 'hub', type: 'market', near: ['house'], min: 3 } },
      { id: 'b', label: 'b', spec: { kind: 'hub', type: 'park', near: ['house'], min: 3 } },
    ] };
    expect(ev(spec, 'HPH.. .H... ..... ..... .....').done).toBe(true);
    expect(ev(spec, 'HMH.. .H... ..... ..... .....').done).toBe(true);
    expect(ev(spec, 'HXH.. .H... ..... ..... .....').done).toBe(false);
  });
});

describe('feasibility on the real decks', () => {
  for (const c of CHAPTERS) {
    it(`${c.town}: every goal can be met together on the chapter map`, () => {
      const grid = solve(playedCards(c.seed), chapterObjectives(c));
      expect(grid, c.id).not.toBeNull();
      const e = computeEnding(c, grid!);
      expect(e.restored).toBe(true);
      expect(e.requestDone).toBe(true);
      expect(e.secondaryDone).toBe(2);
    });
  }
  it('each goal on its own is reachable on any deck (counts never rely on lucky draws)', () => {
    for (let k = 0; k < 15; k++) {
      const cards = buildDeck('any-deck:' + k).slice(0, 25);
      for (const c of CHAPTERS) for (const o of chapterObjectives(c)) {
        expect(solve(cards, [o], { restarts: 3, iterations: 6000 }), `${o.id} on deck ${k}`).not.toBeNull();
      }
    }
  });
});

describe('narrative session', () => {
  const c = CHAPTER_BY_ID.willowbrook;
  it('fires turn milestones once, at their turn', () => {
    const s = new Session(c);
    const grid = empty.slice();
    grid[24] = 'factory';
    const first = s.step(grid, 1);
    expect(first?.id).toBe('wb-m1');
    expect(s.step(grid, 2)).toBeNull();
    expect(s.step(grid, 13)?.id).toBe('wb-m2');
    expect(s.step(grid, 14)).toBeNull();
  });
  it('speaks at most one line per placement and queues the rest', () => {
    const s = new Session(c);
    // A board where several objectives complete at once.
    const grid = g('FFFHP HPHMH .HM.. ..... .....');
    const said: string[] = [];
    for (let t = 1; t <= 8; t++) { const l = s.step(grid, t); if (l) said.push(l.id); }
    expect(said.length).toBeGreaterThan(2);
    expect(new Set(said).size).toBe(said.length);
    expect(said[0].startsWith('obj:')).toBe(true); // objective news comes first
    expect(said).toContain('wb-m3'); // milestone triggered by the gathering place
    expect(said.indexOf('obj:wb-heart')).toBeLessThan(said.indexOf('wb-m3'));
  });
  it('reacts to significant combinations once, and resume does not repeat lines', () => {
    const s = new Session(c);
    const grid = g('HX... ..... ..... ..... .....');
    const said = [s.step(grid, 1), s.step(grid, 2), s.step(grid, 3)].filter(Boolean).map((l) => l!.id);
    expect(said).toEqual(['wb-m1', 'wb-r-noise']);
    const r = Session.resume(c, grid, 2);
    expect(r.step(grid, 3)).toBeNull();
  });
  it('picks dialogue variants by relationship level', () => {
    const l = c.intro[0];
    expect(lineText(l, { clara: 0 })).toBe(l.text);
    expect(lineText(l, { clara: 3 })).toBe(l.byLevel![2]);
    expect(levelFor(0)).toBe(0);
    expect(levelFor(3)).toBe(2);
    expect(levelFor(99)).toBe(4);
  });
});

describe('endings tell the truth', () => {
  const c = CHAPTER_BY_ID.millhaven;
  it('restores only when the main mission is met on the finished town', () => {
    const fail = computeEnding(c, g('HHHHH HHHHH HHHHH HHHHH HHHHH'));
    expect(fail.restored).toBe(false);
    expect(fail.outcome).toBe(c.endings.recovering);
    expect(fail.requestText).toBeNull();
    const grid = solve(playedCards(c.seed), [c.mission])!;
    const ok = computeEnding(c, grid);
    expect(ok.restored).toBe(true);
    expect(ok.outcome).toBe(c.endings.restored);
    expect(ok.objectivesDone).toContain('mh-harvest');
    expect(ok.reaction).toBe(c.endings.identity[ok.identity]);
  });
  it('only states facts the board supports', () => {
    const quiet = boardFacts(g('HHPXX FFFF. ..... ..... .....')).map((f) => f.id);
    expect(quiet).toContain('house-quiet');
    expect(quiet).toContain('farm-row');
    const noisy = boardFacts(g('HXP.. ..... ..... ..... .....')).map((f) => f.id);
    expect(noisy).not.toContain('house-quiet');
    expect(noisy).toContain('house-noisy');
    const f = boardFacts(g('FFFF. ..... ..... ..... .....')).find((x) => x.id === 'farm-row')!;
    expect(f.text).toBe('4 Farms share row 1, worth 24 points of harvest between them.');
  });
  it('names the identity the board actually leans toward', () => {
    expect(townIdentity(g('FFFFF FFFFF FFFFF HHHHH MMMMM')).identity).toBe('farming');
    expect(townIdentity(g('XXXXX XXXXX XXXXX XXXXX XXXXX')).identity).toBe('working');
    expect(townIdentity(g('HPHPH PHPHP HPHPH PHPHP HPHPH')).identity).toMatch(/garden|family/);
  });
  it('goal status reports mission parts for the in-game checklist', () => {
    const st = goalStatus(c, empty);
    expect(st.map((x) => x.role)).toEqual(['mission', 'secondary', 'secondary', 'request']);
    expect(st[0].parts).toHaveLength(2);
  });
});

describe('campaign progress', () => {
  beforeEach(() => setBackend(memoryBackend()));
  const finishChapter = (id: keyof typeof CHAPTER_BY_ID, solveAll = false): GameState => {
    const c = CHAPTER_BY_ID[id];
    let s = newGame(c.seed, { mode: 'campaign', chapter: id });
    const target = solveAll ? solve(playedCards(c.seed), chapterObjectives(c))! : null;
    while (s.moves.length < 25) {
      if (target) {
        // Place each hand card on a free plot the solved layout wants it on.
        let done = false;
        for (let hi = 0; hi < s.hand.length && !done; hi++) {
          const cell = target.findIndex((t, i) => t === s.hand[hi] && s.grid[i] === null);
          if (cell >= 0) { s = place(s, hi, cell); done = true; }
        }
        if (!done) throw new Error('layout not reachable');
      } else s = place(s, 0, s.grid.indexOf(null));
    }
    return s;
  };

  it('unlocks chapters in order on finishing, whatever the result', () => {
    let st = EMPTY_CAMPAIGN;
    expect(isUnlocked(st, 'willowbrook')).toBe(true);
    expect(isUnlocked(st, 'millhaven')).toBe(false);
    expect(nextChapter(st)).toBe('willowbrook');
    for (const c of CHAPTERS) {
      expect(isUnlocked(st, c.id)).toBe(true);
      const s = finishChapter(c.id);
      st = recordChapter(st, computeEnding(c, s.grid), s.grid, 't');
    }
    expect(finaleUnlocked(st)).toBe(true);
    expect(nextChapter(st)).toBeNull();
    expect(fragmentsFound(st)).toEqual(CHAPTERS.map((c) => c.fragment));
  });

  it('a solved layout is reachable through real play, and restores the town', () => {
    const s = finishChapter('bellwater', true);
    const e = computeEnding(CHAPTER_BY_ID.bellwater, s.grid);
    expect(e.restored && e.requestDone && e.secondaryDone === 2).toBe(true);
  });

  it('replays add to what was achieved and never double count', () => {
    const c = CHAPTER_BY_ID.willowbrook;
    const good = finishChapter('willowbrook', true);
    const bad = finishChapter('willowbrook');
    let st = recordChapter(EMPTY_CAMPAIGN, computeEnding(c, good.grid), good.grid, 'a');
    const lv = levels(st);
    st = recordChapter(st, computeEnding(c, bad.grid), bad.grid, 'b');
    st = recordChapter(st, computeEnding(c, good.grid), good.grid, 'c');
    const rec = st.chapters.willowbrook!;
    expect(rec.plays).toBe(3);
    expect(rec.restored).toBe(true);
    expect(new Set(rec.objectivesDone).size).toBe(rec.objectivesDone.length);
    expect(levels(st)).toEqual(lv);
    expect(rec.best.score).toBe(Math.max(scoreGrid(good.grid).total, scoreGrid(bad.grid).total));
    expect(rec.last.at).toBe('c');
  });

  it('relationships follow objectives, not score', () => {
    const c = CHAPTER_BY_ID.willowbrook;
    const s = finishChapter('willowbrook', true);
    const st = recordChapter(EMPTY_CAMPAIGN, computeEnding(c, s.grid), s.grid, 'a');
    // mission 2 + market variety 1 + request 2 = 5 → close friend, independent of points.
    expect(levels(st).clara).toBe(3);
    expect(levels(st).elias).toBeGreaterThanOrEqual(1);
  });

  it('saves, reloads and rejects malformed data', () => {
    const c = CHAPTER_BY_ID.willowbrook;
    const s = finishChapter('willowbrook');
    saveCampaign(recordChapter(EMPTY_CAMPAIGN, computeEnding(c, s.grid), s.grid, 'x'));
    const back = getCampaign();
    expect(back.chapters.willowbrook?.last.grid).toEqual(s.grid);
    expect(isUnlocked(back, 'millhaven')).toBe(true);
    expect(sanitizeCampaign({ chapters: { willowbrook: { last: { score: 'x' } } }, finaleSeen: 'yes' })).toEqual(EMPTY_CAMPAIGN);
    expect(sanitizeCampaign(null)).toEqual(EMPTY_CAMPAIGN);
    expect(sanitizeCampaign({ chapters: { nowhere: back.chapters.willowbrook } }).chapters).toEqual({});
  });

  it('finishing a chapter records campaign progress and never touches the daily or streak', () => {
    const s = finishChapter('willowbrook');
    const out = recordFinished(s, scoreGrid(s.grid), '2027-01-05');
    expect(out.dailyResult).toBeNull();
    expect(out.streak).toBeNull();
    expect(getDailyResults()).toEqual({});
    expect(getStreak().current).toBe(0);
    expect(out.chapter?.firstCompletion).toBe(true);
    expect(getCampaign().chapters.willowbrook?.plays).toBe(1);
    expect(getRecords().at(-1)?.mode).toBe('campaign');
    expect(load(CAMPAIGN_NS, null)).not.toBeNull();
    expect(out.achievements.map((a) => a.id)).toContain('chapter-1');
  });

  it('daily games never touch campaign progress', () => {
    let s = newGame(dailySeed('2027-01-05'), { mode: 'daily', date: '2027-01-05', official: true });
    while (s.moves.length < 25) s = place(s, 0, s.grid.indexOf(null));
    const out = recordFinished(s, scoreGrid(s.grid), '2027-01-05');
    expect(out.chapter).toBeNull();
    expect(getCampaign()).toEqual(EMPTY_CAMPAIGN);
  });

  it('a chapter field is dropped outside campaign mode', () => {
    expect(newGame('x', { mode: 'free', chapter: 'willowbrook' }).chapter).toBeUndefined();
    expect(newGame('x', { mode: 'campaign', chapter: 'willowbrook' }).official).toBe(false);
  });
});
