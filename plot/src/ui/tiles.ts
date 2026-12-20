import { BUILDINGS, CELLS, type BuildingType, type Grid } from '../engine/buildings';
import { getSelection } from '../storage/persist';
import { artById, buildingArt } from './art';
import { h } from './dom';

export function coord(i: number): string {
  return `row ${Math.floor(i / 5) + 1}, col ${(i % 5) + 1}`;
}

export function art(type: BuildingType, cls = 'art'): HTMLElement {
  const el = h('span', { class: cls, 'aria-hidden': 'true' });
  el.innerHTML = buildingArt(type, getSelection().skins[type]); // static, app-authored SVG
  return el;
}

/** Fill a tile element with a building. */
export function fillTile(el: HTMLElement, type: BuildingType, pts?: number, showLabel = true) {
  const m = BUILDINGS[type];
  el.classList.add('filled');
  el.style.setProperty('--c', m.color);
  el.append(art(type));
  if (showLabel) el.append(h('span', { class: 'label' }, m.name));
  if (pts !== undefined) el.append(h('span', { class: 'pts' + (pts < 0 ? ' neg' : '') }, pts));
}

/** Decorative verge above/below the board with the player's chosen decorations. */
export function frame(board: HTMLElement): HTMLElement {
  const decos = getSelection().decorations.filter((d) => d !== 'deco-paths');
  const verge = (flip: boolean) => {
    const row = h('div', { class: 'verge', 'aria-hidden': 'true' });
    if (!decos.length) return row;
    for (let i = 0; i < 7; i++) {
      const id = decos[(i + (flip ? 1 : 0)) % decos.length];
      const s = h('span', { class: 'deco' });
      s.innerHTML = artById(id) ?? '';
      row.append(s);
    }
    return row;
  };
  return h('div', { class: 'town' }, verge(false), board, verge(true));
}

/** Read-only board: end screen, gallery, previews. */
export function staticBoard(grid: Grid, opts: { cells?: number[]; marks?: Map<number, number>; mini?: boolean; framed?: boolean } = {}) {
  const board = h('div', { class: 'board static' + (opts.mini ? ' mini' : ''), role: 'img', 'aria-label': describeGrid(grid) });
  for (let i = 0; i < CELLS; i++) {
    const t = grid[i];
    const tile = h('div', { class: 'tile' });
    if (t) fillTile(tile, t, opts.cells && !opts.mini ? opts.cells[i] : undefined, !opts.mini);
    const mark = opts.marks?.get(i);
    if (mark) { tile.classList.add('costly'); tile.append(h('span', { class: 'mark' }, mark)); }
    board.append(tile);
  }
  return opts.framed ? frame(board) : board;
}

export function describeGrid(grid: Grid): string {
  const rows: string[] = [];
  for (let r = 0; r < 5; r++) rows.push(`Row ${r + 1}: ` + grid.slice(r * 5, r * 5 + 5).map((t) => (t ? BUILDINGS[t].name : 'empty')).join(', '));
  return rows.join('. ');
}

export function distributionChips(dist: Record<BuildingType, number>): HTMLElement {
  return h('div', { class: 'chips' }, ...(Object.keys(dist) as BuildingType[]).filter((t) => dist[t] > 0).map((t) =>
    h('span', { class: 'chip', style: `--c:${BUILDINGS[t].color}`, title: BUILDINGS[t].name }, art(t, 'chip-art'), h('span', {}, `${BUILDINGS[t].name} ×${dist[t]}`))));
}
