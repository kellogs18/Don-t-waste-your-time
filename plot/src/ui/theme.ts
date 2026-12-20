import type { Selection } from '../cosmetics/catalog';
import { getSelection, getSettings } from '../storage/persist';

/** Cosmetics are applied purely as presentation (data attributes + CSS). */
export function applyCosmetics(sel: Selection = getSelection()) {
  applyPrefs();
  const d = document.documentElement;
  d.dataset.theme = sel.theme.replace('theme-', '');
  d.dataset.bg = sel.background.replace('bg-', '');
  d.classList.toggle('paths', sel.decorations.includes('deco-paths'));
  const meta = document.querySelector('meta[name="theme-color"]');
  const bg = getComputedStyle(d).getPropertyValue('--bg').trim();
  if (meta && bg) meta.setAttribute('content', bg);
}

const motionQuery = typeof window !== 'undefined' ? window.matchMedia?.('(prefers-reduced-motion: reduce)') : undefined;

/** Accessibility preferences, applied as attributes on <html>; CSS does the rest. */
export function applyPrefs() {
  const s = getSettings();
  const d = document.documentElement;
  d.dataset.text = s.textSize ?? 'standard';
  const reduce = s.motion === 'reduce' || ((s.motion ?? 'system') === 'system' && !!motionQuery?.matches);
  d.classList.toggle('rm', reduce);
  d.classList.toggle('cv', !!s.cvAssist);
}
motionQuery?.addEventListener?.('change', applyPrefs);
