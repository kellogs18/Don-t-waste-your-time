import { h } from './dom';
import { icon } from './icons';

/**
 * Collectible Card pattern (design/ux/interaction-patterns.md): one tile used by
 * both Cards (rule variants) and Collection (cosmetics). A list item with an
 * explicit action button, never a whole-card button, so it can hold more than one action.
 */
export interface CollectibleOpts {
  art: HTMLElement;
  name: string;
  tag?: string;
  body?: string;
  note?: string;
  /** Colour bar along the bottom (building colour), optional. */
  color?: string;
  /** Unlock reason when not owned. */
  locked?: string;
  active?: boolean;
  activeLabel?: string;
  action?: { label: string; onclick: () => void; aria?: string };
  /** Extra control shown when locked (e.g. Craft). */
  lockedAction?: HTMLElement | null;
}

export function collectible(o: CollectibleOpts): HTMLElement {
  const state = o.locked
    ? h('div', { class: 'cc-foot' }, h('span', { class: 'cc-lock' }, icon('lock', 15), o.locked), o.lockedAction ?? null)
    : h('div', { class: 'cc-foot' },
        o.active ? h('span', { class: 'cc-state' }, `✓ ${o.activeLabel ?? 'In use'}`) : null,
        o.action ? h('button', { class: 'btn small-btn' + (o.active ? ' ghost' : ''), type: 'button', 'aria-label': o.action.aria ?? null, onclick: o.action.onclick }, o.action.label) : null);
  return h('li', { class: 'collectible' + (o.locked ? ' locked' : '') + (o.active ? ' active' : ''), style: o.color ? `--c:${o.color}` : null },
    h('div', { class: 'cc-art' }, o.art),
    h('strong', { class: 'cc-name' }, o.name),
    o.tag ? h('span', { class: 'cc-tag' }, o.tag) : null,
    o.body ? h('span', { class: 'cc-body' }, o.body) : null,
    o.note ? h('span', { class: 'cc-note' }, o.note) : null,
    state);
}

export const collectibleGrid = (label: string, items: HTMLElement[]) => h('ul', { class: 'collectible-grid', 'aria-label': label }, ...items);
