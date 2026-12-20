import { BY_ID } from '../../cosmetics/catalog';
import { scoreGrid } from '../../engine/scoring';
import { removeFromGallery, getGallery, renameCity } from '../../storage/persist';
import type { SavedCity } from '../../storage/stats';
import { cleanText } from '../../social/challenge';
import { h } from '../dom';
import { confirmModal, modal } from '../modal';
import { nav, show } from '../nav';
import { shareSheet } from '../share';
import { distributionChips, staticBoard } from '../tiles';
import { siteUrl } from './end';

const label = (c: SavedCity) => (c.mode === 'daily' && c.day ? `Daily #${c.day}` : c.mode === 'challenge' ? 'Friend challenge' : c.mode === 'campaign' ? 'Story chapter' : 'Free play');

export function renamePrompt(current: string, onSave: (name: string) => void) {
  const input = h('input', { type: 'text', maxlength: 32, value: current, 'aria-label': 'City name' }) as HTMLInputElement;
  let close = () => {};
  const save = () => { const n = cleanText(input.value, 32); if (n) onSave(n); close(); };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
  close = modal('Name your city', h('div', { class: 'stack' }, input,
    h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: save }, 'Save name'))));
  input.focus();
  input.select();
}

function openCity(c: SavedCity) {
  const res = scoreGrid(c.grid);
  let close = () => {};
  const nameEl = h('h3', { class: 'city-name' }, c.name);
  close = modal(label(c), h('div', { class: 'stack' },
    h('div', { class: 'name-row' }, nameEl, h('button', { class: 'icon-btn small', type: 'button', 'aria-label': 'Rename city', onclick: () =>
      renamePrompt(c.name, (n) => { renameCity(c.id, n); c.name = n; nameEl.textContent = n; }) }, '✎')),
    h('p', { class: 'center' }, h('span', { class: 'final-num small' }, c.score), ' pts', h('span', { class: 'muted small' }, ` · ${c.date}`)),
    staticBoard(c.grid, { cells: res.cells }),
    distributionChips(c.distribution),
    h('p', { class: 'muted small center' }, `Built with the ${BY_ID.get(c.theme)?.name ?? 'Countryside'} theme`),
    h('div', { class: 'row' },
      h('button', { class: 'btn primary', type: 'button', onclick: () => shareSheet(
        { label: label(c), name: c.name, score: c.score, grid: c.grid, distribution: c.distribution, url: siteUrl() },
        `Plot · ${label(c)} — ${c.name}: ${c.score} pts\n${siteUrl()}`) }, '📤 Share card'),
      h('button', { class: 'btn danger-ghost', type: 'button', onclick: () => confirmModal('Delete this city?',
        `“${c.name}” will be removed from your gallery. Your scores and streak stay as they are.`, 'Delete', () => { removeFromGallery(c.id); close(); gallery(); }, true) }, 'Delete'))));
}

function gallery() {
  const items = getGallery().slice().reverse();
  show(h('section', { class: 'screen gallery' },
    h('header', { class: 'bar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back to menu', onclick: () => nav.home() }, '←'),
      h('h1', { class: 'title' }, 'City gallery'),
      h('span', { class: 'icon-btn spacer' })),
    items.length
      ? h('div', { class: 'gallery-grid' }, ...items.map((c) =>
          h('button', { class: 'thumb', type: 'button', 'aria-label': `${c.name}, ${label(c)}, ${c.score} points`, onclick: () => openCity(c) },
            staticBoard(c.grid, { mini: true }),
            h('span', { class: 'thumb-name' }, c.name),
            h('span', { class: 'thumb-caption' }, `${label(c)} · ${c.score}`))))
      : h('div', { class: 'panel center' }, h('p', {}, 'Your gallery is waiting for its first town.'),
          h('p', { class: 'muted small' }, 'Daily towns are saved automatically. Free play cities can be saved from the results screen.')),
  ), 'gallery');
}

nav.gallery = gallery;
