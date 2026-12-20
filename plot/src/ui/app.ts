import { BUILDING_TYPES, BUILDINGS } from '../engine/buildings';
import { costliestMoves } from '../engine/analysis';
import { dailySeed, dayNumber, formatCountdown, msUntilNextDaily, utcDateKey } from '../engine/daily';
import { isOver, newGame, PLACEMENTS, type GameState } from '../engine/game';
import { randomSeed } from '../engine/rng';
import { ruleText } from '../engine/rules';
import { scoreGrid } from '../engine/scoring';
import { shareText } from '../engine/share';
import { computeStats, type GalleryEntry } from '../storage/stats';
import { MAX_FREEZES, streakStatus, type StreakUpdate } from '../storage/streak';
import { coord, staticBoard } from './board';
import { clear, h, toast } from './dom';
import { gameView } from './game-view';
import {
  clearGame, getDailyResults, getGallery, getRecords, getSettings, getStreak, loadGame,
  recordFinished, saveGame, setSettings, type Slot,
} from './persist';

const root = document.getElementById('app')!;
let renderedDay = utcDateKey();
let currentScreen: 'home' | 'other' = 'home';

function show(el: HTMLElement, screen: 'home' | 'other' = 'other') {
  currentScreen = screen;
  clear(root);
  root.append(el);
  window.scrollTo(0, 0);
  const focusable = el.querySelector<HTMLElement>('h1, [autofocus]');
  focusable?.setAttribute('tabindex', '-1');
  focusable?.focus({ preventScroll: true });
}

// ───────────────────────── countdown ─────────────────────────
function countdownEl() {
  return h('span', { 'data-countdown': '' }, formatCountdown(msUntilNextDaily()));
}
setInterval(() => {
  const txt = formatCountdown(msUntilNextDaily());
  document.querySelectorAll('[data-countdown]').forEach((e) => (e.textContent = txt));
  const today = utcDateKey();
  if (today !== renderedDay) {
    renderedDay = today;
    if (currentScreen === 'home') home();
  }
}, 1000);

// ───────────────────────── home ─────────────────────────
export function home() {
  const today = utcDateKey();
  renderedDay = today;
  const results = getDailyResults();
  const done = today in results;
  const saved = loadGame('daily');
  const inProgress = saved && saved.date === today && saved.official && !isOver(saved) ? saved : null;
  const st = streakStatus(getStreak(), today);
  const freezes = getStreak().freezes;
  const free = loadGame('free');
  const freeInProgress = free && !isOver(free) ? free : null;

  const dailyBtn = done
    ? h('div', { class: 'row' },
        h('button', { class: 'btn', type: 'button', onclick: () => viewDailyResult() }, 'View result'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => startReplay() }, 'Replay (unofficial)'))
    : h('button', { class: 'btn primary big', type: 'button', onclick: () => startDaily() },
        inProgress ? `Resume · turn ${inProgress.moves.length + 1}/${PLACEMENTS}` : 'Play today’s map');

  const view = h('section', { class: 'screen home' },
    h('div', { class: 'logo', 'aria-hidden': 'true' }, '🏠🌳🏪'),
    h('h1', { class: 'brand' }, 'Plot'),
    h('p', { class: 'tagline' }, 'A tiny city on a 5×5 plot. 25 buildings. Make them like each other.'),

    h('div', { class: 'card-panel' },
      h('div', { class: 'panel-head' },
        h('h2', {}, `Daily #${dayNumber(today)}`),
        h('span', { class: 'streak', title: 'Daily streak and freeze tokens' },
          `🔥 ${st.current}`, h('span', { class: 'sep' }, '·'), `❄️ ${freezes}/${MAX_FREEZES}`)),
      done ? h('p', { class: 'muted' }, `Today’s score: `, h('strong', {}, results[today]), ' pts') : h('p', { class: 'muted' }, 'Same deck for everyone. One scored attempt.'),
      st.freezesAtRisk > 0 && !done
        ? h('p', { class: 'warn' }, `Play today to keep your streak — it will use ${st.freezesAtRisk} freeze token${st.freezesAtRisk > 1 ? 's' : ''}.`)
        : null,
      dailyBtn,
      h('p', { class: 'muted small' }, 'Next map in ', countdownEl()),
    ),

    h('div', { class: 'card-panel' },
      h('h2', {}, 'Free play'),
      h('p', { class: 'muted' }, 'Random deck, unlimited games.'),
      h('div', { class: 'row' },
        freeInProgress ? h('button', { class: 'btn', type: 'button', onclick: () => play('free', freeInProgress) }, `Resume · turn ${freeInProgress.moves.length + 1}`) : null,
        h('button', { class: 'btn' + (freeInProgress ? ' ghost' : ''), type: 'button', onclick: () => startFree() }, 'New city')),
    ),

    h('nav', { class: 'row nav' },
      h('button', { class: 'btn ghost', type: 'button', onclick: () => statsScreen() }, '📊 Stats'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => galleryScreen() }, '🖼️ Gallery'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => rulesModal() }, '? Rules')),
  );
  show(view, 'home');
}

// ───────────────────────── starting games ─────────────────────────
function startDaily() {
  const today = utcDateKey();
  if (today in getDailyResults()) return startReplay();
  const saved = loadGame('daily');
  const s = saved && saved.date === today && saved.official && !isOver(saved)
    ? saved
    : newGame(dailySeed(today), { mode: 'daily', date: today, official: true });
  saveGame('daily', s);
  play('daily', s);
}

function startReplay(date = utcDateKey()) {
  const saved = loadGame('replay');
  const s = saved && saved.date === date && !isOver(saved)
    ? saved
    : newGame(dailySeed(date), { mode: 'daily', date, official: false });
  saveGame('replay', s);
  play('replay', s);
}

function startFree(seed = randomSeed()) {
  const s = newGame(seed, { mode: 'free' });
  saveGame('free', s);
  play('free', s);
}

function play(slot: Slot, s: GameState) {
  if (isOver(s)) return endScreen(s, null);
  const view = gameView(slot, s, {
    onExit: home,
    onRules: rulesModal,
    onFinish: (fin) => {
      const res = scoreGrid(fin.grid);
      const upd = recordFinished(fin, res, utcDateKey());
      if (slot !== 'daily') clearGame(slot);
      endScreen(fin, upd);
    },
    onTutorial: (v) => { if (!getSettings().tutorialSeen) tutorial(v); },
  });
  show(view);
}

function viewDailyResult() {
  const saved = loadGame('daily');
  if (saved && saved.date === utcDateKey() && isOver(saved)) endScreen(saved, null);
  else toast('Result saved in your gallery.'), galleryScreen();
}

// ───────────────────────── end screen ─────────────────────────
function endScreen(s: GameState, upd: StreakUpdate | null) {
  const res = scoreGrid(s.grid);
  const costly = costliestMoves(s);
  const marks = new Map(costly.map((c, i) => [c.cell, i + 1]));
  const counts = Object.fromEntries(BUILDING_TYPES.map((t) => [t, s.grid.filter((g) => g === t).length]));
  const title = s.mode === 'daily' && s.date
    ? `Daily #${dayNumber(s.date)}${s.official ? '' : ' · replay (unofficial)'}`
    : 'Free play';

  const streakNote = upd
    ? h('p', { class: 'streak-note' },
        upd.reset ? `Streak restarted: 🔥 1` : `🔥 Streak ${upd.state.current}`,
        upd.usedFreezes ? ` · used ${upd.usedFreezes} ❄️ freeze` : '',
        upd.earnedFreeze ? ' · earned a ❄️ freeze token!' : '')
    : null;

  const breakdown = h('table', { class: 'breakdown' },
    h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Building'), h('th', { scope: 'col' }, 'Count'), h('th', { scope: 'col' }, 'Points'))),
    h('tbody', {}, ...BUILDING_TYPES.filter((t) => counts[t] > 0).map((t) =>
      h('tr', { style: `--c:${BUILDINGS[t].color}` },
        h('td', {}, h('span', { class: 'swatch', 'aria-hidden': 'true' }), `${BUILDINGS[t].emoji} ${BUILDINGS[t].name}`),
        h('td', {}, counts[t]),
        h('td', {}, res.byType[t])))),
    h('tfoot', {}, h('tr', {}, h('td', {}, 'Total'), h('td', {}, PLACEMENTS), h('td', {}, res.total))),
  );

  const costlyList = costly.length
    ? h('ol', { class: 'costly-list' }, ...costly.map((c) =>
        h('li', {},
          h('strong', {}, `Turn ${c.moveIndex + 1}: `),
          `${BUILDINGS[c.type].emoji} ${BUILDINGS[c.type].name} at ${coord(c.cell)} scored ${c.actualDelta >= 0 ? '+' : ''}${c.actualDelta}. `,
          `${BUILDINGS[c.best.type].emoji} ${BUILDINGS[c.best.type].name} at ${coord(c.best.cell)} would have scored +${c.best.delta} `,
          h('span', { class: 'loss' }, `(−${c.loss})`))))
    : h('p', { class: 'muted' }, 'No costly moves — every placement was the best immediate choice. 👏');

  const url = location.origin + location.pathname;
  const view = h('section', { class: 'screen end' },
    h('header', { class: 'bar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back to menu', onclick: home }, '←'),
      h('h1', { class: 'title' }, title),
      h('span', { class: 'icon-btn spacer' })),
    h('div', { class: 'final' }, h('span', { class: 'final-num' }, res.total), h('span', { class: 'muted' }, ' pts')),
    streakNote,
    staticBoard(s.grid, { cells: res.cells, marks }),
    h('div', { class: 'row' },
      h('button', { class: 'btn primary', type: 'button', onclick: () => share(shareText(s, res.total, url)) }, '📤 Share'),
      h('button', { class: 'btn', type: 'button', onclick: () => (s.mode === 'daily' && s.date ? startReplay(s.date) : startFree(s.seed)) }, '🔁 Rematch'),
      h('button', { class: 'btn', type: 'button', onclick: () => startFree() }, '🎲 Free play')),
    h('h2', {}, 'Breakdown'),
    breakdown,
    h('h2', {}, 'Costliest moves'),
    h('p', { class: 'muted small' }, 'Compared with the best immediate choice from your hand at that moment. Numbered on the grid.'),
    costlyList,
    s.mode === 'daily' ? h('p', { class: 'muted small center' }, 'Next daily map in ', countdownEl()) : null,
  );
  show(view);
}

async function share(text: string) {
  try {
    if (navigator.share) {
      await navigator.share({ text });
      return;
    }
  } catch (e) {
    if ((e as DOMException)?.name === 'AbortError') return;
  }
  try {
    await navigator.clipboard.writeText(text);
    toast('Result copied to clipboard');
  } catch {
    modal('Copy your result', h('textarea', { class: 'share-text', readonly: true, rows: 7, 'aria-label': 'Share text' }, text));
  }
}

// ───────────────────────── stats ─────────────────────────
function statsScreen() {
  const records = getRecords();
  const daily = computeStats(records, (r) => r.mode === 'daily' && r.official);
  const free = computeStats(records, (r) => r.mode === 'free');
  const streak = getStreak();
  const st = streakStatus(streak, utcDateKey());

  const tile = (label: string, value: string | number) => h('div', { class: 'stat' }, h('span', { class: 'stat-num' }, value), h('span', { class: 'stat-label' }, label));
  const histo = (stats: typeof daily) => {
    if (!stats.played) return h('p', { class: 'muted' }, 'No games yet.');
    const max = Math.max(...stats.histogram.map((b) => b.count));
    return h('div', { class: 'histo', role: 'list', 'aria-label': 'Score histogram' },
      ...stats.histogram.map((b) => h('div', { class: 'histo-row', role: 'listitem' },
        h('span', { class: 'histo-label' }, `${b.from}–${b.to}`),
        h('span', { class: 'histo-bar-wrap' }, h('span', { class: 'histo-bar', style: `width:${(b.count / max) * 100}%` })),
        h('span', { class: 'histo-count' }, b.count))));
  };

  show(h('section', { class: 'screen stats' },
    h('header', { class: 'bar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back to menu', onclick: home }, '←'),
      h('h1', { class: 'title' }, 'Stats'),
      h('span', { class: 'icon-btn spacer' })),
    h('h2', {}, 'Daily'),
    h('div', { class: 'stat-grid' },
      tile('Played', daily.played), tile('Best', daily.best), tile('Average', daily.average.toFixed(1)),
      tile('Streak', st.current), tile('Best streak', streak.best), tile('Freezes', `${streak.freezes}/${MAX_FREEZES}`)),
    h('p', { class: 'muted small' }, `Earn a ❄️ freeze every 7-day streak (max ${MAX_FREEZES}). A missed day uses one instead of resetting your streak.`),
    histo(daily),
    h('h2', {}, 'Free play'),
    h('div', { class: 'stat-grid' }, tile('Played', free.played), tile('Best', free.best), tile('Average', free.average.toFixed(1))),
    histo(free),
  ));
}

// ───────────────────────── gallery ─────────────────────────
function galleryScreen() {
  const items = getGallery().slice().reverse();
  show(h('section', { class: 'screen gallery' },
    h('header', { class: 'bar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back to menu', onclick: home }, '←'),
      h('h1', { class: 'title' }, 'City gallery'),
      h('span', { class: 'icon-btn spacer' })),
    items.length
      ? h('div', { class: 'gallery-grid' }, ...items.map((g) =>
          h('button', { class: 'thumb', type: 'button', 'aria-label': `Daily #${g.day}, ${g.score} points`, onclick: () => galleryModal(g) },
            staticBoard(g.grid, { mini: true }),
            h('span', { class: 'thumb-caption' }, `#${g.day} · ${g.score}`))))
      : h('p', { class: 'muted center' }, 'Finish a daily map and your city will appear here.'),
  ));
}

function galleryModal(g: GalleryEntry) {
  const res = scoreGrid(g.grid);
  modal(`Daily #${g.day} · ${g.date}`,
    h('div', {},
      h('p', { class: 'final small-final' }, h('span', { class: 'final-num' }, g.score), ' pts'),
      staticBoard(g.grid, { cells: res.cells }),
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => share(shareText({ grid: g.grid, mode: 'daily', date: g.date, official: true } as GameState, g.score)) }, '📤 Share'))));
}

// ───────────────────────── modal + rules ─────────────────────────
function modal(title: string, body: HTMLElement): () => void {
  const prevFocus = document.activeElement as HTMLElement | null;
  const close = () => { backdrop.remove(); window.removeEventListener('keydown', onKey); prevFocus?.focus?.(); };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  const closeBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close', onclick: close }, '✕');
  const backdrop = h('div', { class: 'modal-backdrop', onclick: (e: Event) => { if (e.target === backdrop) close(); } },
    h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('header', { class: 'bar' }, h('span', { class: 'icon-btn spacer' }), h('h2', { class: 'title' }, title), closeBtn),
      body));
  document.body.append(backdrop);
  window.addEventListener('keydown', onKey);
  closeBtn.focus();
  return close;
}

function rulesModal() {
  const settings = getSettings();
  const hintBox = h('input', { type: 'checkbox', id: 'hints', checked: settings.hints }) as HTMLInputElement;
  hintBox.addEventListener('change', () => {
    setSettings({ ...getSettings(), hints: hintBox.checked });
    toast(hintBox.checked ? 'Point hints on (takes effect next turn view)' : 'Point hints off: tap a tile twice to place');
  });
  let close = () => {};
  close = modal('How to play', h('div', { class: 'rules' },
    h('ul', { class: 'rule-points' },
      h('li', {}, 'Tap a building in your hand, then tap an empty tile. Placements are final — you get one undo of your last move.'),
      h('li', {}, 'After each placement you draw 1 card. 25 placements fill the grid and end the game.'),
      h('li', {}, 'Neighbours are up, down, left and right (no diagonals).'),
      h('li', {}, 'Daily: everyone gets the same deck. One scored attempt per UTC day; replays are unofficial.')),
    h('ul', { class: 'building-rules' }, ...BUILDING_TYPES.map((t) =>
      h('li', { style: `--c:${BUILDINGS[t].color}` },
        h('span', { class: 'rule-icon', 'aria-hidden': 'true' }, BUILDINGS[t].emoji),
        h('span', {}, h('strong', {}, BUILDINGS[t].name), ' — ', ruleText(t))))),
    h('label', { class: 'toggle', for: 'hints' }, hintBox, ' Show points on every tile while a building is selected'),
    h('button', { class: 'btn ghost', type: 'button', onclick: () => {
      setSettings({ ...getSettings(), tutorialSeen: false });
      close();
      toast('Tutorial will show in your next game');
    } }, 'Replay tutorial'),
  ));
}

// ───────────────────────── tutorial ─────────────────────────
function tutorial(view: HTMLElement) {
  const steps = [
    { target: '.hand', text: 'This is your hand of 3 buildings. Tap one to pick it up.' },
    { target: '.board', text: 'Then tap an empty tile to build. The numbers show how many points each spot would add right now.' },
    { target: '.scorebar', text: '25 placements fill the grid. Neighbours matter — tap “?” any time to see every building’s rule. You get one undo.' },
  ];
  let i = 0;
  const textEl = h('p', { id: 'tut-text' });
  const counter = h('span', { class: 'muted small' });
  const next = h('button', { class: 'btn primary', type: 'button' }, 'Next');
  const finish = () => {
    view.querySelectorAll('.tut-focus').forEach((e) => e.classList.remove('tut-focus'));
    overlay.remove();
    card.remove();
    setSettings({ ...getSettings(), tutorialSeen: true });
  };
  const skip = h('button', { class: 'btn ghost', type: 'button', onclick: finish }, 'Skip');
  const overlay = h('div', { class: 'tutorial', 'aria-hidden': 'true' });
  const card = h('div', { class: 'tut-card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tut-text' },
    counter, textEl, h('div', { class: 'row' }, skip, next));
  const render = () => {
    view.querySelectorAll('.tut-focus').forEach((e) => e.classList.remove('tut-focus'));
    const target = view.querySelector<HTMLElement>(steps[i].target);
    target?.classList.add('tut-focus');
    // Keep the card clear of the highlighted element.
    const r = target?.getBoundingClientRect();
    const low = r ? r.top + r.height / 2 > window.innerHeight / 2 : false;
    card.classList.toggle('top', low);
    textEl.textContent = steps[i].text;
    counter.textContent = `${i + 1} / ${steps.length}`;
    next.textContent = i === steps.length - 1 ? 'Let’s build' : 'Next';
  };
  next.addEventListener('click', () => { if (++i >= steps.length) finish(); else render(); });
  document.body.append(overlay, card);
  render();
  next.focus();
}
