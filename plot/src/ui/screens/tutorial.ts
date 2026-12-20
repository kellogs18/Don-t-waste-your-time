import { getSettings, setSettings } from '../../storage/persist';
import { h } from '../dom';

/** ~30 second, 3-step, skippable first-run tutorial. */
export function tutorial(view: HTMLElement) {
  const steps = [
    { target: '.hand', text: 'This is your hand: three buildings. Tap one to pick it up.' },
    { target: '.board', text: 'Tap an empty lot to build there. The numbers show how your whole town’s score would change.' },
    { target: '.scorebar', text: 'Twenty-five buildings fill your town. Neighbours matter — tap “?” for every building’s rule. You can undo your last move.' },
  ];
  let i = 0;
  const textEl = h('p', { id: 'tut-text' });
  const counter = h('span', { class: 'muted small' });
  const next = h('button', { class: 'btn primary', type: 'button' }, 'Next');
  const finish = () => {
    view.querySelectorAll('.tut-focus').forEach((e) => e.classList.remove('tut-focus'));
    overlay.remove();
    card.remove();
    setSettings({ ...getSettings(), tutorialSeen: true });
  };
  const skip = h('button', { class: 'btn ghost', type: 'button', onclick: finish }, 'Skip');
  const overlay = h('div', { class: 'tutorial', 'aria-hidden': 'true' });
  const card = h('div', { class: 'tut-card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tut-text' },
    counter, textEl, h('div', { class: 'row' }, skip, next));
  const render = () => {
    view.querySelectorAll('.tut-focus').forEach((e) => e.classList.remove('tut-focus'));
    const target = view.querySelector<HTMLElement>(steps[i].target);
    target?.classList.add('tut-focus');
    const r = target?.getBoundingClientRect();
    card.classList.toggle('top', r ? r.top + r.height / 2 > window.innerHeight / 2 : false);
    textEl.textContent = steps[i].text;
    counter.textContent = `${i + 1} / ${steps.length}`;
    next.textContent = i === steps.length - 1 ? 'Let’s build' : 'Next';
  };
  next.addEventListener('click', () => { if (++i >= steps.length) finish(); else render(); });
  document.body.append(overlay, card);
  render();
  next.focus();
}
