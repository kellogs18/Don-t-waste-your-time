import { BUILDINGS, CELLS } from '../engine/buildings';
import { deckRemaining, isOver, place, undo, PLACEMENTS, type GameState } from '../engine/game';
import { ruleText } from '../engine/rules';
import { scoreGrid, totalScore } from '../engine/scoring';
import { dayNumber } from '../engine/daily';
import { h, reducedMotion, signed } from './dom';
import { coord } from './board';
import { getSettings, saveGame, type Slot } from './persist';

export interface GameViewHooks {
  onExit(): void;
  onFinish(s: GameState): void;
  onRules(): void;
  onTutorial?(view: HTMLElement): void;
}

export function gameView(slot: Slot, initial: GameState, hooks: GameViewHooks): HTMLElement {
  let s = initial;
  let selected: number | null = null;
  let hover: number | null = null;
  let armed: number | null = null; // two-tap confirm when hints are off
  let busy = false;
  let justPlaced: number | null = null;
  const hints = getSettings().hints;

  const title =
    s.mode === 'daily' && s.date ? `Daily #${dayNumber(s.date)}${s.official ? '' : ' · replay'}` : 'Free play';

  const scoreEl = h('strong', { class: 'score-num', 'aria-live': 'polite' }, '0');
  const turnEl = h('span', {}, '');
  const deckEl = h('span', {}, '');
  const info = h('p', { class: 'info', 'aria-live': 'polite' }, '');
  const boardWrap = h('div', { class: 'board-wrap' });
  const board = h('div', { class: 'board', role: 'group', 'aria-label': 'City grid, 5 by 5' });
  boardWrap.append(board);
  const handEl = h('div', { class: 'hand', role: 'group', 'aria-label': 'Your hand' });
  const undoBtn = h('button', { class: 'btn ghost small-btn', type: 'button', onclick: doUndo, 'aria-label': 'Undo last move' }, '↶ Undo');

  const tiles: HTMLButtonElement[] = [];
  for (let i = 0; i < CELLS; i++) {
    const b = h('button', { class: 'tile', type: 'button' });
    b.addEventListener('click', () => onTile(i));
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = i; update(); } });
    b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && hover === i) { hover = null; update(); } });
    b.addEventListener('focus', () => { hover = i; update(); });
    b.addEventListener('blur', () => { if (hover === i) { hover = null; update(); } });
    tiles.push(b);
    board.append(b);
  }

  const view = h(
    'section',
    { class: 'screen game' },
    h('header', { class: 'bar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back to menu', onclick: () => hooks.onExit() }, '←'),
      h('h1', { class: 'title' }, title),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Rules', onclick: () => hooks.onRules() }, '?'),
    ),
    h('div', { class: 'scorebar' },
      h('div', { class: 'score' }, h('span', { class: 'muted' }, 'Score '), scoreEl),
      h('div', { class: 'meta' }, turnEl, deckEl),
      undoBtn,
    ),
    boardWrap,
    info,
    handEl,
  );

  function deltas(): number[] | null {
    if (selected == null) return null;
    const type = s.hand[selected];
    const base = totalScore(s.grid);
    const g = s.grid.slice();
    return g.map((c, i) => {
      if (c) return NaN;
      g[i] = type;
      const d = totalScore(g) - base;
      g[i] = null;
      return d;
    });
  }

  function update() {
    const res = scoreGrid(s.grid);
    scoreEl.textContent = String(res.total);
    turnEl.textContent = `Turn ${Math.min(s.moves.length + 1, PLACEMENTS)}/${PLACEMENTS}`;
    deckEl.textContent = `Deck ${deckRemaining(s)}`;
    const ds = deltas();
    const type = selected != null ? s.hand[selected] : null;

    tiles.forEach((b, i) => {
      const t = s.grid[i];
      b.replaceChildren();
      b.className = 'tile' + (justPlaced === i ? ' just-placed' : '');
      b.style.removeProperty('--c');
      if (t) {
        const m = BUILDINGS[t];
        b.classList.add('filled');
        b.style.setProperty('--c', m.color);
        b.append(
          h('span', { class: 'emoji', 'aria-hidden': 'true' }, m.emoji),
          h('span', { class: 'label' }, m.name),
          h('span', { class: 'pts' }, res.cells[i]),
        );
        b.setAttribute('aria-label', `${coord(i)}: ${m.name}, ${res.cells[i]} points`);
      } else {
        const showDelta = ds && type && (hints || hover === i || armed === i);
        if (ds && type) b.classList.add('target');
        if (type && (hover === i || armed === i)) {
          b.classList.add('ghost');
          b.style.setProperty('--c', BUILDINGS[type].color);
          b.append(h('span', { class: 'emoji', 'aria-hidden': 'true' }, BUILDINGS[type].emoji));
        }
        if (showDelta) {
          const d = ds[i];
          b.append(h('span', { class: 'delta ' + (d > 0 ? 'pos' : d < 0 ? 'neg' : 'zero') }, signed(d)));
        }
        if (armed === i) b.classList.add('armed');
        b.setAttribute(
          'aria-label',
          `${coord(i)}: empty` + (ds && type ? `. Placing ${BUILDINGS[type].name} here: ${signed(ds[i])} points` : ''),
        );
      }
    });

    handEl.replaceChildren(
      ...s.hand.map((t, idx) => {
        const m = BUILDINGS[t];
        return h(
          'button',
          {
            class: 'card' + (selected === idx ? ' selected' : ''),
            type: 'button',
            style: `--c:${m.color}`,
            'aria-pressed': selected === idx ? 'true' : 'false',
            'aria-label': `${m.name}. ${ruleText(t)}`,
            onclick: () => select(idx),
          },
          h('span', { class: 'emoji', 'aria-hidden': 'true' }, m.emoji),
          h('span', { class: 'label' }, m.name),
          h('span', { class: 'key', 'aria-hidden': 'true' }, String(idx + 1)),
        );
      }),
    );

    undoBtn.disabled = !s.undoAvailable || busy;

    if (isOver(s)) info.textContent = 'City complete!';
    else if (type && hover != null && !s.grid[hover] && ds) {
      info.textContent = `${BUILDINGS[type].name} at ${coord(hover)}: ${signed(ds[hover])} pts`;
    } else if (type) {
      info.textContent = `${BUILDINGS[type].emoji} ${BUILDINGS[type].name}: ${ruleText(type)}`;
      if (!hints) info.textContent += ' Tap a tile twice to place.';
    } else info.textContent = 'Pick a building from your hand.';
  }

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
      const pts = scoreGrid(s.grid).cells[i];
      info.textContent = `${BUILDINGS[t].emoji} ${BUILDINGS[t].name} at ${coord(i)} is scoring ${pts}. ${ruleText(t)}`;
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
    const before = totalScore(s.grid);
    s = place(s, idx, cell);
    saveGame(slot, s);
    const delta = totalScore(s.grid) - before;
    selected = null;
    armed = null;
    hover = null;
    update();
    animatePlace(cell, delta);
    if (isOver(s)) {
      busy = true;
      update();
      window.setTimeout(() => hooks.onFinish(s), reducedMotion() ? 250 : 900);
    }
  }

  function doUndo() {
    if (!s.undoAvailable || busy) return;
    s = undo(s);
    saveGame(slot, s);
    selected = null;
    armed = null;
    update();
    info.textContent = 'Last move undone. (One undo per move.)';
  }

  function animatePlace(cell: number, delta: number) {
    const tile = tiles[cell];
    justPlaced = cell;
    tile.classList.add('just-placed');
    window.setTimeout(() => { if (justPlaced === cell) justPlaced = null; }, 600);
    const pop = h('div', { class: 'popup ' + (delta > 0 ? 'pos' : delta < 0 ? 'neg' : 'zero'), 'aria-hidden': 'true' }, signed(delta));
    pop.style.left = `${tile.offsetLeft + tile.offsetWidth / 2}px`;
    pop.style.top = `${tile.offsetTop + tile.offsetHeight / 3}px`;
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
  if (hooks.onTutorial) queueMicrotask(() => hooks.onTutorial!(view));
  return view;
}
