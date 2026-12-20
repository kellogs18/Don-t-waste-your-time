import { h } from './dom';

export function modal(title: string, body: HTMLElement, opts: { onClose?: () => void } = {}): () => void {
  const prevFocus = document.activeElement as HTMLElement | null;
  let closed = false;
  // Everything behind the dialog is inert: no focus, no clicks, hidden from screen readers.
  const behind = [...document.body.children].filter((el) => !el.classList.contains('modal-backdrop') && el.id !== 'toast') as HTMLElement[];
  const wasInert = behind.map((el) => el.inert);
  const close = () => {
    if (closed) return;
    closed = true;
    backdrop.remove();
    behind.forEach((el, i) => { el.inert = wasInert[i]; });
    window.removeEventListener('keydown', onKey);
    opts.onClose?.();
    prevFocus?.focus?.();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    // Keep Tab inside the dialog (fallback for browsers without `inert`).
    const f = [...dialog.querySelectorAll<HTMLElement>('button:not([disabled]), input, select, textarea, [href], [tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  const closeBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close', onclick: close }, '✕');
  const dialog = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('header', { class: 'bar' }, h('span', { class: 'icon-btn spacer' }), h('h2', { class: 'title' }, title), closeBtn),
    body);
  const backdrop = h('div', { class: 'modal-backdrop', onclick: (e: Event) => { if (e.target === backdrop) close(); } }, dialog);
  document.body.append(backdrop);
  behind.forEach((el) => { el.inert = true; });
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
