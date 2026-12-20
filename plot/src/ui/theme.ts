import type { Selection } from '../cosmetics/catalog';
import { getSelection } from '../storage/persist';

/** Cosmetics are applied purely as presentation (data attributes + CSS). */
export function applyCosmetics(sel: Selection = getSelection()) {
  const d = document.documentElement;
  d.dataset.theme = sel.theme.replace('theme-', '');
  d.dataset.bg = sel.background.replace('bg-', '');
  d.classList.toggle('paths', sel.decorations.includes('deco-paths'));
  const meta = document.querySelector('meta[name="theme-color"]');
  const bg = getComputedStyle(d).getPropertyValue('--bg').trim();
  if (meta && bg) meta.setAttribute('content', bg);
}
