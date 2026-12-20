import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Text colour tokens must meet WCAG 2.2 AA (4.5:1) on every background they sit on, in every theme.
const css = readFileSync(new URL('../src/ui/styles.css', import.meta.url), 'utf8');
const tokens = (block: string) => Object.fromEntries([...block.matchAll(/--([a-z-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
const rootBlock = css.slice(css.indexOf(':root'), css.indexOf('}', css.indexOf(':root')));
const root = tokens(rootBlock);
const themes: Record<string, Record<string, string>> = { countryside: root };
for (const m of css.matchAll(/\[data-theme='(\w+)'\]\s*\{([^}]*)\}/g)) themes[m[1]] = { ...root, ...tokens(m[2]) };

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe('colour contrast tokens (WCAG 2.2 AA)', () => {
  expect(Object.keys(themes).length).toBeGreaterThanOrEqual(7);
  for (const [name, t] of Object.entries(themes)) {
    it(`${name}: text tokens ≥ 4.5:1 on bg, surface and lot`, () => {
      for (const fg of ['ink', 'muted', 'primary-strong', 'pos', 'neg']) {
        for (const bg of ['bg', 'surface', 'lot']) expect(ratio(t[fg], t[bg]), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    });
    it(`${name}: filled-button text ≥ 4.5:1`, () => {
      expect(ratio(t['primary-ink'] ?? '#FFFFFF', t['primary-strong'])).toBeGreaterThanOrEqual(4.5);
    });
  }
});
