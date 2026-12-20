import { BUILDINGS, SIZE, type Grid } from './buildings';
import { dayNumber } from './daily';
import type { GameState } from './game';

export function gridEmoji(grid: Grid): string {
  const rows: string[] = [];
  for (let r = 0; r < SIZE; r++) {
    let line = '';
    for (let c = 0; c < SIZE; c++) {
      const t = grid[r * SIZE + c];
      line += t ? BUILDINGS[t].emoji : '⬜';
    }
    rows.push(line);
  }
  return rows.join('\n');
}

export function shareText(s: GameState, score: number, url?: string): string {
  let title: string;
  if (s.mode === 'daily' && s.date) title = `Plot #${dayNumber(s.date)}${s.official ? '' : ' (replay)'}`;
  else if (s.mode === 'challenge') title = 'Plot · friend challenge';
  else if (s.mode === 'campaign') title = 'Plot · story chapter';
  else title = 'Plot · free play';
  return `${title} — ${score} pts\n${gridEmoji(s.grid)}${url ? '\n' + url : ''}`;
}
