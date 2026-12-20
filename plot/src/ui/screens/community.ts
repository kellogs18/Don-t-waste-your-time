import { utcDateKey } from '../../engine/daily';
import { VARIANTS } from '../../engine/variants';
import { LEAGUES } from '../../meta/leagues';
import { getCards, getRanked, getVillage } from '../../meta/state';
import { levelOf, DISTRICTS } from '../../meta/village';
import { ONLINE_FEATURES } from '../../social/online';
import { visitFromHash } from '../../social/visit';
import { getSettings, setSettings } from '../../storage/persist';
import { cleanText } from '../../social/challenge';
import { h, toast } from '../dom';
import { modal } from '../modal';
import { nav, show } from '../nav';
import { firstVisitCard, leagueBadge, tabbar } from '../shell';
import { villageView } from './village';

function editName() {
  const s = getSettings();
  const input = h('input', { type: 'text', maxlength: '24', value: s.displayName ?? '', placeholder: 'e.g. Sam', 'aria-label': 'Display name' }) as HTMLInputElement;
  let close = () => {};
  close = modal('Your name', h('form', { class: 'sheet', onsubmit: (e: Event) => { e.preventDefault(); setSettings({ ...s, displayName: cleanText(input.value, 24) }); close(); community(); } },
    h('p', { class: 'muted small' }, 'Shown on challenge and visit links you send. Stays on this device otherwise.'), input,
    h('button', { class: 'btn primary', type: 'submit' }, 'Save')));
  input.focus();
}

function community() {
  const r = getRanked(utcDateKey());
  const v = getVillage();
  const museum = levelOf(v, 'museum') > 0;
  const name = getSettings().displayName;
  const owned = Object.keys(getCards().owned).length;
  const games = r.wins + r.losses + r.draws;
  show(h('section', { class: 'screen community with-tabs' },
    h('div', { class: 'top' }, h('div', { class: 'brand-row' }, h('h1', { class: 'brand small' }, 'Community'))),
    firstVisitCard('community', 'Community', 'Your profile, friend challenges and records live here. Everything stays on this device; features that need a server are listed at the bottom.'),
    h('section', { class: 'panel profile' },
      h('div', { class: 'panel-head' },
        h('div', {}, h('h2', {}, name ?? 'Your profile'), h('p', { class: 'muted small' }, v.name)),
        h('button', { class: 'btn ghost small-btn', type: 'button', onclick: editName }, name ? 'Rename' : 'Add a name')),
      h('div', { class: 'stats-row' },
        h('div', {}, h('span', { class: 'muted small' }, 'League'), leagueBadge(r.trophies)),
        h('div', {}, h('span', { class: 'muted small' }, 'Best ever'), h('span', { class: 'league', style: `--lc:${LEAGUES[r.peakLeague].color}` }, `${LEAGUES[r.peakLeague].icon} ${LEAGUES[r.peakLeague].name}`)),
        h('div', {}, h('span', { class: 'muted small' }, 'Peak trophies'), h('strong', {}, r.peakTrophies)),
        h('div', {}, h('span', { class: 'muted small' }, 'Duels'), h('strong', {}, games ? `${r.wins}W ${r.losses}L${r.draws ? ` ${r.draws}D` : ''}` : '—')),
        h('div', {}, h('span', { class: 'muted small' }, 'Cards'), h('strong', {}, `${owned}/${VARIANTS.length}`))),
      museum
        ? h('div', { class: 'museum' }, h('h3', {}, '🏛️ Museum'),
            r.seasons.length
              ? h('ul', {}, ...r.seasons.slice().reverse().map((s) => h('li', {}, `Season ${s.season}: peak ${LEAGUES[s.peakLeague].icon} ${LEAGUES[s.peakLeague].name}`)))
              : h('p', { class: 'muted small' }, 'Your season records will hang here.'))
        : h('p', { class: 'muted small' }, 'Build a Museum in your village to display your season records.')),

    h('section', { class: 'panel' },
      h('h2', {}, 'Play with friends'),
      h('p', { class: 'muted' }, 'Send a link: your friend plays the exact same map and cards. No trophies change hands.'),
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', type: 'button', onclick: () => nav.challengeFriend() }, '💌 Challenge a friend'),
        h('button', { class: 'btn', type: 'button', onclick: () => nav.village() }, '🚂 Village visits'))),

    h('section', { class: 'panel' },
      h('h2', {}, 'Your records'),
      h('div', { class: 'row' },
        h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.results() }, '📊 Results'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.gallery() }, '🖼️ Gallery'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.collection() }, '🎨 Collection'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.rules() }, '? Rules'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.settings() }, '⚙️ Settings'))),

    h('section', { class: 'panel online' },
      h('h2', {}, 'Coming with online play'),
      h('p', { class: 'muted small' }, 'This version runs entirely on your device: no accounts, no servers, no tracking. These need a server, so they aren’t here yet:'),
      h('ul', {}, ...ONLINE_FEATURES.map((f) => h('li', {}, h('strong', {}, f.name), h('span', { class: 'muted small' }, ` ${f.note}`))))),
    tabbar('community'),
  ), 'community');
}

function visit(raw: string) {
  const data = visitFromHash('#visit=' + raw);
  history.replaceState(null, '', location.pathname + location.search);
  if (!data) { toast('That visit link is damaged or out of date'); return nav.home(); }
  const open = new Set(DISTRICTS.map((d) => d.id).filter((id) => data.village.lots.some((l) => l.district === id && l.building)));
  open.add('centre');
  show(h('section', { class: 'screen visit' },
    h('header', { class: 'bar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back', onclick: () => nav.home() }, '←'),
      h('div', { class: 'title-block' }, h('span', { class: 'mini-brand' }, 'VISITING'), h('h1', { class: 'title' }, data.village.name)),
      h('span', { class: 'icon-btn spacer' })),
    data.owner ? h('p', { class: 'center' }, `${data.owner}’s village`) : null,
    villageView(data.village, open),
    h('p', { class: 'center' }, 'Best league: ', h('span', { class: 'league', style: `--lc:${LEAGUES[data.peakLeague].color}` }, `${LEAGUES[data.peakLeague].icon} ${LEAGUES[data.peakLeague].name}`), ` · ${data.cards} cards`),
    h('p', { class: 'muted small center' }, 'Shared by link, so these details are as sent and can’t be verified.'),
    h('div', { class: 'row' },
      h('button', { class: 'btn primary', type: 'button', onclick: () => nav.village() }, '🏡 My village'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.home() }, 'Play')),
  ), 'visit');
}

nav.community = community;
nav.visit = visit;
