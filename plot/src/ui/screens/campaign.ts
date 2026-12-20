import { BUILDINGS } from '../../engine/buildings';
import { isOver, newGame, PLACEMENTS, type GameState } from '../../engine/game';
import { scoreGrid } from '../../engine/scoring';
import { loadGame, saveGame, type FinishOutcome } from '../../storage/persist';
import {
  CAMPAIGN_TAGLINE, CAMPAIGN_TITLE, CHAPTERS, CHAPTER_BY_ID, CHARACTERS, FINALE, FRAGMENTS, FRAGMENT_ORDER, LEVEL_NAMES, VALLEY_NAME,
} from '../../story/content';
import { computeEnding, lineText } from '../../story/engine';
import { IDENTITY_NAME } from '../../story/identity';
import {
  charactersMet, finaleUnlocked, fragmentsFound, getCampaign, isUnlocked, levels, nextChapter, restoredCount, saveCampaign, type CampaignState,
} from '../../story/progress';
import type { Chapter, ChapterId, CharacterId, Identity, Level } from '../../story/types';
import { h, reducedMotion } from '../dom';
import { confirmModal } from '../modal';
import { nav, show } from '../nav';
import { portrait } from '../portraits';
import { goalsList, lineEl } from '../story-ui';
import { rewardsBlock, tabbar } from '../shell';
import { icon } from '../icons';
import { staticBoard } from '../tiles';

const IDENTITY_COLOR: Record<Identity, string> = {
  farming: BUILDINGS.farm.color, market: BUILDINGS.market.color, working: BUILDINGS.factory.color,
  garden: BUILDINGS.park.color, family: BUILDINGS.house.color, crossroads: BUILDINGS.well.color, thriving: '#F2C46D',
};

/** Station positions on the valley map (viewBox 360×220), in chapter order. */
const STATIONS: [number, number][] = [[42, 168], [88, 112], [142, 160], [186, 84], [232, 140], [280, 92], [324, 150]];
const RAIL = 'M10 190 C 30 175, 35 170, 42 168 S 70 120, 88 112 S 120 150, 142 160 S 170 95, 186 84 S 215 130, 232 140 S 262 100, 280 92 S 305 140, 324 150 S 345 160, 352 158';

const back = (label: string, to: () => void) => h('button', { class: 'icon-btn', type: 'button', 'aria-label': label, onclick: to }, '←');
const header = (title: string, onBack: () => void, backLabel = 'Back') =>
  h('header', { class: 'bar' }, back(backLabel, onBack),
    h('div', { class: 'title-block' }, h('span', { class: 'mini-brand' }, 'THE VALLEY'), h('h1', { class: 'title' }, title)),
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Elias’s notebook', onclick: () => notebook() }, icon('notebook', 24)));

const hearts = (l: Level) => h('span', { class: 'hearts', role: 'img', 'aria-label': `${LEVEL_NAMES[l]} (${l} of 4)` }, '♥'.repeat(l) + '♡'.repeat(4 - l));

/** Valley map SVG. Static markup built from numbers and fixed colours only. */
function mapSvg(st: CampaignState, opts: { festival?: boolean; highlight?: ChapterId | null } = {}): string {
  const towns = CHAPTERS.map((c, i) => {
    const [x, y] = STATIONS[i];
    const rec = st.chapters[c.id];
    const open = isUnlocked(st, c.id);
    if (!rec) {
      return open
        ? `<g class="stn next"><circle cx="${x}" cy="${y}" r="13" fill="none" stroke="var(--primary)" stroke-width="2" stroke-dasharray="3 3"/><circle cx="${x}" cy="${y}" r="5" fill="var(--primary)"/></g>`
        : `<g class="stn locked"><circle cx="${x}" cy="${y}" r="6" fill="#C9C4B6"/></g>`;
    }
    const col = IDENTITY_COLOR[rec.last.identity];
    const roofs = [[-9, 2], [0, -4], [9, 2]].map(([dx, dy]) => `<path d="M${x + dx - 6} ${y + dy}l6-6 6 6v7h-12z" fill="${col}" stroke="#5a5048" stroke-width=".8"/>`).join('');
    const light = rec.restored || opts.festival ? `<circle class="glow" cx="${x}" cy="${y - 14}" r="${opts.festival ? 9 : 6}" fill="#FFE29A" opacity=".55"/><rect x="${x - 2.5}" y="${y - 18}" width="5" height="7" rx="2.5" fill="#F2C46D"/>` : '';
    return `<g class="stn done">${light}${roofs}</g>`;
  }).join('');
  const sky = opts.festival ? '#2F3B5C' : 'var(--sky)';
  const train = opts.festival
    ? `<g class="train"><rect x="-14" y="-6" width="28" height="11" rx="3" fill="#3D5A80"/><rect x="-10" y="-3" width="5" height="4" fill="#FFE29A"/><rect x="-2" y="-3" width="5" height="4" fill="#FFE29A"/><rect x="6" y="-3" width="5" height="4" fill="#FFE29A"/><circle cx="-8" cy="6" r="2.4" fill="#343A35"/><circle cx="8" cy="6" r="2.4" fill="#343A35"/>${reducedMotion() ? '' : `<animateMotion dur="9s" fill="freeze" path="${RAIL}" rotate="auto"/>`}</g>`
    : '';
  const trainPlaced = opts.festival && reducedMotion() ? train.replace('<g class="train">', `<g class="train" transform="translate(${STATIONS[6][0] - 22} ${STATIONS[6][1] - 6})">`) : train;
  return `<svg viewBox="0 0 360 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
    <rect width="360" height="220" rx="18" fill="${sky}"/>
    <path d="M0 120 C 60 80, 120 70, 180 100 S 300 60, 360 90 V220 H0z" fill="${opts.festival ? '#3E5446' : 'var(--ground)'}"/>
    <path d="M0 170 C 80 140, 160 150, 240 175 S 330 180, 360 170 V220 H0z" fill="${opts.festival ? '#344A3D' : 'var(--lot-edge)'}"/>
    <path d="M0 200 C 90 185, 200 215, 360 196" stroke="${opts.festival ? '#5D7FA6' : '#A8CFE0'}" stroke-width="6" fill="none" opacity=".8"/>
    <path d="${RAIL}" stroke="#8A7A66" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="${RAIL}" stroke="${opts.festival ? '#2F3B5C' : 'var(--bg)'}" stroke-width="2" fill="none" stroke-dasharray="2 5"/>
    ${towns}${trainPlaced}</svg>`;
}

function mapEl(st: CampaignState, festival = false): HTMLElement {
  const wrap = h('div', { class: 'valley-map' + (festival ? ' festival' : '') });
  wrap.innerHTML = mapSvg(st, { festival }); // generated from fixed data above; no user input
  if (!festival) {
    CHAPTERS.forEach((c, i) => {
      const open = isUnlocked(st, c.id);
      const [x, y] = STATIONS[i];
      wrap.append(h('button', {
        class: 'stn-btn', type: 'button', style: `left:${(x / 360) * 100}%;top:${(y / 220) * 100}%`,
        'aria-label': open ? `Chapter ${c.number}: ${c.town}` : `Chapter ${c.number}: locked`, disabled: open ? null : 'true',
        onclick: () => chapterIntro(c.id),
      }, h('span', { class: 'stn-label' }, open ? c.town : '?')));
    });
  }
  return wrap;
}

function status(st: CampaignState, c: Chapter): string {
  const r = st.chapters[c.id];
  if (!isUnlocked(st, c.id)) return 'Locked';
  if (!r) return 'New';
  return r.restored ? 'Restored' : 'Recovering';
}

// ── valley ──
function valley() {
  const st = getCampaign();
  const next = nextChapter(st);
  const found = fragmentsFound(st);
  const named = found.includes('timetable');
  const lockedCount = CHAPTERS.filter((c) => !isUnlocked(st, c.id)).length;
  const list = h('ol', { class: 'chapter-list' }, ...CHAPTERS.filter((c) => isUnlocked(st, c.id)).map((c) => {
    const r = st.chapters[c.id];
    const open = isUnlocked(st, c.id);
    return h('li', { class: 'chapter-card' + (open ? '' : ' locked') + (c.id === next ? ' next' : '') },
      open ? portrait(c.featured, 44) : h('span', { class: 'portrait blank', 'aria-hidden': 'true' }, '?'),
      h('div', { class: 'grow' },
        h('span', { class: 'muted small' }, `Chapter ${c.number} · ${status(st, c)}`),
        h('strong', {}, open ? `${c.town}: ${c.title}` : 'Further down the line'),
        r ? h('span', { class: 'muted small' }, `${IDENTITY_NAME[r.last.identity]} · best ${r.best.score} pts · played ${r.plays}×`) : null),
      open ? h('button', { class: 'btn' + (c.id === next ? ' primary' : ' ghost'), type: 'button', onclick: () => chapterIntro(c.id) }, r ? 'Revisit' : 'Begin') : null);
  }));
  // Locked chapters collapse into one row (ui-review #10) rather than repeating "Further down the line".
  if (lockedCount) list.append(h('li', { class: 'chapter-card locked' },
    h('span', { class: 'portrait blank', 'aria-hidden': 'true' }, icon('lock', 20)),
    h('div', { class: 'grow' }, h('strong', {}, `${lockedCount} more ${lockedCount === 1 ? 'town' : 'towns'} further down the line`),
      h('span', { class: 'muted small' }, 'Finish a chapter, any result, to travel on.'))));
  show(h('section', { class: 'screen valley with-tabs' },
    header('Valley map', () => nav.home(), 'Back to battle'),
    h('p', { class: 'story-title' }, CAMPAIGN_TITLE),
    h('p', { class: 'muted center small' }, CAMPAIGN_TAGLINE),
    mapEl(st),
    h('p', { class: 'center small' }, named ? h('span', {}, 'Its name is ', h('strong', {}, VALLEY_NAME), '.') : h('span', { class: 'muted' }, `Fragments found: ${found.length} of 7. The valley’s name is still a mystery.`)),
    finaleUnlocked(st) ? h('div', { class: 'row' }, h('button', { class: 'btn primary big', type: 'button', onclick: () => finale() }, st.finaleSeen ? 'Return to the Festival' : 'To the Festival of Lights')) : null,
    list,
    h('p', { class: 'muted small center' }, 'Story chapters use fixed maps and base rules, and never affect your daily results, streak or ranked trophies. Finishing chapters unlocks cards and village districts.'),
    tabbar('campaign'),
  ), 'valley');
}

// ── chapter intro ──
function chapterIntro(id: ChapterId) {
  const c = CHAPTER_BY_ID[id];
  const st = getCampaign();
  if (!isUnlocked(st, id)) return valley();
  const lv = levels(st);
  const ch = CHARACTERS[c.featured];
  const saved = loadGame('campaign');
  const resumable = saved && saved.chapter === id && !isOver(saved) && saved.moves.length > 0 ? saved : null;
  const other = saved && saved.chapter !== id && !isOver(saved) && saved.moves.length > 0 ? saved : null;
  const begin = () => {
    const go = () => startChapter(id);
    if (other) {
      const o = CHAPTER_BY_ID[other.chapter as ChapterId];
      confirmModal('Leave the other town?', `You’re partway through ${o?.town ?? 'another chapter'}. Starting ${c.town} puts that town back to an empty map.`, `Start ${c.town}`, go);
    } else if (resumable) {
      confirmModal('Start this town over?', `Your ${resumable.moves.length} buildings in ${c.town} will be cleared. Goals and friendships you already earned are kept.`, 'Start over', go);
    } else go();
  };
  const storyParts: (HTMLElement | null)[] = [
      h('article', { class: 'letter', 'aria-label': 'A letter from Elias' }, ...c.letter.map((p) => h('p', {}, ...p.split('\n').flatMap((t, i) => (i ? [h('br'), t] : [t]))))),
      h('p', { class: 'muted' }, c.background),
      h('div', { class: 'char-card' }, portrait(c.featured, 64),
        h('div', {}, h('strong', {}, ch.name), h('span', { class: 'muted small' }, ch.role), hearts(lv[c.featured]),
          h('span', { class: 'small' }, ch.greetings[lv[c.featured]]))),
      ...c.intro.map((l) => lineEl(l.who, lineText(l, lv))),
  ];
  show(h('section', { class: 'screen chapter-intro' },
    header(`Chapter ${c.number}`, valley, 'Back to the valley'),
    h('h2', { class: 'center town-name' }, `${c.town}: ${c.title}`),
    ...(st.chapters[id] ? [] : storyParts),
    goalsList(c, new Array(25).fill(null)),
    // Replays lead with the goals; the letter and introductions fold away (Skip to goals on replays).
    st.chapters[id] ? h('details', { class: 'replay-story' }, h('summary', {}, 'Read the letter and introductions again'), ...storyParts) : null,
    h('p', { class: 'muted small' }, 'Story goals are optional and never change your score. Finish the town to read on, whatever happens; meet the main mission to fully restore it.'),
    h('div', { class: 'row' },
      resumable ? h('button', { class: 'btn primary big', type: 'button', onclick: () => nav.play('campaign', resumable) }, `Continue · building ${resumable.moves.length + 1} of ${PLACEMENTS}`) : null,
      h('button', { class: 'btn big' + (resumable ? ' ghost' : ' primary'), type: 'button', onclick: begin }, resumable ? 'Start over' : `Build ${c.town}`)),
  ), 'chapter-intro');
}

function startChapter(id: ChapterId) {
  const c = CHAPTER_BY_ID[id];
  const s = newGame(c.seed, { mode: 'campaign', chapter: id });
  saveGame('campaign', s);
  nav.play('campaign', s);
}

// ── chapter end ──
function chapterEnd(s: GameState, outcome: FinishOutcome | null) {
  const c = CHAPTER_BY_ID[s.chapter as ChapterId];
  if (!c) return valley();
  const e = outcome?.chapter?.ending ?? computeEnding(c, s.grid);
  const st = getCampaign();
  const res = scoreGrid(s.grid);
  const ch = CHARACTERS[c.featured];
  const reactionText = e.reaction.replace(/^[^:]+:\s*/, '').replace(/^"|"$/g, '');
  const changes = outcome?.chapter
    ? (Object.keys(CHARACTERS) as CharacterId[]).filter((k) => outcome.chapter!.levelsAfter[k] > outcome.chapter!.levelsBefore[k])
    : [];
  const nextId = CHAPTERS[c.number]?.id;
  const nextOpen = nextId && isUnlocked(st, nextId);
  const first = outcome?.chapter?.firstCompletion ?? false;

  show(h('section', { class: 'screen chapter-end' },
    header(`${c.town}`, valley, 'Back to the valley'),
    h('p', { class: 'muted center small' }, `Chapter ${c.number} · ${c.title}`),
    h('div', { class: 'identity-badge', style: `--c:${IDENTITY_COLOR[e.identity]}` }, IDENTITY_NAME[e.identity]),
    h('p', { class: 'outcome' + (e.restored ? ' restored' : '') }, e.outcome),
    lineEl(c.featured, reactionText, 48),
    staticBoard(s.grid, { cells: res.cells, framed: true }),
    h('p', { class: 'center' }, h('strong', {}, res.total), ' pts ', h('button', { class: 'link', type: 'button', onclick: () => nav.end(s, null) }, 'score details')),
    e.facts.length ? h('div', {}, h('h3', {}, 'What you built'), h('ul', { class: 'facts' }, ...e.facts.map((f) => h('li', {}, f.text)))) : null,
    h('h3', {}, 'Goals'),
    goalsList(c, s.grid, true),
    e.requestText ? h('p', { class: 'request-done' }, icon('community_pts', 18), e.requestText) : null,
    rewardsBlock(outcome?.meta),
    changes.length ? h('div', { class: 'bonds' }, ...changes.map((k) => h('p', {}, portrait(k, 28), ` ${CHARACTERS[k].name}: ${LEVEL_NAMES[outcome!.chapter!.levelsAfter[k]]} `, hearts(outcome!.chapter!.levelsAfter[k])))) : null,
    h('div', { class: 'fragment-card' },
      h('span', { class: 'muted small' }, first ? 'New fragment found' : 'Fragment'),
      h('strong', {}, e.fragment.title),
      h('p', { class: 'small' }, e.fragment.object),
      h('p', {}, e.fragment.text)),
    h('article', { class: 'letter ps' }, h('p', {}, e.postscript)),
    h('div', { class: 'row' },
      finaleUnlocked(st) && c.number === 7 ? h('button', { class: 'btn primary big', type: 'button', onclick: () => finale() }, 'To the Festival of Lights') : null,
      nextOpen && c.number < 7 ? h('button', { class: 'btn primary big', type: 'button', onclick: () => chapterIntro(nextId) }, `Next: ${CHAPTERS[c.number].town}`) : null),
    h('div', { class: 'row' },
      h('button', { class: 'btn ghost', type: 'button', onclick: () => chapterIntro(c.id) }, `Replay ${c.town}`),
      h('button', { class: 'btn ghost', type: 'button', onclick: valley }, 'Valley map'),
      h('button', { class: 'btn ghost', type: 'button', onclick: notebook }, 'Notebook')),
    h('p', { class: 'muted small center' }, `${ch.name.split(' ')[0]} and the others remember the goals you’ve met in any visit; replaying can only add to that.`),
  ), 'chapter-end');
}

// ── notebook ──
function notebook() {
  const st = getCampaign();
  const lv = levels(st);
  const found = new Set(fragmentsFound(st));
  const met = charactersMet(st);
  show(h('section', { class: 'screen notebook' },
    header('Elias’s notebook', valley, 'Back to the valley'),
    h('h2', {}, 'Fragments'),
    h('ol', { class: 'fragments' }, ...FRAGMENT_ORDER.map((id, i) => {
      const f = FRAGMENTS[id];
      return found.has(id)
        ? h('li', { class: 'fragment-card' }, h('strong', {}, f.title), h('p', { class: 'small muted' }, f.object), h('p', {}, f.text), h('p', { class: 'small' }, h('em', {}, f.clue)))
        : h('li', { class: 'fragment-card missing' }, h('strong', {}, 'Not yet found'), h('p', { class: 'small muted' }, `Somewhere in ${CHAPTERS[i].number <= 1 || isUnlocked(st, CHAPTERS[i].id) ? CHAPTERS[i].town : 'a town further down the line'}.`));
    })),
    h('h2', {}, 'People'),
    ...met.map((id) => {
      const c = CHARACTERS[id];
      return h('div', { class: 'char-card' }, portrait(id, 64),
        h('div', {},
          h('strong', {}, c.name), h('span', { class: 'muted small' }, c.role), hearts(lv[id]),
          h('span', { class: 'small' }, c.bio),
          h('span', { class: 'small' }, h('em', {}, 'Hopes: '), c.goal),
          h('span', { class: 'small muted' }, 'Favourite buildings: ', c.favourites.map((b) => BUILDINGS[b].name).join(', ')),
          h('span', { class: 'small' }, '“', c.greetings[lv[id]], '”')));
    }),
    met.length < 6 ? h('p', { class: 'muted small' }, 'More people live further down the line.') : null,
    h('p', { class: 'muted small' }, 'Friendships grow from the story goals you meet, never from points.'),
  ), 'notebook');
}

// ── finale ──
function finale() {
  const st = getCampaign();
  if (!finaleUnlocked(st)) return valley();
  if (!st.finaleSeen) saveCampaign({ ...st, finaleSeen: true });
  const lv = levels(st);
  const band = (l: Level) => (l >= 4 ? 2 : l >= 2 ? 1 : 0);
  const people = (Object.keys(CHARACTERS) as CharacterId[]);
  show(h('section', { class: 'screen finale' },
    header(FINALE.title, valley, 'Back to the valley'),
    mapEl(st, true),
    ...FINALE.opening.map((p) => h('p', {}, p)),
    h('div', { class: 'cast' }, ...people.map((id) => portrait(id, 44))),
    h('p', {}, FINALE.train),
    h('p', {}, FINALE.nameReveal),
    h('p', { class: 'valley-name' }, VALLEY_NAME),
    ...FINALE.closing.map((p) => h('p', {}, p)),
    h('p', { class: 'muted' }, FINALE.restoredNote(restoredCount(st))),
    h('ul', { class: 'farewells' }, ...people.map((id) => h('li', {}, portrait(id, 28), ' ', FINALE.farewells[id][band(lv[id])]))),
    h('div', { class: 'row' },
      h('button', { class: 'btn primary', type: 'button', onclick: valley }, 'Back to the valley'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.home() }, 'Main menu')),
    h('p', { class: 'muted small center' }, 'Every chapter stays open to revisit. The towns remember you.'),
  ), 'finale');
}

nav.valley = valley;
nav.chapterIntro = chapterIntro;
nav.chapterEnd = chapterEnd;
nav.startChapter = startChapter;
nav.notebook = notebook;
nav.finale = finale;
