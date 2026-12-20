import { BUILDING_TYPES, BUILDINGS } from '../../engine/buildings';
import { CATALOG, type Cosmetic, type CosmeticKind } from '../../cosmetics/catalog';
import { unlockHint } from '../../cosmetics/entitlements';
import { getSelection, owned, setSelection } from '../../storage/persist';
import { artById, buildingArt } from '../art';
import { h } from '../dom';
import { nav, show } from '../nav';
import { applyCosmetics } from '../theme';
import { collectible, collectibleGrid } from '../collectible';

function preview(c: Cosmetic): HTMLElement {
  const el = h('span', { class: `preview ${c.kind}`, 'data-id': c.id, 'aria-hidden': 'true' });
  if (c.kind === 'skin' && c.building) el.innerHTML = buildingArt(c.building, c.id);
  else if (c.kind === 'decoration') el.innerHTML = artById(c.id) ?? '<svg viewBox="0 0 48 48"><path d="M4 30h40M4 18h40" stroke="#c8b9a0" stroke-width="6" stroke-dasharray="6 3"/></svg>';
  return el;
}

function collection() {
  const own = owned();
  const sel = getSelection();
  const total = CATALOG.length, have = CATALOG.filter((c) => own.has(c.id)).length;

  const isActive = (c: Cosmetic) =>
    c.kind === 'theme' ? sel.theme === c.id : c.kind === 'background' ? sel.background === c.id
      : c.kind === 'skin' ? sel.skins[c.building!] === c.id : sel.decorations.includes(c.id);

  const choose = (c: Cosmetic) => {
    if (!own.has(c.id)) return;
    if (c.kind === 'theme') sel.theme = c.id;
    else if (c.kind === 'background') sel.background = c.id;
    else if (c.kind === 'skin') sel.skins[c.building!] = c.id;
    else sel.decorations = sel.decorations.includes(c.id) ? sel.decorations.filter((d) => d !== c.id) : [...sel.decorations, c.id];
    setSelection(sel);
    applyCosmetics();
    collection();
  };

  const item = (c: Cosmetic) => {
    const has = own.has(c.id), active = isActive(c);
    const deco = c.kind === 'decoration';
    return collectible({
      art: preview(c), name: c.name, body: c.description,
      locked: has ? undefined : unlockHint(c.id) ?? 'Locked',
      active, activeLabel: deco ? 'Shown' : 'In use',
      action: has && (deco || !active) ? { label: deco ? (active ? 'Hide' : 'Show') : 'Use', aria: `${deco ? (active ? 'Hide' : 'Show') : 'Use'} ${c.name}`, onclick: () => choose(c) } : undefined,
    });
  };

  const section = (kind: CosmeticKind, title: string, note?: string) => h('section', {},
    h('h2', {}, title), note ? h('p', { class: 'muted small' }, note) : null,
    collectibleGrid(title, CATALOG.filter((c) => c.kind === kind).map(item)));

  show(h('section', { class: 'screen collection' },
    h('header', { class: 'bar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back', onclick: () => nav.community() }, '←'),
      h('h1', { class: 'title' }, 'Collection'),
      h('span', { class: 'icon-btn spacer' })),
    h('p', { class: 'muted center' }, `Your little corner · ${have} of ${total} collected`),
    h('p', { class: 'muted small center' }, 'Everything here is earned just by playing. It only changes how your town looks — never the rules, the cards or the score.'),
    section('theme', 'City themes'),
    section('background', 'Backgrounds'),
    h('section', {}, h('h2', {}, 'Building skins'),
      ...BUILDING_TYPES.map((b) => h('div', {}, h('h3', { class: 'sub' }, BUILDINGS[b].name),
        collectibleGrid(`${BUILDINGS[b].name} skins`, CATALOG.filter((c) => c.kind === 'skin' && c.building === b).map(item))))),
    section('decoration', 'Decorations', 'Pick as many as you like — they line the edges of your town.'),
  ), 'collection');
}

nav.collection = collection;
