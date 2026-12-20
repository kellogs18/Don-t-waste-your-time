import { BUILDINGS, type BuildingType } from '../../engine/buildings';
import { costliestMoves } from '../../engine/analysis';
import { utcDateKey } from '../../engine/daily';
import { isOver, newGame, PLACEMENTS } from '../../engine/game';
import { validateMatch } from '../../engine/match';
import { scoreGrid } from '../../engine/scoring';
import { leagueIndex, LEAGUES, trophyDelta } from '../../meta/leagues';
import { breakdownDiff, type MatchSummary } from '../../meta/ranked';
import { beginRanked, getRanked } from '../../meta/state';
import type { FinishOutcome } from '../../storage/persist';
import { loadGame, saveGame } from '../../storage/persist';
import { h, signed } from '../dom';
import { nav, show } from '../nav';
import { leagueBadge, rewardsBlock, trophies } from '../shell';
import { icon } from '../icons';
import { countUp } from '../motion';
import { coord, staticBoard } from '../tiles';

const bar = (title: string) => h('header', { class: 'bar' },
  h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back to battle', onclick: () => nav.home() }, '←'),
  h('div', { class: 'title-block' }, h('span', { class: 'mini-brand' }, 'RANKED'), h('h1', { class: 'title' }, title)),
  h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Rules', onclick: () => nav.rules() }, '?'));

/** A friendly automaton face: rivals are visibly machines. */
export function botFace(tier: number): HTMLElement {
  const c = LEAGUES[tier].color;
  const s = h('span', { class: 'bot-face', 'aria-hidden': 'true' });
  s.innerHTML = `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#EFE7D6"/><path d="M32 8v8" stroke="#5a5048" stroke-width="2"/><circle cx="32" cy="7" r="3" fill="${c}"/><rect x="14" y="16" width="36" height="30" rx="9" fill="${c}" stroke="#5a5048" stroke-width="1.5"/><circle cx="25" cy="30" r="5" fill="#FFFBEF"/><circle cx="39" cy="30" r="5" fill="#FFFBEF"/><circle cx="25" cy="30" r="2.2" fill="#343A35"/><circle cx="39" cy="30" r="2.2" fill="#343A35"/><rect x="24" y="38" width="16" height="3" rx="1.5" fill="#5a5048"/><rect x="20" y="48" width="24" height="10" rx="4" fill="#C9C0B0"/></svg>`;
  return s;
}

function lobby() {
  const today = utcDateKey();
  const st = beginRanked(today);
  const p = st.pending!;
  const saved = loadGame('ranked');
  const resume = saved && saved.matchId === p.matchId && !isOver(saved) ? saved : null;
  const win = trophyDelta(st.trophies, p.rival.trophies, 'win');
  const loss = trophyDelta(st.trophies, p.rival.trophies, 'loss');
  const start = () => {
    const s = resume ?? newGame(p.seed, { mode: 'ranked', matchId: p.matchId });
    saveGame('ranked', s);
    nav.play('ranked', s);
  };
  show(h('section', { class: 'screen lobby' },
    bar('Your rival'),
    h('div', { class: 'rival-card' },
      botFace(p.rival.tier),
      h('div', {},
        h('strong', { class: 'rival-name' }, p.rival.name),
        h('span', { class: 'bot-tag' }, `Computer rival · ${p.rival.tierName}`),
        h('span', { class: 'muted small' }, p.rival.blurb),
        h('span', { class: 'trophy-line' }, trophies(p.rival.trophies), leagueBadge(p.rival.trophies)))),
    h('div', { class: 'stakes' },
      h('div', {}, h('span', { class: 'muted small' }, 'Win'), h('strong', { class: 'pos stake-num' }, `+${win}`, icon('trophy', 18))),
      h('div', {}, h('span', { class: 'muted small' }, 'Lose'), h('strong', { class: 'neg stake-num' }, signed(loss), icon('trophy', 18))),
      h('div', {}, h('span', { class: 'muted small' }, 'You'), h('strong', { class: 'stake-num' }, trophies(st.trophies)))),
    h('ul', { class: 'fine-print' },
      h('li', {}, 'You both get the same map, the same 25 cards in the same order, and the base rules. No cards, levels or upgrades apply.'),
      h('li', {}, 'The rival sees only its own hand, never what’s coming next.'),
      h('li', {}, 'Once started, a duel stays open until you finish it, so there’s no rerolling a bad first hand.'),
      h('li', {}, `You can’t drop out of a league you’ve reached this season.`)),
    h('button', { class: 'btn primary big', type: 'button', onclick: start }, resume ? `Continue · building ${resume.moves.length + 1} of ${PLACEMENTS}` : 'Start the duel'),
  ), 'lobby');
}

const HEADLINE = { win: 'Victory!', loss: 'So close', draw: 'A draw' } as const;
const plural = (t: BuildingType) => (t === 'factory' ? 'Factories' : `${BUILDINGS[t].name}s`);

/** Plain-language reasons, from the boards themselves. */
function reasons(m: MatchSummary): string[] {
  const out: string[] = [];
  const diffs = breakdownDiff(m.myGrid, m.rivalGrid).filter((d) => d.diff !== 0).sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
  for (const d of diffs.slice(0, 3)) {
    const what = d.type === 'well' ? 'Well bonuses' : plural(d.type);
    out.push(d.diff > 0 ? `Your ${what} scored ${d.diff} more (${d.mine} vs ${d.theirs}).` : `Their ${what} scored ${-d.diff} more (${d.theirs} vs ${d.mine}).`);
  }
  const v = validateMatch(m.record);
  if (v.ok) {
    const c = costliestMoves(v.state, 1)[0];
    if (c) out.push(`Your biggest one-move miss (estimate): building ${c.moveIndex + 1}, a ${BUILDINGS[c.type].name} at ${coord(c.cell)}; ${BUILDINGS[c.best.type].name} at ${coord(c.best.cell)} would have scored ${c.loss} more right then.`);
  }
  return out;
}

function report(matchId: string, outcome: FinishOutcome | null) {
  const st = getRanked(utcDateKey());
  const m = st.history.find((x) => x.matchId === matchId) ?? outcome?.meta?.ranked;
  if (!m) return nav.home();
  const mine = scoreGrid(m.myGrid), theirs = scoreGrid(m.rivalGrid);
  const before = leagueIndex(m.trophiesBefore), after = leagueIndex(m.trophiesAfter);
  const rows = breakdownDiff(m.myGrid, m.rivalGrid);
  show(h('section', { class: 'screen report' },
    bar('Battle report'),
    h('div', { class: 'verdict ' + m.outcome },
      h('h2', {}, HEADLINE[m.outcome]),
      h('div', { class: 'versus' },
        h('div', {}, h('span', { class: 'muted small' }, 'You'), h('strong', { class: 'vs-num' }, countUp(m.myScore))),
        h('span', { class: 'vs' }, 'vs'),
        h('div', {}, h('span', { class: 'muted small' }, `${m.rival.name} (computer)`), h('strong', { class: 'vs-num' }, countUp(m.rivalScore)))),
      h('p', { class: 'trophy-line' }, h('strong', { class: 'stake-num' }, signed(m.delta), icon('trophy', 18)), h('span', {}, `→ ${m.trophiesAfter}`), leagueBadge(m.trophiesAfter)),
      after > before ? h('p', { class: 'promo' }, `Welcome to ${LEAGUES[after].name} league!`) : null,
      m.delta === 0 && m.outcome === 'loss' ? h('p', { class: 'muted small' }, 'League floor reached: no trophies lost.') : null),
    h('h3', {}, 'Why'),
    h('ul', { class: 'facts' }, ...reasons(m).map((r) => h('li', {}, r))),
    h('table', { class: 'breakdown duel' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, h('span', { class: 'sr-only' }, 'Building')), h('th', {}, 'You'), h('th', {}, 'Rival'), h('th', {}, '±'))),
      h('tbody', {}, ...rows.map((r) => h('tr', {},
        h('td', {}, r.type === 'well' ? 'Well bonuses' : plural(r.type)), h('td', {}, r.mine), h('td', {}, r.theirs),
        h('td', { class: r.diff > 0 ? 'pos' : r.diff < 0 ? 'neg' : '' }, signed(r.diff)))),
        h('tr', { class: 'total' }, h('td', {}, 'Total'), h('td', {}, m.myScore), h('td', {}, m.rivalScore), h('td', {}, signed(m.myScore - m.rivalScore))))),
    h('div', { class: 'boards' },
      h('figure', {}, staticBoard(m.myGrid, { cells: mine.cells, mini: true }), h('figcaption', {}, `You · ${m.myScore}`)),
      h('figure', {}, staticBoard(m.rivalGrid, { cells: theirs.cells, mini: true }), h('figcaption', {}, `${m.rival.name} · ${m.rivalScore}`))),
    rewardsBlock(outcome?.meta),
    h('p', { class: 'muted small' }, m.record.validation.status === 'valid'
      ? 'Match record checked on this device by replaying every placement from the seed. Online play would re-check it on a server.'
      : `Match record failed its check: ${m.record.validation.reason ?? 'unknown'}.`),
    h('div', { class: 'row' },
      h('button', { class: 'btn primary', type: 'button', onclick: () => { beginRanked(utcDateKey(), m.rival); nav.rankedLobby(); } }, 'Rematch'),
      h('button', { class: 'btn', type: 'button', onclick: () => nav.rankedLobby() }, 'New rival'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.home() }, 'Done')),
  ), 'report');
}

nav.rankedLobby = lobby;
nav.battleReport = report;
