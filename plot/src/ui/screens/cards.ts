import { BUILDINGS, BUILDING_TYPES, type BuildingType } from '../../engine/buildings';
import { CONFIG } from '../../engine/config';
import { ruleText } from '../../engine/rules';
import { VARIANTS, type VariantId } from '../../engine/variants';
import { canAfford } from '../../meta/economy';
import { craftCost, unlockText } from '../../meta/cards';
import { levelOf } from '../../meta/village';
import { doCraft, doSetLoadout, getCards, getVillage, getWallet } from '../../meta/state';
import { h, toast } from '../dom';
import { confirmModal } from '../modal';
import { nav, show } from '../nav';
import { costChips, firstVisitCard, resourceBar, tabbar } from '../shell';
import { art } from '../tiles';
import { collectible, collectibleGrid } from '../collectible';

type CardFilter = 'all' | 'owned' | 'locked';
let filter: CardFilter = 'all';

function cards() {
  const st = getCards();
  const ws = levelOf(getVillage(), 'workshop');
  const cost = craftCost(ws);
  const affordable = canAfford(getWallet(), cost);
  const owned = Object.keys(st.owned).length;

  const section = (t: BuildingType) => {
    const equipped = st.loadout[t];
    const baseCard = collectible({
      art: art(t, 'card-art'), name: BUILDINGS[t].name, tag: 'Base card · all modes', body: ruleText(t, CONFIG), color: BUILDINGS[t].color,
      active: !equipped, activeLabel: 'In use',
      action: equipped ? { label: 'Use base', aria: `Use the base ${BUILDINGS[t].name}`, onclick: () => { const l = { ...st.loadout }; delete l[t]; doSetLoadout(l); cards(); } } : undefined,
    });
    const vs = VARIANTS.filter((v) => v.base === t).map((v) => {
      const has = !!st.owned[v.id];
      const on = equipped === v.id;
      if ((filter === 'owned' && !has) || (filter === 'locked' && has)) return null;
      return collectible({
        // The group heading and intro already say variants are free-play only; locked cards stay compact (no flavour line).
        art: art(t, 'card-art'), name: v.rule.name, body: v.rule.text, note: has ? v.flavour : undefined, color: BUILDINGS[t].color,
        locked: has ? undefined : unlockText(v.id),
        lockedAction: !has && ws > 0 ? h('button', { class: 'btn ghost small-btn', type: 'button', disabled: affordable ? null : 'true', 'aria-label': `Craft ${v.rule.name}`, onclick: () => craft(v.id, v.rule.name) }, 'Craft ', costChips(cost)) : null,
        active: on, activeLabel: 'Equipped',
        action: has && !on ? { label: 'Equip', aria: `Equip ${v.rule.name}`, onclick: () => { doSetLoadout({ ...st.loadout, [t]: v.id }); toast(`${v.rule.name} equipped for free play`); cards(); } } : undefined,
      });
    });
    const items = [filter === 'locked' ? null : baseCard, ...vs].filter((x): x is HTMLElement => !!x);
    if (!items.length) return null;
    return h('section', { class: 'card-group' }, h('h2', {}, BUILDINGS[t].name, h('span', { class: 'group-note' }, 'base card + free-play variants')), collectibleGrid(`${BUILDINGS[t].name} cards`, items));
  };

  const craft = (id: VariantId, name: string) => confirmModal(`Craft ${name}?`, 'Crafting uses timber and stone from your village stores. Cards are never sold for money.', 'Craft', () => {
    if (doCraft(id, new Date().toISOString())) { toast(`${name} crafted`); cards(); } else toast('Not enough resources');
  });

  show(h('section', { class: 'screen cards with-tabs' },
    h('div', { class: 'top' }, h('div', { class: 'brand-row' }, h('h1', { class: 'brand small' }, 'Cards')), resourceBar()),
    firstVisitCard('cards', 'Building cards', 'Variants are alternative rules for one building type. Equip them to try new strategies in free play. Ranked, daily, weekly, friend and story games always use the six base cards.'),
    h('p', {}, h('strong', {}, `${owned} of ${VARIANTS.length} variants collected.`)),
    h('ul', { class: 'fine-print' },
      h('li', {}, 'Ranked duels, the daily, weekly and friend challenges, and the story always use the six base cards, so everyone has the same tools.'),
      h('li', {}, 'Variants change the rules of one building in free play. Equip up to one per building type.'),
      h('li', {}, ws > 0 ? `Your Workshop (level ${ws}) can craft locked variants.` : 'Build a Workshop in your village to craft locked variants.')),
    filterChips(owned),
    ...(() => {
      const groups = BUILDING_TYPES.map(section).filter(Boolean);
      return groups.length ? groups : [h('p', { class: 'empty-note' }, filter === 'owned' ? 'No variants yet. Story chapters and leagues unlock them.' : 'Everything is unlocked. Nicely done.')];
    })(),
    h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.collection() }, 'Themes, skins and decorations'),
    tabbar('cards'),
  ), 'cards');
}

function filterChips(owned: number): HTMLElement {
  const opts: [CardFilter, string][] = [['all', 'All'], ['owned', `Owned (${owned + 6})`], ['locked', `Locked (${VARIANTS.length - owned})`]];
  return h('div', { class: 'chips filter-chips', role: 'group', 'aria-label': 'Show cards' }, ...opts.map(([id, label]) =>
    h('button', { class: 'chip-btn' + (filter === id ? ' on' : ''), type: 'button', 'aria-pressed': String(filter === id), onclick: () => { filter = id; cards(); } }, label)));
}

nav.cards = cards;
