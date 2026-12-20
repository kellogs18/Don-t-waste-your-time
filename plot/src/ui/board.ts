import { BUILDINGS, CELLS, type Grid } from '../engine/buildings';
import { h } from './dom';

export function coord(i: number): string {
  return `row ${Math.floor(i / 5) + 1}, col ${(i % 5) + 1}`;
}

/** Read-only board, used on the end screen and in the gallery. */
export function staticBoard(grid: Grid, opts: { cells?: number[]; marks?: Map<number, number>; mini?: boolean } = {}) {
  const board = h('div', { class: 'board static' + (opts.mini ? ' mini' : ''), role: 'img', 'aria-label': describeGrid(grid) });
  for (let i = 0; i < CELLS; i++) {
    const t = grid[i];
    const mark = opts.marks?.get(i);
    const tile = h(
      'div',
      { class: 'tile' + (t ? ' filled' : '') + (mark ? ' costly' : ''), style: t ? `--c:${BUILDINGS[t].color}` : undefined },
      t ? h('span', { class: 'emoji', 'aria-hidden': 'true' }, BUILDINGS[t].emoji) : null,
      t && !opts.mini ? h('span', { class: 'label' }, BUILDINGS[t].name) : null,
      t && opts.cells && !opts.mini ? h('span', { class: 'pts' }, opts.cells[i]) : null,
      mark ? h('span', { class: 'mark' }, mark) : null,
    );
    board.append(tile);
  }
  return board;
}

export function describeGrid(grid: Grid): string {
  const rows: string[] = [];
  for (let r = 0; r < 5; r++) {
    rows.push(`Row ${r + 1}: ` + grid.slice(r * 5, r * 5 + 5).map((t) => (t ? BUILDINGS[t].name : 'empty')).join(', '));
  }
  return rows.join('. ');
}
