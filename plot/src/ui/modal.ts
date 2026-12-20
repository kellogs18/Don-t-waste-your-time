import { h } from './dom';

export function modal(title: string, body: HTMLElement, opts: { onClose?: () => void } = {}): () => void {
  const prevFocus = document.activeElement as HTMLElement | null;
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    backdrop.remove();
    window.removeEventListener('keydown', onKey);
    opts.onClose?.();
    prevFocus?.focus?.();
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  const closeBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close', onclick: close }, '✕');
  const dialog = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('header', { class: 'bar' }, h('span', { class: 'icon-btn spacer' }), h('h2', { class: 'title' }, title), closeBtn),
    body);
  const backdrop = h('div', { class: 'modal-backdrop', onclick: (e: Event) => { if (e.target === backdrop) close(); } }, dialog);
  document.body.append(backdrop);
  window.addEventListener('keydown', onKey);
  closeBtn.focus();
  return close;
}

export function confirmModal(title: string, text: string, confirmLabel: string, onConfirm: () => void, danger = false) {
  let close = () => {};
  const body = h('div', { class: 'confirm' },
    h('p', {}, text),
    h('div', { class: 'row' },
      h('button', { class: 'btn ghost', type: 'button', onclick: () => close() }, 'Cancel'),
      h('button', { class: 'btn ' + (danger ? 'danger' : 'primary'), type: 'button', onclick: () => { close(); onConfirm(); } }, confirmLabel)));
  close = modal(title, body);
}
