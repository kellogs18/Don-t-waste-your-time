import { ACHIEVEMENTS } from '../../cosmetics/achievements';
import { BY_ID, CATALOG } from '../../cosmetics/catalog';
import { utcDateKey } from '../../engine/daily';
import { computeStats, type Stats } from '../../storage/stats';
import { MAX_FREEZES, streakStatus } from '../../storage/streak';
import { getDailyResults, getEarned, getRecords, getStreak, owned } from '../../storage/persist';
import { h } from '../dom';
import { nav, show } from '../nav';

const tile = (label: string, value: string | number) =>
  h('div', { class: 'stat' }, h('span', { class: 'stat-num' }, value), h('span', { class: 'stat-label' }, label));

function histo(stats: Stats, label: string) {
  if (!stats.played) return h('p', { class: 'muted small' }, 'Nothing here yet — your first town will show up here.');
  const max = Math.max(...stats.histogram.map((b) => b.count));
  return h('div', { class: 'histo', role: 'list', 'aria-label': label },
    ...stats.histogram.map((b) => h('div', { class: 'histo-row', role: 'listitem', 'aria-label': `${b.from} to ${b.to} points: ${b.count}` },
      h('span', { class: 'histo-label', 'aria-hidden': 'true' }, `${b.from}–${b.to}`),
      h('span', { class: 'histo-bar-wrap', 'aria-hidden': 'true' }, h('span', { class: 'histo-bar', style: `width:${(b.count / max) * 100}%` })),
      h('span', { class: 'histo-count', 'aria-hidden': 'true' }, b.count))));
}

function results() {
  const records = getRecords();
  const dailies = Object.values(getDailyResults()).sort((a, b) => b.date.localeCompare(a.date));
  const daily = computeStats(dailies);
  const free = computeStats(records.filter((r) => r.mode === 'free'));
  const streak = getStreak();
  const st = streakStatus(streak, utcDateKey());
  const earned = getEarned();
  const own = owned();

  show(h('section', { class: 'screen results' },
    h('header', { class: 'bar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back to menu', onclick: () => nav.home() }, '←'),
      h('h1', { class: 'title' }, 'My results'),
      h('span', { class: 'icon-btn spacer' })),
    h('div', { class: 'stat-grid' },
      tile('Cities created', records.length), tile('Dailies done', daily.played), tile('Current streak', st.current),
      tile('Longest streak', streak.best), tile('Best daily', daily.best || '—'), tile('Best free play', free.best || '—')),
    h('h2', {}, 'Daily challenges'),
    h('div', { class: 'stat-grid' },
      tile('Average', daily.played ? daily.average.toFixed(1) : '—'), tile('Median', daily.played ? daily.median : '—'), tile('Freezes', `${streak.freezes}/${MAX_FREEZES}`)),
    h('p', { class: 'muted small' }, `Every 7 days in a row earns a ❄️ freeze (up to ${MAX_FREEZES}). If you miss a day, a freeze quietly covers it.`),
    histo(daily, 'Daily score histogram'),
    dailies.length ? h('ul', { class: 'recent' }, ...dailies.slice(0, 7).map((r) =>
      h('li', {}, h('span', {}, `#${r.day} · ${r.name}`), h('strong', {}, r.score)))) : null,
    h('h2', {}, 'Free play'),
    h('div', { class: 'stat-grid' }, tile('Played', free.played), tile('Average', free.played ? free.average.toFixed(1) : '—'), tile('Best', free.best || '—')),
    histo(free, 'Free play score histogram'),
    h('h2', {}, `Achievements · ${Object.keys(earned).length}/${ACHIEVEMENTS.length}`),
    h('p', { class: 'muted small' }, `Collection: ${CATALOG.filter((c) => own.has(c.id)).length}/${CATALOG.length} items. Achievements only unlock cosmetics — never anything that changes the game.`),
    h('ul', { class: 'achievements' }, ...ACHIEVEMENTS.map((a) => h('li', { class: a.id in earned ? 'earned' : '' },
      h('span', { class: 'ach-icon', 'aria-hidden': 'true' }, a.id in earned ? '✨' : '○'),
      h('span', {}, h('strong', {}, a.name), h('span', { class: 'muted small block' }, `${a.description} → ${BY_ID.get(a.reward)?.name}`)),
      h('span', { class: 'visually-hidden' }, a.id in earned ? 'Earned' : 'Not yet earned')))),
  ), 'results');
}

nav.results = results;
