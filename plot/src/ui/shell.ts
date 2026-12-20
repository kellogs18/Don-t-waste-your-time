import { RESOURCES, RESOURCE_META, type Cost, type Resource } from '../meta/economy';
import { icon, leagueMedal, type IconName } from './icons';
import { modal } from './modal';
import { LEAGUES, leagueIndex, leagueProgress } from '../meta/leagues';
import type { MetaOutcome } from '../meta/state';
import { getWallet } from '../meta/state';
import { variantName } from '../engine/variants';
import { h } from './dom';
import { nav } from './nav';
import { getSettings, setSettings } from '../storage/persist';

export type Destination = 'battle' | 'village' | 'campaign' | 'cards' | 'community';
const TABS: { id: Destination; icon: IconName; label: string; go: () => void }[] = [
  { id: 'battle', icon: 'battle', label: 'Battle', go: () => nav.home() },
  { id: 'village', icon: 'village', label: 'Village', go: () => nav.village() },
  { id: 'campaign', icon: 'story', label: 'Story', go: () => nav.valley() },
  { id: 'cards', icon: 'cards', label: 'Cards', go: () => nav.cards() },
  { id: 'community', icon: 'community', label: 'Community', go: () => nav.community() },
];

/** The five main destinations. Hidden during a game so the board has the whole screen. */
export function tabbar(active: Destination): HTMLElement {
  return h('nav', { class: 'tabbar', 'aria-label': 'Main' }, ...TABS.map((t) =>
    h('button', { class: 'tabbar-btn' + (t.id === active ? ' active' : ''), type: 'button', 'aria-current': t.id === active ? 'page' : null, onclick: t.go },
      icon(t.icon, 26, 'tabbar-icon'), h('span', {}, t.label))));
}

export const RESOURCE_ICON: Record<Resource, IconName> = { coins: 'coins', timber: 'timber', stone: 'stone', community: 'community_pts' };

/** Where each resource comes from and what it's for (resource explainer). */
const RESOURCE_HELP: Record<Resource, { from: string; for: string }> = {
  coins: { from: 'Every finished game, more for ranked wins and the daily. Houses, Farms and Markets in your village add more after each game.', for: 'Building and upgrading in your village.' },
  timber: { from: 'Ranked duels, practice and story chapters; Farms, the Workshop and the Waterworks.', for: 'Village buildings and crafting cards at the Workshop.' },
  stone: { from: 'Ranked duels, the daily and story chapters; the Factory and the Waterworks.', for: 'Bigger village buildings and crafting cards.' },
  community: { from: 'The daily, friend challenges, the weekly challenge, Parks, the Library and the Festival Square.', for: 'The Festival Square and other community buildings.' },
};

function resourceHelp() {
  const w = getWallet();
  modal('Your resources', h('div', { class: 'sheet' },
    h('ul', { class: 'res-help' }, ...RESOURCES.map((r) => h('li', {},
      icon(RESOURCE_ICON[r], 28),
      h('div', {}, h('strong', {}, `${RESOURCE_META[r].name}: ${w[r]}`),
        h('span', { class: 'small' }, h('em', {}, 'Earned from: '), RESOURCE_HELP[r].from),
        h('span', { class: 'small muted' }, h('em', {}, 'Used for: '), RESOURCE_HELP[r].for))))),
    h('p', { class: 'muted small' }, 'Resources are only earned by playing. Nothing is for sale, and they never change scores.')));
}

/** Tappable resource bar: shows the wallet; opens the explainer. */
export function resourceBar(): HTMLElement {
  const w = getWallet();
  // Visible numbers stay in the accessible name (voice control); names are screen-reader text.
  return h('button', { class: 'resources', type: 'button', onclick: resourceHelp },
    ...RESOURCES.map((r, i) => h('span', { class: 'res' }, icon(RESOURCE_ICON[r], 18), h('span', { class: 'sr-only' }, `${i ? ', ' : ''}${RESOURCE_META[r].name} `), String(w[r]))),
    h('span', { class: 'sr-only' }, '. What are these for?'));
}

export function costChips(c: Cost, cls = 'cost'): HTMLElement {
  return h('span', { class: cls }, ...RESOURCES.filter((r) => c[r]).map((r) =>
    h('span', { class: 'res' }, icon(RESOURCE_ICON[r], 16), String(c[r]), h('span', { class: 'sr-only' }, ` ${RESOURCE_META[r].name}`))));
}

/** League pill by trophies. */
export function leagueBadge(trophies: number, big = false): HTMLElement {
  return leaguePill(leagueIndex(trophies), big);
}

/** League pill by league index (medal + name). */
export function leaguePill(index: number, big = false): HTMLElement {
  const l = LEAGUES[index];
  return h('span', { class: 'league' + (big ? ' big' : ''), style: `--lc:${l.color}` }, leagueMedal(index, l.color, big ? 20 : 16), l.name);
}

/** Trophy count with the trophy icon. */
export const trophies = (n: number, label = 'trophies') => h('span', { class: 'trophies', role: 'img', 'aria-label': `${n} ${label}` }, icon('trophy', 18), h('span', { 'aria-hidden': 'true' }, String(n)));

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
