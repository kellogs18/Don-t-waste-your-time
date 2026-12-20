import { BUILDINGS, CELLS } from '../../engine/buildings';
import { dayNumber } from '../../engine/daily';
import { explainPlacement } from '../../engine/explain';
import { deckRemaining, isOver, place, undo, PLACEMENTS, type GameState } from '../../engine/game';
import { ruleText } from '../../engine/rules';
import { scoreGrid, totalScore } from '../../engine/scoring';
import { getSettings, recordFinished, saveGame, clearGame, type Slot } from '../../storage/persist';
import { utcDateKey } from '../../engine/daily';
import { h, reducedMotion, signed } from '../dom';
import { explainText, flavour } from '../explain-text';
import { nav, show } from '../nav';
import { art, coord, fillTile, frame } from '../tiles';
import { tutorial } from './tutorial';
import { chapterOf, lineEl, storyHook } from '../story-ui';
import type { SpokenLine } from '../../story/engine';
import { configFor } from '../../engine/variants';
import { getRanked } from '../../meta/state';
import { weekFromSeed } from '../../meta/weekly';

export function modeLabel(s: GameState): string {
  if (s.mode === 'daily' && s.date) {
    const d = new Date(s.date + 'T00:00:00Z').toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });
    return `Daily #${dayNumber(s.date)} · ${d}${s.official ? '' : ' · practice'}`;
  }
  if (s.mode === 'challenge') return s.challenge?.name ? `Challenge from ${s.challenge.name}` : 'Friend challenge';
  const ch = chapterOf(s);
  if (ch) return `Chapter ${ch.number} · ${ch.town}`;
  if (s.mode === 'ranked') {
    const p = getRanked(utcDateKey()).pending;
    return p && p.matchId === s.matchId ? `Ranked · vs ${p.rival.name}` : 'Ranked duel';
  }
  const wk = weekFromSeed(s.seed);
  if (wk != null && !s.loadout) return `Weekly challenge · week ${wk}`;
  if (s.loadout) return 'Free play · with cards';
  return 'Free play';
}

function progressLine(s: GameState): string {
  const n = s.moves.length;
  if (n === 0) return 'A new little world awaits. Pick a building from your hand.';
  if (n === PLACEMENTS - 1) return 'One more building to go.';
  if (n >= PLACEMENTS) return 'Your city is ready.';
  return 'Your little town is taking shape. Pick a building.';
}

function play(slot: Slot, initial: GameState) {
  let s = initial;
  if (isOver(s)) return s.mode === 'campaign' ? nav.chapterEnd(s, null) : nav.end(s, null);
  const story = chapterOf(s) ? storyHook(s) : null;
  let lastLine: SpokenLine | null = null;
  let selected: number | null = null;
  let hover: number | null = null;
  let armed: number | null = null; // two-tap confirm when hints are off
  let busy = false;
  let justPlaced: number | null = null;
  let lastNote: string | null = null;
  const hints = getSettings().hints;
  // Free play may use card variants; every other mode scores with the base rules.
  const cfg = configFor(s.loadout);

  const scoreEl = h('strong', { class: 'score-num' }, '0');
  const turnEl = h('span', {}, '');
  const deckEl = h('span', {}, '');
  const info = h('p', { class: 'info', 'aria-live': 'polite' }, '');
  const boardWrap = h('div', { class: 'board-wrap' });
  const board = h('div', { class: 'board', role: 'group', 'aria-label': 'Your town, 5 by 5' });
  boardWrap.append(frame(board));
  const handEl = h('div', { class: 'hand', role: 'group', 'aria-label': 'Your hand' });
  const undoBtn = h('button', { class: 'btn ghost small-btn', type: 'button', onclick: doUndo, 'aria-label': 'Undo last move' }, '↶ Undo');

  const tiles: HTMLButtonElement[] = [];
  for (let i = 0; i < CELLS; i++) {
    const b = h('button', { class: 'tile', type: 'button' });
    b.addEventListener('click', () => onTile(i));
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = i; update(); } });
    b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && hover === i) { hover = null; update(); } });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { hover = i; update(); } });
    b.addEventListener('blur', () => { if (hover === i) { hover = null; update(); } });
    tiles.push(b);
    board.append(b);
  }

  const view = h('section', { class: 'screen game' },
    h('header', { class: 'bar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back to menu', onclick: () => nav.home() }, '←'),
      h('div', { class: 'title-block' }, h('span', { class: 'mini-brand' }, 'PLOT'), h('h1', { class: 'title' }, modeLabel(s))),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Rules', onclick: () => nav.rules() }, '?')),
    h('div', { class: 'scorebar' },
      h('div', { class: 'score', 'aria-live': 'polite' }, h('span', { class: 'muted' }, 'Score '), scoreEl),
      h('div', { class: 'meta' }, turnEl, deckEl),
      story?.button ?? null,
      undoBtn),
    boardWrap,
    info,
    handEl);

  function deltas(): number[] | null {
    if (selected == null) return null;
    const type = s.hand[selected];
    const base = totalScore(s.grid, cfg);
    const g = s.grid.slice();
    return g.map((c, i) => {
      if (c) return NaN;
      g[i] = type;
      const d = totalScore(g, cfg) - base;
      g[i] = null;
      return d;
    });
  }

  function update() {
    const res = scoreGrid(s.grid, cfg);
    scoreEl.textContent = String(res.total);
    turnEl.textContent = `Building ${Math.min(s.moves.length + 1, PLACEMENTS)} of ${PLACEMENTS}`;
    deckEl.textContent = `${deckRemaining(s)} cards left`;
    const ds = deltas();
    const type = selected != null ? s.hand[selected] : null;

    tiles.forEach((b, i) => {
      const t = s.grid[i];
      b.replaceChildren();
      b.className = 'tile' + (justPlaced === i ? ' just-placed' : '');
      b.style.removeProperty('--c');
      if (t) {
        fillTile(b, t, res.cells[i]);
        b.setAttribute('aria-label', `${coord(i)}: ${BUILDINGS[t].name}, ${res.cells[i]} points`);
        if (res.doubled.has(i)) b.classList.add('doubling');
        return;
      }
      if (ds && type) {
        b.classList.add('target');
        if (hover === i || armed === i) {
          b.classList.add('ghost');
          b.style.setProperty('--c', BUILDINGS[type].color);
          b.append(art(type));
        }
        if (hints || hover === i || armed === i) {
          const d = ds[i];
          b.append(h('span', { class: 'delta ' + (d > 0 ? 'pos' : d < 0 ? 'neg' : 'zero') }, signed(d)));
        }
        if (armed === i) b.classList.add('armed');
      }
      b.setAttribute('aria-label', `${coord(i)}: empty lot` + (ds && type ? `. ${BUILDINGS[type].name} here: ${signed(ds[i])} points` : ''));
    });

    handEl.replaceChildren(...s.hand.map((t, idx) => {
      const m = BUILDINGS[t];
      return h('button', {
        class: 'card' + (selected === idx ? ' selected' : ''), type: 'button', style: `--c:${m.color}`,
        'aria-pressed': selected === idx ? 'true' : 'false', 'aria-label': `${cfg.variants?.[t]?.name ?? m.name}. ${ruleText(t, cfg)}`,
        onclick: () => select(idx),
      }, art(t), h('span', { class: 'label' }, cfg.variants?.[t]?.name ?? m.name), h('span', { class: 'key', 'aria-hidden': 'true' }, String(idx + 1)));
    }));

    undoBtn.disabled = !s.undoAvailable || busy;

    const focusCell = hover ?? armed;
    if (isOver(s)) info.textContent = story ? 'Your town is ready. Let’s see what it became.' : 'Your city is ready.';
    else if (type && focusCell != null && !s.grid[focusCell]) {
      const e = explainPlacement(s.grid, focusCell, type, cfg);
      info.textContent = `Here: ${signed(e.delta)} — ${explainText(type, e)}` + (armed === focusCell ? '. Tap again to build.' : '');
    } else if (lastLine) {
      const el = lineEl(lastLine.who, lastLine.text, 32);
      el.title = 'Tap to see goals and everything said so far';
      el.addEventListener('click', () => story?.button.click());
      info.replaceChildren(el);
    } else if (type) {
      info.textContent = `${cfg.variants?.[type]?.name ?? m(type)}: ${ruleText(type, cfg)}` + (hints ? '' : ' Tap a lot to preview, tap again to build.');
    } else info.textContent = lastNote ?? progressLine(s);
  }
  const m = (t: keyof typeof BUILDINGS) => BUILDINGS[t].name;

  function select(idx: number) {
    if (busy || idx >= s.hand.length) return;
    selected = selected === idx ? null : idx;
    armed = null;
    update();
  }

  function onTile(i: number) {
    if (busy) return;
    const t = s.grid[i];
    if (t) {
      const pts = scoreGrid(s.grid, cfg).cells[i];
      info.textContent = `${cfg.variants?.[t]?.name ?? BUILDINGS[t].name} at ${coord(i)} scores ${pts}. ${ruleText(t, cfg)}`;
      return;
    }
    if (selected == null) {
      info.textContent = 'Pick a building from your hand first.';
      handEl.classList.remove('nudge');
      void handEl.offsetWidth;
      handEl.classList.add('nudge');
      return;
    }
    if (!hints && armed !== i) { armed = i; update(); return; }
    doPlace(i);
  }

  function doPlace(cell: number) {
    const idx = selected!;
    const type = s.hand[idx];
    const e = explainPlacement(s.grid, cell, type, cfg);
    s = place(s, idx, cell);
    saveGame(slot, s);
    selected = null; armed = null; hover = null;
    const fl = flavour(type, e);
    lastNote = `${signed(e.delta)}: ${explainText(type, e)}.` + (fl ? ` ${fl}` : '') + (s.moves.length === PLACEMENTS - 1 ? ' One more building to go.' : '');
    lastLine = story?.after(s) ?? null;
    justPlaced = cell;
    window.setTimeout(() => { if (justPlaced === cell) justPlaced = null; }, 600);
    update();
    popup(cell, e.delta);
    if (isOver(s)) {
      busy = true;
      update();
      window.setTimeout(() => finish(), reducedMotion() ? 250 : 900);
    }
  }

  function finish() {
    const res = scoreGrid(s.grid, cfg);
    const outcome = recordFinished(s, res, utcDateKey());
    if (slot !== 'daily') clearGame(slot);
    if (s.mode === 'campaign') nav.chapterEnd(s, outcome);
    else if (s.mode === 'ranked' && outcome.meta?.ranked) nav.battleReport(outcome.meta.ranked.matchId, outcome);
    else nav.end(s, outcome);
  }

  function doUndo() {
    if (!s.undoAvailable || busy) return;
    s = undo(s);
    saveGame(slot, s);
    story?.sync(s);
    lastLine = null;
    selected = null; armed = null; lastNote = 'Last building taken back. (One undo per move.)';
    update();
  }

  function popup(cell: number, delta: number) {
    const tile = tiles[cell];
    const pop = h('div', { class: 'popup ' + (delta > 0 ? 'pos' : delta < 0 ? 'neg' : 'zero'), 'aria-hidden': 'true' }, signed(delta));
    const wr = boardWrap.getBoundingClientRect(), tr = tile.getBoundingClientRect();
    pop.style.left = `${tr.left - wr.left + tr.width / 2}px`;
    pop.style.top = `${tr.top - wr.top + tr.height / 3}px`;
    boardWrap.append(pop);
    window.setTimeout(() => pop.remove(), 1100);
  }

  function onKey(e: KeyboardEvent) {
    if (!view.isConnected) { window.removeEventListener('keydown', onKey); return; }
    if (document.querySelector('.modal-backdrop, .tut-card')) return;
    if (e.key >= '1' && e.key <= '3') select(Number(e.key) - 1);
    else if (e.key === 'Escape') { selected = null; armed = null; update(); }
    else if (e.key === 'u' || ((e.ctrlKey || e.metaKey) && e.key === 'z')) { e.preventDefault(); doUndo(); }
  }
  window.addEventListener('keydown', onKey);

  update();
  show(view, 'game');
  if (!getSettings().tutorialSeen) tutorial(view);
}

nav.play = play;
