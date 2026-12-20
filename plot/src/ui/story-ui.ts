import type { GameState } from '../engine/game';
import { CHAPTER_BY_ID, CHARACTERS } from '../story/content';
import { goalStatus, Session, type GoalStatus, type SpokenLine } from '../story/engine';
import { getCampaign, levels } from '../story/progress';
import type { Chapter, ChapterId, Line } from '../story/types';
import { lineText } from '../story/engine';
import { evaluate } from '../story/objectives';
import { h } from './dom';
import { modal } from './modal';
import { portrait } from './portraits';
import { icon } from './icons';

export const chapterOf = (s: GameState): Chapter | null =>
  s.mode === 'campaign' && s.chapter && s.chapter in CHAPTER_BY_ID ? CHAPTER_BY_ID[s.chapter as ChapterId] : null;

/** A speech line: portrait, name, words. Text only via textContent. */
export function lineEl(who: SpokenLine['who'], text: string, size = 36): HTMLElement {
  return h('div', { class: 'line' }, portrait(who, size),
    h('p', {}, h('strong', {}, CHARACTERS[who].name.split(' ')[0]), ' ', text));
}

export const speak = (line: Line) => lineEl(line.who, lineText(line, levels(getCampaign())));

function goalRow(g: GoalStatus, final: boolean, grid: GameState['grid']): HTMLElement {
  const p = g.progress;
  // `apart` reads 0 both while holding and once broken: a finished-board check tells them apart.
  const isApart = g.objective.spec.kind === 'apart' && !p.done;
  const holding = isApart && evaluate(g.objective.spec, grid, true).done;
  const status = p.done ? '✓' : holding && !final ? '…' : '○';
  const prog = !p.done && p.target > 1 && !g.parts ? h('span', { class: 'goal-prog' }, `${p.value}/${p.target}`) : null;
  const broken = isApart && (final || !holding) ? h('span', { class: 'goal-note' }, final ? 'Not this time.' : 'Not possible this game any more. That’s fine.') : null;
  const pending = isApart && !final && holding ? h('span', { class: 'goal-note' }, 'Holding so far. Checked when the town is finished.') : null;
  return h('li', { class: 'goal' + (p.done ? ' done' : '') },
    h('span', { class: 'goal-mark', 'aria-hidden': 'true' }, status),
    h('div', {},
      h('span', { class: 'goal-label' }, g.objective.label, prog ? ' ' : '', prog),
      g.objective.hint ? h('span', { class: 'goal-hint' }, g.objective.hint) : null,
      broken, pending,
      g.parts ? h('ul', { class: 'goal-parts' }, ...g.parts.map((x) => h('li', { class: x.progress.done ? 'done' : '' },
        h('span', { 'aria-hidden': 'true' }, x.progress.done ? '✓ ' : '○ '), x.objective.label,
        !x.progress.done && x.progress.target > 1 ? h('span', { class: 'goal-prog' }, ` ${x.progress.value}/${x.progress.target}`) : null))) : null),
    h('span', { class: 'sr-only' }, p.done ? ' (done)' : ' (not yet)'));
}
/** The goals list, grouped: main mission, side goals, personal request. */
export function goalsList(c: Chapter, grid: GameState['grid'], final = false): HTMLElement {
  const st = goalStatus(c, grid, final);
  const from = CHARACTERS[c.request.from];
  return h('div', { class: 'goals' },
    h('h3', {}, 'Main mission'), h('ul', { class: 'goal-list' }, goalRow(st[0], final, grid)),
    h('h3', {}, 'Side goals'), h('ul', { class: 'goal-list' }, goalRow(st[1], final, grid), goalRow(st[2], final, grid)),
    h('h3', { class: 'req-head' }, portrait(c.request.from, 24), ` ${from.name.split(' ')[0]}’s request`), h('ul', { class: 'goal-list' }, goalRow(st[3], final, grid)));
}

export const goalsDone = (c: Chapter, grid: GameState['grid']) => goalStatus(c, grid).filter((g) => g.progress.done).length;

/** In-game story controller for a campaign game. */
export function storyHook(s: GameState) {
  const c = chapterOf(s)!;
  const lv = levels(getCampaign());
  const session = Session.resume(c, s.grid, s.moves.length, lv);
  const log: SpokenLine[] = [];
  const btn = h('button', { class: 'btn ghost small-btn goals-btn', type: 'button', 'aria-label': 'Story goals' }, '');
  let grid = s.grid;
  const refresh = () => { btn.replaceChildren(icon('target', 18), h('span', {}, `${goalsDone(c, grid)}/4`)); btn.setAttribute('aria-label', `Story goals: ${goalsDone(c, grid)} of 4 done`); };
  btn.addEventListener('click', () => {
    modal(`${c.town} · goals`, h('div', {},
      goalsList(c, grid),
      log.length ? h('h3', {}, 'Said so far') : null,
      ...log.map((l) => lineEl(l.who, l.text, 28)),
      h('p', { class: 'muted small' }, 'Story goals never change your score; they shape the ending and your friendships.')));
  });
  refresh();
  return {
    chapter: c,
    button: btn,
    /** After a placement: returns a line to show, if any. */
    after(next: GameState): SpokenLine | null {
      grid = next.grid;
      const line = session.step(next.grid, next.moves.length);
      if (line) log.push(line);
      refresh();
      return line;
    },
    sync(next: GameState) { grid = next.grid; refresh(); },
  };
}
