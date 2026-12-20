import { RESOURCES, RESOURCE_META, type Cost } from '../meta/economy';
import { LEAGUES, leagueIndex, leagueProgress } from '../meta/leagues';
import type { MetaOutcome } from '../meta/state';
import { getWallet } from '../meta/state';
import { variantName } from '../engine/variants';
import { h } from './dom';
import { nav } from './nav';
import { getSettings, setSettings } from '../storage/persist';

export type Destination = 'battle' | 'village' | 'campaign' | 'cards' | 'community';
const TABS: { id: Destination; icon: string; label: string; go: () => void }[] = [
  { id: 'battle', icon: '⚔️', label: 'Battle', go: () => nav.home() },
  { id: 'village', icon: '🏡', label: 'Village', go: () => nav.village() },
  { id: 'campaign', icon: '🗺️', label: 'Story', go: () => nav.valley() },
  { id: 'cards', icon: '🃏', label: 'Cards', go: () => nav.cards() },
  { id: 'community', icon: '💛', label: 'Community', go: () => nav.community() },
];

/** The five main destinations. Hidden during a game so the board has the whole screen. */
export function tabbar(active: Destination): HTMLElement {
  return h('nav', { class: 'tabbar', 'aria-label': 'Main' }, ...TABS.map((t) =>
    h('button', { class: 'tabbar-btn' + (t.id === active ? ' active' : ''), type: 'button', 'aria-current': t.id === active ? 'page' : null, onclick: t.go },
      h('span', { class: 'tabbar-icon', 'aria-hidden': 'true' }, t.icon), h('span', {}, t.label))));
}

export function resourceBar(): HTMLElement {
  const w = getWallet();
  return h('div', { class: 'resources', 'aria-label': 'Your resources' }, ...RESOURCES.map((r) =>
    h('span', { class: 'res', title: RESOURCE_META[r].name, 'aria-label': `${RESOURCE_META[r].name}: ${w[r]}` },
      h('span', { 'aria-hidden': 'true' }, RESOURCE_META[r].icon), ' ', String(w[r]))));
}

export function costChips(c: Cost, cls = 'cost'): HTMLElement {
  return h('span', { class: cls }, ...RESOURCES.filter((r) => c[r]).map((r) =>
    h('span', { class: 'res', 'aria-label': `${c[r]} ${RESOURCE_META[r].name}` }, h('span', { 'aria-hidden': 'true' }, RESOURCE_META[r].icon), ` ${c[r]}`)));
}

export function leagueBadge(trophies: number, big = false): HTMLElement {
  const l = LEAGUES[leagueIndex(trophies)];
  return h('span', { class: 'league' + (big ? ' big' : ''), style: `--lc:${l.color}` },
    h('span', { 'aria-hidden': 'true' }, l.icon), ` ${l.name}`);
}

export function leagueMeter(trophies: number): HTMLElement {
  const i = leagueIndex(trophies);
  const next = LEAGUES[i + 1];
  return h('div', { class: 'meter-wrap' },
    h('div', { class: 'meter', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(leagueProgress(trophies) * 100)), 'aria-label': next ? `Progress to ${next.name}` : 'Master league' },
      h('span', { style: `width:${Math.round(leagueProgress(trophies) * 100)}%` })),
    h('span', { class: 'muted small' }, next ? `${next.floor - trophies} to ${next.name}` : 'Top league'));
}

/** "What you earned" block shown after any game. */
export function rewardsBlock(m: MetaOutcome | null | undefined): HTMLElement | null {
  if (!m) return null;
  const rows: HTMLElement[] = [];
  for (const r of [...m.rewards, ...m.seasonRewards]) rows.push(h('li', {}, h('span', {}, r.label), costChips(r.cost)));
  if (Object.keys(m.harvest).length) rows.push(h('li', {}, h('span', {}, 'Village harvest'), costChips(m.harvest)));
  for (const id of m.newCards) rows.push(h('li', { class: 'new-card' }, h('span', {}, `New card: ${variantName(id)}`), h('button', { class: 'link', type: 'button', onclick: () => nav.cards() }, 'see cards')));
  if (!rows.length) return null;
  return h('section', { class: 'rewards' }, h('h3', {}, 'Earned'), h('ul', {}, ...rows));
}

/** First-Visit Card pattern: a one-time, dismissible "what is this?" panel. */
export function firstVisitCard(id: string, title: string, text: string): HTMLElement | null {
  if ((getSettings().seenIntro ?? []).includes(id)) return null;
  const el: HTMLElement = h('section', { class: 'panel first-visit', 'aria-label': title },
    h('h2', {}, title), h('p', {}, text),
    h('button', { class: 'btn small-btn', type: 'button', onclick: () => {
      const s = getSettings();
      setSettings({ ...s, seenIntro: [...new Set([...(s.seenIntro ?? []), id])] });
      // Keep keyboard users in place: focus the next focusable control after the card.
      const next = [...document.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input, [tabindex="0"]')]
        .find((x) => !el.contains(x) && (el.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING));
      el.remove();
      next?.focus();
    } }, 'Got it'));
  return el;
}
