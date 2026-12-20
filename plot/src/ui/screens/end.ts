import { BUILDING_TYPES, BUILDINGS } from '../../engine/buildings';
import { costliestMoves } from '../../engine/analysis';
import { dayNumber } from '../../engine/daily';
import type { GameState } from '../../engine/game';
import { cityName } from '../../engine/names';
import { baseScore, scoreGrid } from '../../engine/scoring';
import { shareText } from '../../engine/share';
import { BY_ID } from '../../cosmetics/catalog';
import {
  addToGallery, cityKey, distribution, getGallery, getSelection, isInGallery, makeSavedCity, renameCity, type FinishOutcome,
} from '../../storage/persist';
import { utcDateKey, formatCountdown, msUntilNextDaily } from '../../engine/daily';
import { h, signed, toast } from '../dom';
import { nav, show } from '../nav';
import { shareSheet } from '../share';
import { art, coord, distributionChips, staticBoard } from '../tiles';
import { modeLabel } from './game';
import { configFor } from '../../engine/variants';
import { rewardsBlock } from '../shell';
import { countUp } from '../motion';
import type { ChapterId } from '../../story/types';
import { renamePrompt } from './gallery';

export const siteUrl = () => location.origin + location.pathname;

function end(s: GameState, outcome: FinishOutcome | null) {
  const cfg = configFor(s.loadout);
  const res = scoreGrid(s.grid, cfg);
  const costly = costliestMoves(s, 3, cfg);
  const marks = new Map(costly.map((c, i) => [c.cell, i + 1]));
  const dist = distribution(s.grid);
  let name = outcome?.savedCity?.name ?? cityName(cityKey(s));
  let savedId = outcome?.savedCity?.id ?? getGallery().find((c) => c.mode === s.mode && c.seed === s.seed && c.grid.join() === s.grid.join())?.id ?? null;

  const nameEl = h('h2', { class: 'city-name' }, name);
  const renameBtn = h('button', { class: 'icon-btn small', type: 'button', 'aria-label': 'Rename city', onclick: () =>
    renamePrompt(name, (n) => { name = n; nameEl.textContent = n; if (savedId) renameCity(savedId, n); }) }, '✎');

  // ── notes: streak, unlocks, challenge comparison ──
  const notes: HTMLElement[] = [];
  if (outcome?.streak) {
    const u = outcome.streak;
    notes.push(h('p', { class: 'note' }, `${u.reset ? 'A fresh streak begins: day 1' : `Day ${u.state.current} in a row`}`,
      u.usedFreezes ? ' · a freeze kept it going' : '', u.earnedFreeze ? ' · you earned a freeze' : ''));
  }
  if (outcome?.achievements.length) {
    notes.push(h('div', { class: 'note unlock' },
      h('strong', {}, 'New in your collection'),
      h('ul', {}, ...outcome.achievements.map((a) => h('li', {}, `${a.name}: `, h('span', { class: 'muted' }, BY_ID.get(a.reward)?.name ?? '')))),
      h('button', { class: 'btn ghost small-btn', type: 'button', onclick: () => nav.collection() }, 'Open collection')));
  }
  if (s.mode === 'challenge' && s.challenge?.score != null) {
    const them = s.challenge.score, me = res.total, who = s.challenge.name ?? 'Your friend';
    const verdict = me > them ? 'You built the higher-scoring town!' : me === them ? 'A perfect tie. Neighbours, then.' : `${who}’s town edged it this time.`;
    notes.push(h('div', { class: 'note compare' },
      h('div', { class: 'vs' },
        h('div', {}, h('span', { class: 'vs-num' }, me), h('span', { class: 'muted small' }, 'You')),
        h('span', { class: 'muted' }, 'vs'),
        h('div', {}, h('span', { class: 'vs-num' }, them), h('span', { class: 'muted small' }, who))),
      h('p', {}, verdict),
      h('p', { class: 'muted small' }, `${who}’s score came in the link and is self-reported — Plot has no server to check it.`)));
  }

  // ── breakdown: base points per type vs Well bonuses ──
  const base: Record<string, number> = {};
  for (const t of BUILDING_TYPES) base[t] = 0;
  s.grid.forEach((t, i) => { if (t && t !== 'well') base[t] += baseScore(s.grid, i); });
  const doubledTypes = [...res.doubled.values()].map((i) => s.grid[i]!);
  const bonus = res.byType.well;
  const breakdown = h('table', { class: 'breakdown' },
    h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Building'), h('th', { scope: 'col' }, 'Count'), h('th', { scope: 'col' }, 'Points'))),
    h('tbody', {},
      ...BUILDING_TYPES.filter((t) => dist[t] > 0 && t !== 'well').map((t) =>
        h('tr', { style: `--c:${BUILDINGS[t].color}` }, h('td', {}, art(t, 'row-art'), BUILDINGS[t].name), h('td', {}, dist[t]), h('td', {}, base[t]))),
      dist.well ? h('tr', { style: `--c:${BUILDINGS.well.color}` },
        h('td', {}, art('well', 'row-art'), 'Well bonuses',
          h('span', { class: 'muted small block' }, doubledTypes.length ? 'Doubled: ' + summarize(doubledTypes) : 'No neighbour to double')),
        h('td', {}, dist.well), h('td', {}, bonus)) : null),
    h('tfoot', {}, h('tr', {}, h('td', {}, 'Total'), h('td', {}, 25), h('td', {}, res.total))));

  const costlyList = costly.length
    ? h('ol', { class: 'costly-list' }, ...costly.map((c) => h('li', {},
        h('strong', {}, `Building ${c.moveIndex + 1}: `),
        `${BUILDINGS[c.type].name} at ${coord(c.cell)} gave ${signed(c.actualDelta)}. `,
        `${BUILDINGS[c.best.type].name} at ${coord(c.best.cell)} would have given ${signed(c.best.delta)} `,
        h('span', { class: 'loss' }, `(about ${c.loss} pts)`))))
    : h('p', { class: 'muted' }, 'Every building was the best immediate choice from your hand. Lovely planning.');

  const cardLabel = s.mode === 'daily' && s.date ? `Daily #${dayNumber(s.date)}` : s.mode === 'challenge' ? 'Friend challenge' : s.mode === 'campaign' ? 'Story chapter' : 'Free play';
  const openShare = () => shareSheet(
    { label: cardLabel, name, score: res.total, grid: s.grid, distribution: dist, url: siteUrl() },
    shareText(s, res.total, siteUrl()));

  const saveBtn = s.mode === 'daily' && s.official ? null : h('button', { class: 'btn ghost', type: 'button', onclick: () => {
    if (isInGallery(s)) return toast('Already in your gallery');
    const city = makeSavedCity(s, res.total, utcDateKey(), getSelection().theme, name);
    const dropped = addToGallery(city);
    if (dropped < 0) return toast('Storage is full — delete a few gallery cities first');
    savedId = city.id;
    toast(dropped > 0 ? `Saved. Made room by removing ${dropped} oldest` : 'Saved to your gallery');
    saveBtn!.setAttribute('disabled', '');
    saveBtn!.textContent = '✓ In gallery';
  } }, isInGallery(s) ? '✓ In gallery' : 'Save to gallery');
  if (saveBtn && isInGallery(s)) saveBtn.setAttribute('disabled', '');

  const rematch = () => (s.mode === 'campaign' && s.chapter ? nav.chapterIntro(s.chapter as ChapterId) : s.mode === 'daily' && s.date ? nav.startReplay(s.date)
    : s.mode === 'challenge' && s.challenge ? nav.startChallenge({ v: 1, seed: s.seed, id: s.challenge.id, name: s.challenge.name, score: s.challenge.score })
    : nav.startFree(s.seed));

  const countdown = h('span', { 'data-countdown': '' }, formatCountdown(msUntilNextDaily()));
  show(h('section', { class: 'screen end' },
    h('header', { class: 'bar' },
      s.mode === 'campaign'
        ? h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back to the chapter ending', onclick: () => nav.chapterEnd(s, null) }, '←')
        : h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back to menu', onclick: () => nav.home() }, '←'),
      h('div', { class: 'title-block' }, h('span', { class: 'mini-brand' }, 'PLOT'), h('h1', { class: 'title' }, 'Your city is ready')),
      h('span', { class: 'icon-btn spacer' })),
    h('p', { class: 'muted center small' }, modeLabel(s)),
    h('div', { class: 'name-row' }, nameEl, renameBtn),
    h('div', { class: 'final' }, h('span', { class: 'final-num' }, countUp(res.total)), h('span', { class: 'muted' }, ' pts')),
    ...notes,
    rewardsBlock(outcome?.meta),
    staticBoard(s.grid, { cells: res.cells, marks, framed: true }),
    distributionChips(dist),
    h('div', { class: 'row' },
      h('button', { class: 'btn primary', type: 'button', onclick: openShare }, 'Share city card'),
      h('button', { class: 'btn', type: 'button', onclick: () => nav.sendChallenge(s.seed, res.total) }, 'Challenge a friend')),
    h('div', { class: 'row' },
      saveBtn,
      h('button', { class: 'btn ghost', type: 'button', onclick: rematch }, s.mode === 'daily' ? 'Practice this map' : s.mode === 'campaign' ? 'Replay chapter' : 'Rematch'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.startFree() }, 'New city')),
    h('h2', {}, 'Where the points came from'),
    breakdown,
    h('h2', {}, 'Missed opportunities'),
    h('p', { class: 'muted small' }, 'An estimate: each move is compared with the best immediate placement from your hand at that moment. It’s a one-step greedy check — a benchmark, not a perfect solver — so a “miss” can still have been the right long-term call. Numbered on the map.'),
    costlyList,
    s.mode === 'daily' ? h('p', { class: 'muted small center' }, 'A new little world awaits in ', countdown) : null,
  ), 'end');
}

function summarize(types: string[]): string {
  const c = new Map<string, number>();
  for (const t of types) c.set(t, (c.get(t) ?? 0) + 1);
  return [...c].map(([t, n]) => `${BUILDINGS[t as keyof typeof BUILDINGS].name}${n > 1 ? ` ×${n}` : ''}`).join(', ');
}

nav.end = end;
