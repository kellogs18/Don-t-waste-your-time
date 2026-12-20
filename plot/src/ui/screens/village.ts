import { utcDateKey } from '../../engine/daily';
import { scale } from '../../meta/economy';
import {
  BUILDING_ORDER, BUILDINGS_V, canBuild, canUpgrade, costFor, DISTRICTS, districtOpen, harvest, type VillageBuildingId,
} from '../../meta/village';
import { doBuild, doUpgrade, getCards, getRanked, getVillage, getWallet, progressOf, setVillage, type GameFacts } from '../../meta/state';
import { getRecords, getSettings, getStreak } from '../../storage/persist';
import { getCampaign } from '../../story/progress';
import { CHAPTERS } from '../../story/content';
import { cleanText } from '../../social/challenge';
import { makeVisit, visitUrl, type VisitPayload } from '../../social/visit';
import { h, toast } from '../dom';
import { modal } from '../modal';
import { nav, show } from '../nav';
import { costChips, firstVisitCard, resourceBar, tabbar } from '../shell';
import { villageSvg } from '../village-art';
import { icon } from '../icons';
import { successPop } from '../motion';
import { siteUrl } from './end';
import type { VillageState } from '../../meta/village';

export function gameFacts(): GameFacts {
  const camp = getCampaign();
  return {
    battles: getRecords().length,
    chaptersDone: CHAPTERS.filter((c) => camp.chapters[c.id]?.completed).map((c) => c.id),
    chaptersRestored: CHAPTERS.filter((c) => camp.chapters[c.id]?.restored).map((c) => c.id),
    dailyStreak: getStreak().current,
  };
}

const prog = () => progressOf(gameFacts(), getRanked(utcDateKey()));
const lotName = (v: VillageState, i: number) => {
  const l = v.lots[i];
  const d = DISTRICTS.find((x) => x.id === l.district)!;
  return l.building ? `${BUILDINGS_V[l.building].name} (level ${l.level}), ${d.name}` : `Empty lot, ${d.name}`;
};

/** Read-only drawing used by both your village and visits. */
export function villageView(v: VillageState, open: Set<string>, onLot?: (i: number) => void): HTMLElement {
  const wrap = h('div', { class: 'village-map' });
  wrap.innerHTML = villageSvg(v, open); // built from fixed shapes and numbers only
  if (onLot) {
    wrap.querySelectorAll<SVGPolygonElement>('.lot-tile').forEach((el) => {
      el.addEventListener('click', () => onLot(Number(el.dataset.lot)));
    });
  }
  return wrap;
}

function lotSheet(i: number) {
  const v = getVillage();
  const l = v.lots[i];
  const w = getWallet();
  const p = prog();
  let close = () => {};
  const done = (msg: string) => { close(); toast(msg); justBuilt = i; village(); };
  let body: HTMLElement;
  if (l.building) {
    const d = BUILDINGS_V[l.building];
    const up = canUpgrade(v, w, i);
    body = h('div', { class: 'sheet' },
      h('p', {}, d.does),
      h('p', {}, h('strong', {}, `Level ${l.level} of ${d.maxLevel}`)),
      Object.keys(d.produce).length ? h('p', {}, 'Adds after every finished game: ', costChips(scale(d.produce, l.level))) : null,
      l.level < d.maxLevel
        ? h('div', {},
            h('p', {}, `Level ${l.level + 1}: `, costChips(costFor(l.building, l.level + 1)), Object.keys(d.produce).length ? h('span', { class: 'muted small' }, ' → adds ', costChips(scale(d.produce, l.level + 1))) : null),
            up.ok
              ? h('button', { class: 'btn primary', type: 'button', onclick: () => { doUpgrade(i); done(`${d.name} upgraded`); } }, 'Upgrade')
              : h('p', { class: 'muted small' }, 'Not yet: ', up.why.join(', '), '.'))
        : h('p', { class: 'muted' }, 'Fully upgraded.'));
    close = modal(d.name, body);
    return;
  }
  const district = DISTRICTS.find((x) => x.id === l.district)!;
  if (!districtOpen(district, v, p)) {
    close = modal(district.name, h('div', { class: 'sheet' }, h('p', {}, district.blurb), h('p', { class: 'muted' }, 'Opens when you ', district.requires.chapter ? 'finish that story chapter.' : 'progress further.'),
      h('button', { class: 'btn', type: 'button', onclick: () => { close(); nav.valley(); } }, 'To the story')));
    return;
  }
  body = h('ul', { class: 'build-list' }, ...BUILDING_ORDER.filter((id) => id !== 'townhall').map((id: VillageBuildingId) => {
    const d = BUILDINGS_V[id];
    const c = canBuild(v, p, w, i, id);
    return h('li', { class: 'build-row' + (c.ok ? '' : ' locked') },
      h('span', { class: 'swatch', style: `--c:${d.roof}`, 'aria-hidden': 'true' }),
      h('div', { class: 'grow' }, h('strong', {}, d.name), h('span', { class: 'small' }, d.does), costChips(costFor(id, 1)),
        c.ok ? null : h('span', { class: 'muted small' }, c.why.join(' · '))),
      c.ok ? h('button', { class: 'btn primary small-btn', type: 'button', onclick: () => { doBuild(gameFacts(), i, id, utcDateKey()); done(`${d.name} built`); } }, 'Build') : null);
  }));
  close = modal(`Build in ${district.name}`, body);
}

function shareVisit() {
  const v = getVillage();
  const p: VisitPayload = makeVisit(v, { peakLeague: getRanked(utcDateKey()).peakLeague, cards: Object.keys(getCards().owned).length, owner: getSettings().displayName });
  const url = visitUrl(siteUrl(), p);
  const done = () => toast('Visit link copied');
  const nav2 = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
  if (typeof nav2.share === 'function') nav2.share({ title: v.name, text: `Come and visit ${v.name} in Plot`, url }).catch(() => undefined);
  else if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, () => showLink(url));
  else showLink(url);
}

/** Fallback when the browser can't share or copy: the link stays on screen until dismissed. */
function showLink(url: string) {
  const input = h('input', { type: 'text', readonly: 'true', value: url, 'aria-label': 'Visit link' }) as HTMLInputElement;
  modal('Your visit link', h('div', { class: 'sheet' }, h('p', {}, 'Copy this link and send it to a friend:'), input));
  input.select();
}

function rename() {
  const v = getVillage();
  const input = h('input', { type: 'text', maxlength: '30', value: v.name, 'aria-label': 'Village name' }) as HTMLInputElement;
  let close = () => {};
  close = modal('Name your village', h('form', { class: 'sheet', onsubmit: (e: Event) => { e.preventDefault(); setVillage({ ...v, name: cleanText(input.value, 30) || v.name }); close(); village(); } },
    input, h('button', { class: 'btn primary', type: 'submit' }, 'Save')));
  input.focus();
}

/** Lot that was just built or upgraded, for the success pop after re-render. */
let justBuilt: number | null = null;

function village() {
  const v = getVillage();
  const p = prog();
  const open = new Set(DISTRICTS.filter((d) => districtOpen(d, v, p)).map((d) => d.id));
  const hv = harvest(v);
  const station = v.lots.some((l) => l.building === 'station');
  show(h('section', { class: 'screen village with-tabs' },
    h('div', { class: 'top' },
      h('div', { class: 'brand-row' }, h('h1', { class: 'brand small' }, v.name), h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Rename village', onclick: rename }, '✎')),
      resourceBar()),
    firstVisitCard('village', 'Your village', 'It grows with every game you finish. Spend coins, timber and stone to build and upgrade; buildings pay out after each finished game. Nothing to wait for, and it never changes battle rules or scores.'),
    villageView(v, open, lotSheet),
    h('p', { class: 'center small' }, 'After every finished game: ', costChips(hv)),
    h('p', { class: 'muted small center' }, 'No timers: your village pays out whenever you finish a game. It never changes battle rules or scores.'),
    ...DISTRICTS.map((d) => {
      const isOpen = open.has(d.id);
      const idx = v.lots.map((l, i) => (l.district === d.id ? i : -1)).filter((i) => i >= 0);
      return h('section', { class: 'district' + (isOpen ? '' : ' locked') },
        h('h2', {}, d.name, isOpen ? null : icon('lock', 18, 'inline-lock'), isOpen ? null : h('span', { class: 'sr-only' }, ' (locked)')),
        h('p', { class: 'muted small' }, d.blurb),
        h('div', { class: 'lots' }, ...idx.map((i) => {
          const l = v.lots[i];
          // Visible text leads the accessible name (voice control: "tap House"); context follows for screen readers.
          return h('button', { class: 'lot-btn', type: 'button', onclick: () => lotSheet(i) },
            l.building ? h('span', { class: 'swatch', style: `--c:${BUILDINGS_V[l.building].roof}`, 'aria-hidden': 'true' }) : null,
            l.building ? h('span', {}, BUILDINGS_V[l.building].name, h('span', { 'aria-hidden': 'true' }, ` ${'★'.repeat(l.level)}`), h('span', { class: 'sr-only' }, `, level ${l.level}`)) : isOpen ? '+ Build' : 'Locked',
            h('span', { class: 'sr-only' }, `, ${lotName(v, i).split(', ').pop()}`));
        })));
    }),
    station
      ? h('button', { class: 'btn', type: 'button', onclick: shareVisit }, 'Share a visit link')
      : h('p', { class: 'muted small center' }, 'Build a Railway Station to invite friends to visit.'),
    tabbar('village'),
  ), 'village');
  if (justBuilt != null) {
    const lot = justBuilt;
    justBuilt = null;
    const btn = document.querySelectorAll('.lot-btn')[lot];
    if (btn) successPop(btn);
  }
}

nav.village = village;
