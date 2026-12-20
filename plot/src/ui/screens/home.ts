import { dailySeed, dayNumber, formatCountdown, msUntilNextDaily, utcDateKey } from '../../engine/daily';
import { isOver, newGame, PLACEMENTS } from '../../engine/game';
import { randomSeed } from '../../engine/rng';
import type { ChallengePayload } from '../../social/challenge';
import { MAX_FREEZES, streakStatus } from '../../storage/streak';
import { getDailyResults, getStreak, loadGame, saveGame } from '../../storage/persist';
import { h } from '../dom';
import { currentScreen, nav, show } from '../nav';
import { art } from '../tiles';
import { CAMPAIGN_TITLE, CHAPTER_BY_ID } from '../../story/content';
import { completedCount, finaleUnlocked, getCampaign, nextChapter } from '../../story/progress';
import { portrait } from '../portraits';
import type { ChapterId } from '../../story/types';

let renderedDay = utcDateKey();

function countdownEl() {
  return h('span', { 'data-countdown': '' }, formatCountdown(msUntilNextDaily()));
}
setInterval(() => {
  const txt = formatCountdown(msUntilNextDaily());
  document.querySelectorAll('[data-countdown]').forEach((e) => (e.textContent = txt));
  const today = utcDateKey();
  if (today !== renderedDay) { renderedDay = today; if (currentScreen() === 'home') home(); }
}, 1000);

function home() {
  const today = utcDateKey();
  renderedDay = today;
  const result = getDailyResults()[today];
  const saved = loadGame('daily');
  const inProgress = saved && saved.date === today && saved.official && !isOver(saved) ? saved : null;
  const streak = getStreak();
  const st = streakStatus(streak, today);
  const free = loadGame('free');
  const freeInProgress = free && !isOver(free) ? free : null;
  const ch = loadGame('challenge');
  const chInProgress = ch && !isOver(ch) ? ch : null;
  const dateLabel = new Date(today + 'T00:00:00Z').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

  const dailyActions = result
    ? h('div', { class: 'row' },
        h('button', { class: 'btn', type: 'button', onclick: viewDaily }, 'See today’s city'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => startReplay() }, 'Practice this map'))
    : h('button', { class: 'btn primary big', type: 'button', onclick: startDaily },
        inProgress ? `Continue · building ${inProgress.moves.length + 1} of ${PLACEMENTS}` : 'Build today’s town');

  const view = h('section', { class: 'screen home' },
    h('div', { class: 'hero' },
      h('div', { class: 'hero-art' }, art('house'), art('park'), art('market')),
      h('h1', { class: 'brand' }, 'Plot'),
      h('p', { class: 'tagline' }, 'Build a little world. Make it yours.')),

    h('section', { class: 'panel daily' },
      h('div', { class: 'panel-head' },
        h('div', {}, h('h2', {}, `Daily challenge #${dayNumber(today)}`), h('p', { class: 'muted small' }, dateLabel)),
        h('span', { class: 'streak', title: 'Days in a row, and freeze tokens' },
          h('span', { 'aria-label': `${st.current} day streak` }, `🔥 ${st.current}`),
          h('span', { class: 'sep', 'aria-hidden': 'true' }, '·'),
          h('span', { 'aria-label': `${streak.freezes} of ${MAX_FREEZES} freeze tokens` }, `❄️ ${streak.freezes}`))),
      result
        ? h('p', {}, `Today you built `, h('strong', {}, result.name), ` — `, h('strong', {}, result.score), ' pts.')
        : h('p', { class: 'muted' }, 'Everyone gets the same 27 cards today. Your first finished town is your official one.'),
      st.freezesAtRisk > 0 && !result
        ? h('p', { class: 'muted small' }, `You missed a day — no worries, a freeze token will cover it when you play.`)
        : null,
      dailyActions,
      h('p', { class: 'muted small' }, 'A new little world awaits in ', countdownEl())),

    chInProgress?.challenge ? h('section', { class: 'panel' },
      h('h2', {}, 'Shared challenge'),
      h('p', { class: 'muted' }, chInProgress.challenge.name ? `${chInProgress.challenge.name}’s map is waiting.` : 'A friend’s map is waiting.'),
      h('button', { class: 'btn', type: 'button', onclick: () => nav.play('challenge', chInProgress) }, `Continue · building ${chInProgress.moves.length + 1}`)) : null,

    storyPanel(),

    h('section', { class: 'panel' },
      h('h2', {}, 'Free play'),
      h('p', { class: 'muted' }, 'A fresh deck whenever you like.'),
      h('div', { class: 'row' },
        freeInProgress ? h('button', { class: 'btn', type: 'button', onclick: () => nav.play('free', freeInProgress) }, `Continue · building ${freeInProgress.moves.length + 1}`) : null,
        h('button', { class: 'btn' + (freeInProgress ? ' ghost' : ''), type: 'button', onclick: () => startFree() }, 'New city'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.challengeFriend() }, '💌 Challenge a friend'))),

    h('nav', { class: 'tabs', 'aria-label': 'More' },
      tab('📊', 'My results', () => nav.results()),
      tab('🖼️', 'Gallery', () => nav.gallery()),
      tab('🎨', 'Collection', () => nav.collection()),
      tab('?', 'Rules', () => nav.rules()),
      tab('⚙️', 'Settings', () => nav.settings())),
  );
  show(view, 'home');
}

function storyPanel() {
  const st = getCampaign();
  const done = completedCount(st);
  const nextId = nextChapter(st);
  const next = nextId ? CHAPTER_BY_ID[nextId] : null;
  const saved = loadGame('campaign');
  const cont = saved && !isOver(saved) && saved.moves.length > 0 && saved.chapter ? saved : null;
  const contCh = cont ? CHAPTER_BY_ID[cont.chapter as ChapterId] : null;
  const label = contCh ? `Continue ${contCh.town} · building ${cont!.moves.length + 1}`
    : next ? (done === 0 ? 'Begin the story' : `Chapter ${next.number}: ${next.town}`)
    : finaleUnlocked(st) ? (st.finaleSeen ? 'Visit the valley' : 'To the Festival of Lights') : 'Visit the valley';
  const go = () => (cont ? nav.play('campaign', cont) : next ? nav.chapterIntro(next.id) : finaleUnlocked(st) && !st.finaleSeen ? nav.finale() : nav.valley());
  return h('section', { class: 'panel story' },
    h('div', { class: 'panel-head' },
      h('div', {}, h('h2', {}, 'Story'), h('p', { class: 'muted small' }, CAMPAIGN_TITLE)),
      portrait(next?.featured ?? contCh?.featured ?? 'elias', 44)),
    h('p', { class: 'muted' }, done === 0 ? 'A retired stationmaster has written to you about seven quiet towns and a festival nobody has lit in years.' : `${done} of 7 towns visited.`),
    h('div', { class: 'row' },
      h('button', { class: 'btn primary', type: 'button', onclick: go }, label),
      done > 0 ? h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.valley() }, '🗺️ Valley map') : null));
}

const tab = (icon: string, label: string, onclick: () => void) =>
  h('button', { class: 'tab', type: 'button', onclick }, h('span', { class: 'tab-icon', 'aria-hidden': 'true' }, icon), h('span', {}, label));

function viewDaily() {
  const saved = loadGame('daily');
  if (saved && saved.date === utcDateKey() && isOver(saved)) nav.end(saved, null);
  else nav.gallery();
}

function startDaily() {
  const today = utcDateKey();
  if (getDailyResults()[today]) return startReplay();
  const saved = loadGame('daily');
  const s = saved && saved.date === today && saved.official && !isOver(saved)
    ? saved : newGame(dailySeed(today), { mode: 'daily', date: today, official: true });
  saveGame('daily', s);
  nav.play('daily', s);
}

function startReplay(date = utcDateKey()) {
  const saved = loadGame('replay');
  const s = saved && saved.date === date && !isOver(saved) ? saved : newGame(dailySeed(date), { mode: 'daily', date, official: false });
  saveGame('replay', s);
  nav.play('replay', s);
}

function startFree(seed = randomSeed()) {
  const s = newGame(seed, { mode: 'free' });
  saveGame('free', s);
  nav.play('free', s);
}

function startChallenge(p: ChallengePayload) {
  const saved = loadGame('challenge');
  const s = saved && saved.challenge?.id === p.id && saved.seed === p.seed && !isOver(saved)
    ? saved
    : newGame(p.seed, { mode: 'challenge', challenge: { id: p.id, name: p.name, msg: p.msg, score: p.score } });
  saveGame('challenge', s);
  nav.play('challenge', s);
}

Object.assign(nav, { home, startDaily, startReplay, startFree, startChallenge });
