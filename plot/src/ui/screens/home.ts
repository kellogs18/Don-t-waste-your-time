import { dailySeed, dayNumber, formatCountdown, msUntilNextDaily, utcDateKey } from '../../engine/daily';
import { isOver, newGame, PLACEMENTS } from '../../engine/game';
import { randomSeed } from '../../engine/rng';
import type { ChallengePayload } from '../../social/challenge';
import { MAX_FREEZES, streakStatus } from '../../storage/streak';
import { getDailyResults, getRecords, getSettings, getStreak, loadGame, saveGame, setSettings } from '../../storage/persist';
import { modal } from '../modal';
import { h } from '../dom';
import { currentScreen, nav, show } from '../nav';
import { art } from '../tiles';
import { getCards, getRanked, isClaimed, syncSeason } from '../../meta/state';
import { daysLeftInSeason } from '../../meta/leagues';
import { daysLeftInWeek, weekOf, weeklySeed, WEEKLY_TARGET } from '../../meta/weekly';
import { variantName, type VariantId } from '../../engine/variants';
import { leagueBadge, leagueMeter, resourceBar, tabbar, trophies } from '../shell';
import { icon } from '../icons';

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
  syncSeason(today, new Date().toISOString());
  const result = getDailyResults()[today];
  const saved = loadGame('daily');
  const inProgress = saved && saved.date === today && saved.official && !isOver(saved) ? saved : null;
  const streak = getStreak();
  const st = streakStatus(streak, today);
  const free = loadGame('free');
  const freeInProgress = free && !isOver(free) ? free : null;
  const ch = loadGame('challenge');
  const chInProgress = ch && !isOver(ch) ? ch : null;
  const ranked = getRanked(today);
  const rankedGame = loadGame('ranked');
  const duel = ranked.pending && rankedGame && rankedGame.matchId === ranked.pending.matchId && !isOver(rankedGame) ? rankedGame : null;
  const week = weekOf(today);
  const weeklyDone = isClaimed(`weekly:${week}`);
  const wk = loadGame('weekly');
  const wkInProgress = wk && wk.seed === weeklySeed(week) && !isOver(wk) ? wk : null;
  const equipped = Object.values(getCards().loadout).filter(Boolean) as VariantId[];
  const dateLabel = new Date(today + 'T00:00:00Z').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

  const dailyActions = result
    ? h('div', { class: 'row' },
        h('button', { class: 'btn', type: 'button', onclick: viewDaily }, 'See today’s city'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => startReplay() }, 'Practice this map'))
    : h('button', { class: 'btn primary', type: 'button', onclick: () => (getRecords().length === 0 && !inProgress ? dailyFirst() : startDaily()) },
        inProgress ? `Continue · building ${inProgress.moves.length + 1} of ${PLACEMENTS}` : 'Build today’s town');

  const firstRun = getRecords().length === 0;
  const view = h('section', { class: 'screen home with-tabs' },
    h('div', { class: 'top' },
      h('div', { class: 'brand-row' }, h('div', { class: 'hero-art small' }, art('house'), art('park'), art('market')), h('h1', { class: 'brand small' }, 'Plot')),
      resourceBar()),

    firstRun ? h('section', { class: 'panel learn' },
      h('h2', {}, 'Learn to build'),
      h('p', {}, 'Start with a practice town: a short guided game with nothing at stake. Place 25 buildings on a 5×5 plot and see how neighbours score.'),
      freeInProgress
        ? h('button', { class: 'btn primary big', type: 'button', onclick: () => nav.play('free', freeInProgress) }, `Continue practice · building ${freeInProgress.moves.length + 1}`)
        : h('button', { class: 'btn primary big', type: 'button', onclick: startPractice }, 'Start a practice town')) : null,

    h('section', { class: 'panel ranked' },
      h('div', { class: 'panel-head' },
        h('div', {}, h('h2', {}, 'Ranked duel'), h('p', { class: 'muted small' }, `Season ${ranked.season} · ${daysLeftInSeason(today)} days left`)),
        leagueBadge(ranked.trophies, true)),
      ranked.wins + ranked.losses + ranked.draws
        ? h('p', { class: 'trophy-line' }, trophies(ranked.trophies), h('span', { class: 'muted' }, `${ranked.wins} won · ${ranked.losses} lost${ranked.draws ? ` · ${ranked.draws} drawn` : ''}`))
        : h('p', { class: 'trophy-line' }, trophies(ranked.trophies), h('span', { class: 'muted' }, 'No duels yet. Your first rival is waiting.')),
      leagueMeter(ranked.trophies),
      h('p', { class: 'muted small' }, 'You and your rival get the same map and cards, base rules only. Offline rivals are computer players.'),
      duel
        ? h('button', { class: 'btn primary big', type: 'button', onclick: () => nav.play('ranked', duel) }, `Continue duel · building ${duel.moves.length + 1} of ${PLACEMENTS}`)
        : h('button', { class: 'btn big' + (firstRun ? '' : ' primary'), type: 'button', onclick: () => (firstRun && !ranked.pending ? practiceFirst() : nav.rankedLobby()) }, ranked.pending ? 'Back to your rival' : 'Find a rival'),
      ranked.history.length ? h('button', { class: 'btn ghost small-btn', type: 'button', onclick: () => nav.battleReport(ranked.history[0].matchId, null) }, 'Last battle report') : null),

    h('section', { class: 'panel daily' },
      h('div', { class: 'panel-head' },
        h('div', {}, h('h2', {}, `Daily challenge #${dayNumber(today)}`), h('p', { class: 'muted small' }, dateLabel)),
        h('span', { class: 'streak', title: 'Days in a row, and freeze tokens' },
          h('span', { role: 'img', 'aria-label': `${st.current} day streak` }, icon('flame', 18), h('span', { 'aria-hidden': 'true' }, String(st.current))),
          h('span', { class: 'sep', 'aria-hidden': 'true' }, '·'),
          h('span', { role: 'img', 'aria-label': `${streak.freezes} of ${MAX_FREEZES} freeze tokens` }, icon('snow', 18), h('span', { 'aria-hidden': 'true' }, String(streak.freezes))))),
      result
        ? h('p', {}, 'Today you built ', h('strong', {}, result.name), ' — ', h('strong', {}, result.score), ' pts.')
        : h('p', { class: 'muted' }, 'Everyone gets the same 27 cards today. Your first finished town is your official one.'),
      st.freezesAtRisk > 0 && !result ? h('p', { class: 'muted small' }, 'You missed a day — no worries, a freeze token will cover it when you play.') : null,
      dailyActions,
      h('p', { class: 'muted small' }, 'A new little world awaits in ', countdownEl())),

    h('section', { class: 'panel' },
      h('div', { class: 'panel-head' },
        h('div', {}, h('h2', {}, 'Weekly challenge'), h('p', { class: 'muted small' }, `Week ${week} · ${daysLeftInWeek(today)} days left`)),
        weeklyDone ? h('span', { class: 'chip-done' }, '✓ Done') : null),
      h('p', { class: 'muted' }, `One map all week, base rules. Reach ${WEEKLY_TARGET} points for a bonus.`),
      h('button', { class: 'btn', type: 'button', onclick: () => nav.startWeekly() }, wkInProgress ? `Continue · building ${wkInProgress.moves.length + 1}` : weeklyDone ? 'Play again' : 'Play this week’s map')),

    chInProgress?.challenge ? h('section', { class: 'panel' },
      h('h2', {}, 'Shared challenge'),
      h('p', { class: 'muted' }, chInProgress.challenge.name ? `${chInProgress.challenge.name}’s map is waiting.` : 'A friend’s map is waiting.'),
      h('button', { class: 'btn', type: 'button', onclick: () => nav.play('challenge', chInProgress) }, `Continue · building ${chInProgress.moves.length + 1}`)) : null,

    h('section', { class: 'panel' },
      h('h2', {}, 'Free play'),
      h('p', { class: 'muted' }, equipped.length ? `Casual rules with your cards: ${equipped.map(variantName).join(', ')}.` : 'A fresh deck whenever you like. Equip cards to try new rules.'),
      h('div', { class: 'row' },
        freeInProgress ? h('button', { class: 'btn', type: 'button', onclick: () => nav.play('free', freeInProgress) }, `Continue · building ${freeInProgress.moves.length + 1}`) : null,
        h('button', { class: 'btn' + (freeInProgress ? ' ghost' : ''), type: 'button', onclick: () => startFree() }, 'New city'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.cards() }, 'Cards'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.challengeFriend() }, 'Challenge a friend'))),
    tabbar('battle'),
  );
  show(view, 'home');
}

/** New players: a no-stakes practice town with the tutorial. */
function startPractice() {
  setSettings({ ...getSettings(), tutorialSeen: false });
  const s = newGame(randomSeed(), { mode: 'free' });
  saveGame('free', s);
  nav.play('free', s);
}

function practiceFirst() {
  let close = () => {};
  close = modal('Play a practice town first?', h('div', { class: 'sheet' },
    h('p', {}, 'Ranked duels win or lose trophies. A practice town takes a few minutes, has nothing at stake, and walks you through the rules.'),
    h('button', { class: 'btn primary', type: 'button', onclick: () => { close(); startPractice(); } }, 'Practice first'),
    h('button', { class: 'btn ghost', type: 'button', onclick: () => { close(); nav.rankedLobby(); } }, 'I know the rules: find a rival')));
}

/** New players: the official daily counts once a day, so offer practice first. */
function dailyFirst() {
  let close = () => {};
  close = modal('Practice before your daily?', h('div', { class: 'sheet' },
    h('p', {}, 'Your first finished town today becomes your official daily result. A practice town first has nothing at stake and walks you through the rules.'),
    h('button', { class: 'btn primary', type: 'button', onclick: () => { close(); startPractice(); } }, 'Practice first'),
    h('button', { class: 'btn ghost', type: 'button', onclick: () => { close(); startDaily(); } }, 'Play today’s official town')));
}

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
  const s = newGame(seed, { mode: 'free', loadout: getCards().loadout });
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

function startWeekly() {
  const seed = weeklySeed(weekOf(utcDateKey()));
  const saved = loadGame('weekly');
  const s = saved && saved.seed === seed && !isOver(saved) ? saved : newGame(seed, { mode: 'free' });
  saveGame('weekly', s);
  nav.play('weekly', s);
}

Object.assign(nav, { home, startDaily, startReplay, startFree, startChallenge, startWeekly });
