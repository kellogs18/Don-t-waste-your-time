import { BUILDING_TYPES, BUILDINGS } from '../../engine/buildings';
import { ruleText } from '../../engine/rules';
import { clearAll } from '../../storage/store';
import { getSettings, setSettings } from '../../storage/persist';
import { APP_VERSION, GAME_VERSION } from '../../engine/version';
import { h, toast } from '../dom';
import { confirmModal, modal } from '../modal';
import { nav } from '../nav';
import { art } from '../tiles';
import { applyCosmetics, applyPrefs } from '../theme';

function rules() {
  modal('How to play', h('div', { class: 'rules' },
    h('ul', { class: 'rule-points' },
      h('li', {}, 'Tap a building in your hand, then tap an empty lot. Buildings stay where you put them — you can undo your last one.'),
      h('li', {}, 'After each building you draw a new card. Twenty-five buildings fill the town and finish the game.'),
      h('li', {}, 'Neighbours are up, down, left and right — no diagonals.'),
      h('li', {}, 'Your score always counts the whole town, so a new building can change the points of the ones already there.')),
    h('ul', { class: 'building-rules' }, ...BUILDING_TYPES.map((t) =>
      h('li', { style: `--c:${BUILDINGS[t].color}` }, art(t, 'rule-art'), h('span', {}, h('strong', {}, BUILDINGS[t].name), ' — ', ruleText(t))))),
    h('p', { class: 'muted small' }, 'Daily: everyone gets the same 27 cards each UTC day (the last 2 are never drawn). Your first finished town is official; later ones are practice.'),
  ));
}

/** A labelled group of radio buttons styled as a segmented control; applies on change. */
function seg<K extends 'textSize' | 'motion'>(legend: string, key: K, options: [string, string][], current: string): HTMLElement {
  return h('fieldset', { class: 'pref' }, h('legend', {}, legend),
    h('div', { class: 'seg' }, ...options.map(([value, label]) => {
      const input = h('input', { type: 'radio', name: key, value, checked: value === current }) as HTMLInputElement;
      input.addEventListener('change', () => { if (input.checked) { setSettings({ ...getSettings(), [key]: value }); applyPrefs(); } });
      return h('label', {}, input, h('span', {}, label));
    })));
}

function settings() {
  const s = getSettings();
  const hints = h('input', { type: 'checkbox', checked: s.hints }) as HTMLInputElement;
  const cv = h('input', { type: 'checkbox', checked: !!s.cvAssist }) as HTMLInputElement;
  const keys = h('input', { type: 'checkbox', checked: s.keyShortcuts !== false }) as HTMLInputElement;
  keys.addEventListener('change', () => setSettings({ ...getSettings(), keyShortcuts: keys.checked }));
  cv.addEventListener('change', () => { setSettings({ ...getSettings(), cvAssist: cv.checked }); applyPrefs(); });
  hints.addEventListener('change', () => setSettings({ ...getSettings(), hints: hints.checked }));
  let close = () => {};
  close = modal('Settings', h('div', { class: 'stack' },
    h('label', { class: 'toggle' }, hints, ' Show the score change on every lot while a building is selected'),
    h('p', { class: 'muted small' }, 'With this off, tap a lot once to preview and again to build.'),
    h('button', { class: 'btn ghost', type: 'button', onclick: () => { setSettings({ ...getSettings(), tutorialSeen: false }); close(); toast('The tutorial will show in your next game'); } }, 'Show the tutorial again'),
    h('h3', {}, 'Accessibility'),
    seg('Text size', 'textSize', [['standard', 'Standard'], ['large', 'Large'], ['larger', 'Larger']], s.textSize ?? 'standard'),
    seg('Motion', 'motion', [['system', 'Like my device'], ['reduce', 'Reduced'], ['full', 'Full']], s.motion ?? 'system'),
    h('label', { class: 'toggle' }, cv, ' Colour-vision assist: ▲ ▼ marks and outlines on top of colour'),
    h('label', { class: 'toggle' }, keys, ' Single-key shortcuts in games (1–3 pick a card, U undoes)'),
    h('p', { class: 'muted small' }, 'Turn shortcuts off if you use voice control or a screen reader. Ctrl/⌘ + Z always undoes.'),
    h('h3', {}, 'Your data'),
    h('p', { class: 'muted small' }, 'Everything is stored only on this device. No account, no analytics, no ads.'),
    h('button', { class: 'btn danger-ghost', type: 'button', onclick: () => confirmModal('Reset all local data?',
      'This deletes your results, streak, gallery, achievements, collection and saved games on this device. It can’t be undone.',
      'Yes, reset everything', () => { clearAll(); close(); applyCosmetics(); nav.home(); toast('All local data cleared'); }, true) }, 'Reset all local data'),
    h('p', { class: 'muted small center' }, `Plot ${APP_VERSION} · rules v${GAME_VERSION}`)));
}

Object.assign(nav, { rules, settings });
