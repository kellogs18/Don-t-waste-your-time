/**
 * Motion helpers (see the motion tokens in styles.css). Screens use only these:
 * the four entrance presets, the odometer, and the success pop. Reduce motion is
 * handled in CSS (html.rm), so callers never branch on it.
 */
export type Preset = 'rise' | 'slide' | 'pop' | 'fade';

/** Mark an element to enter with a preset at stagger index i. */
export function enter<T extends HTMLElement>(el: T, preset: Preset = 'rise', i = 0): T {
  el.classList.add(`m-${preset}`);
  el.style.setProperty('--i', String(i));
  return el;
}

/** Cascade: give a screen's top-level blocks rise entrances in reading order. */
export function cascade(root: HTMLElement, skip = '.tabbar, .modal-backdrop') {
  let i = 0;
  for (const child of Array.from(root.children) as HTMLElement[]) {
    if (child.matches(skip)) continue;
    if (child.classList.contains('m-rise') || child.classList.contains('m-pop') || child.classList.contains('m-slide') || child.classList.contains('m-fade')) { i++; continue; }
    enter(child, 'rise', i++);
  }
}

/**
 * Odometer: a number whose digit columns roll to new values. The visible digits are
 * aria-hidden; the element keeps a plain-text accessible name.
 */
export function odometer(value: number, cls = ''): HTMLSpanElement & { set(v: number): void } {
  const el = document.createElement('span') as HTMLSpanElement & { set(v: number): void };
  el.className = 'odo-wrap' + (cls ? ' ' + cls : '');
  const label = document.createElement('span');
  label.className = 'sr-only';
  const vis = document.createElement('span');
  vis.className = 'odo';
  vis.setAttribute('aria-hidden', 'true');
  el.append(label, vis);
  el.set = (v: number) => {
    label.textContent = String(v);
    const s = String(Math.abs(Math.trunc(v)));
    const neg = v < 0;
    // Rebuild columns only when the digit count changes; otherwise just roll them.
    const want = s.length + (neg ? 1 : 0);
    if (vis.childElementCount !== want) {
      vis.replaceChildren();
      if (neg) { const sign = document.createElement('span'); sign.className = 'odo-col odo-sign'; sign.textContent = '−'; vis.append(sign); }
      for (let k = 0; k < s.length; k++) {
        const col = document.createElement('span');
        col.className = 'odo-col';
        const strip = document.createElement('span');
        for (let d = 0; d <= 9; d++) { const n = document.createElement('i'); n.textContent = String(d); strip.append(n); }
        col.append(strip);
        vis.append(col);
      }
    }
    const cols = Array.from(vis.querySelectorAll<HTMLElement>('.odo-col:not(.odo-sign) > span'));
    cols.forEach((strip, k) => {
      strip.style.setProperty('--d', String(cols.length - 1 - k)); // right to left
      strip.style.transform = `translateY(-${Number(s[k]) * 1.15}em)`;
    });
  };
  el.set(value);
  return el;
}

/** Success pop on an element (e.g. a just-built lot). Restarts if already running. */
export function successPop(el: Element) {
  el.classList.remove('success-pop');
  void (el as HTMLElement).offsetWidth;
  el.classList.add('success-pop');
}

/** Count-up for a big number's first appearance: rolls from 0 once the element is on screen. */
export function countUp(value: number, cls = '') {
  const o = odometer(0, cls);
  requestAnimationFrame(() => requestAnimationFrame(() => o.set(value)));
  return o;
}
