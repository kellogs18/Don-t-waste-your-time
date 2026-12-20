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
import { costChips, resourceBar, tabbar } from '../shell';
import { art } from '../tiles';

function cards() {
  const st = getCards();
  const ws = levelOf(getVillage(), 'workshop');
  const cost = craftCost(ws);
  const affordable = canAfford(getWallet(), cost);
  const owned = Object.keys(st.owned).length;

  const section = (t: BuildingType) => {
    const equipped = st.loadout[t];
    const baseCard = h('li', { class: 'card-tile' + (!equipped ? ' equipped' : ''), style: `--c:${BUILDINGS[t].color}` },
      art(t, 'card-art'),
      h('strong', {}, BUILDINGS[t].name), h('span', { class: 'tag' }, 'Base card · all modes'),
      h('span', { class: 'small' }, ruleText(t, CONFIG)),
      !equipped ? h('span', { class: 'state' }, '✓ In use') : h('button', { class: 'btn ghost small-btn', type: 'button', onclick: () => { const l = { ...st.loadout }; delete l[t]; doSetLoadout(l); cards(); } }, 'Use base'));
    const vs = VARIANTS.filter((v) => v.base === t).map((v) => {
      const has = !!st.owned[v.id];
      const on = equipped === v.id;
      return h('li', { class: 'card-tile variant' + (on ? ' equipped' : '') + (has ? '' : ' locked'), style: `--c:${BUILDINGS[t].color}` },
        art(t, 'card-art'),
        h('strong', {}, v.rule.name), h('span', { class: 'tag' }, 'Variant · free play only'),
        h('span', { class: 'small' }, v.rule.text),
        h('span', { class: 'muted small' }, h('em', {}, v.flavour)),
        has
          ? on ? h('span', { class: 'state' }, '✓ Equipped') : h('button', { class: 'btn small-btn', type: 'button', onclick: () => { doSetLoadout({ ...st.loadout, [t]: v.id }); toast(`${v.rule.name} equipped for free play`); cards(); } }, 'Equip')
          : h('div', { class: 'lock' },
              h('span', { class: 'muted small' }, '🔒 ', unlockText(v.id)),
              ws > 0 ? h('button', { class: 'btn ghost small-btn', type: 'button', disabled: affordable ? null : 'true', onclick: () => craft(v.id, v.rule.name) }, 'Craft ', costChips(cost)) : null));
    });
    return h('section', { class: 'card-group' }, h('h2', {}, BUILDINGS[t].name), h('ul', { class: 'card-grid' }, baseCard, ...vs));
  };

  const craft = (id: VariantId, name: string) => confirmModal(`Craft ${name}?`, 'Crafting uses timber and stone from your village stores. Cards are never sold for money.', 'Craft', () => {
    if (doCraft(id, new Date().toISOString())) { toast(`${name} crafted`); cards(); } else toast('Not enough resources');
  });

  show(h('section', { class: 'screen cards with-tabs' },
    h('div', { class: 'top' }, h('div', { class: 'brand-row' }, h('h1', { class: 'brand small' }, 'Cards')), resourceBar()),
    h('p', {}, h('strong', {}, `${owned} of ${VARIANTS.length} variants collected.`)),
    h('ul', { class: 'fine-print' },
      h('li', {}, 'Ranked duels, the daily, weekly and friend challenges, and the story always use the six base cards, so everyone has the same tools.'),
      h('li', {}, 'Variants change the rules of one building in free play. Equip up to one per building type.'),
      h('li', {}, ws > 0 ? `Your Workshop (level ${ws}) can craft locked variants.` : 'Build a Workshop in your village to craft locked variants.')),
    ...BUILDING_TYPES.map(section),
    h('button', { class: 'btn ghost', type: 'button', onclick: () => nav.collection() }, '🎨 Themes, skins and decorations'),
    tabbar('cards'),
  ), 'cards');
}

nav.cards = cards;
