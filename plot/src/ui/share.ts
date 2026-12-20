import { BUILDING_TYPES, BUILDINGS, CELLS, type BuildingType, type Grid } from '../engine/buildings';
import { getSelection } from '../storage/persist';
import type { Distribution } from '../storage/stats';
import { artDataUrl, buildingArt } from './art';
import { h, toast } from './dom';
import { modal } from './modal';

export interface CardData {
  label: string; // "Daily #3 · 22 Dec" / "Free play" / "Friend challenge"
  name: string;
  score: number;
  grid: Grid;
  distribution: Distribution;
  url: string;
}

const W = 1080, H = 1350;

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, hh: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, hh, r);
}

const css = (name: string, fallback: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

/** Draw the share card locally on a canvas (no network). */
export async function renderCard(d: CardData): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const skins = getSelection().skins;
  const imgs = new Map<BuildingType, HTMLImageElement>();
  await Promise.all(BUILDING_TYPES.map(async (t) => imgs.set(t, await loadImg(artDataUrl(buildingArt(t, skins[t]))))));

  const bg = css('--bg', '#F7F4EC'), surface = css('--surface', '#FFFEFA'), ink = css('--ink', '#343A35');
  const muted = css('--muted', '#8A9189'), primary = css('--primary', '#668F78'), ground = css('--ground', '#cfe0bf'), lot = css('--lot', '#e9f0dc');
  const font = (w: number, s: number) => `${w} ${s}px ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif`;

  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = surface; rr(ctx, 40, 40, W - 80, H - 80, 48); ctx.fill();

  ctx.fillStyle = primary; ctx.font = font(900, 64); ctx.textBaseline = 'alphabetic';
  ctx.fillText('PLOT', 96, 150);
  ctx.fillStyle = muted; ctx.font = font(600, 36); ctx.textAlign = 'right';
  ctx.fillText(d.label, W - 96, 148);
  ctx.textAlign = 'left';

  ctx.fillStyle = ink; ctx.font = font(800, 56);
  ctx.fillText(d.name, 96, 250, W - 420);
  ctx.textAlign = 'right'; ctx.fillStyle = primary; ctx.font = font(900, 120);
  ctx.fillText(String(d.score), W - 150, 270);
  ctx.fillStyle = muted; ctx.font = font(700, 36); ctx.fillText('pts', W - 96, 268);
  ctx.textAlign = 'left';

  // City board
  const bx = 150, by = 320, size = W - 300, gap = 14, pad = 22;
  const tile = (size - pad * 2 - gap * 4) / 5;
  ctx.fillStyle = ground; rr(ctx, bx, by, size, size, 36); ctx.fill();
  for (let i = 0; i < CELLS; i++) {
    const x = bx + pad + (i % 5) * (tile + gap), y = by + pad + Math.floor(i / 5) * (tile + gap);
    const t = d.grid[i];
    ctx.fillStyle = t ? mix(BUILDINGS[t].color, surface, 0.35) : lot;
    rr(ctx, x, y, tile, tile, 18); ctx.fill();
    if (t) {
      ctx.fillStyle = BUILDINGS[t].color; rr(ctx, x, y + tile - 10, tile, 10, 5); ctx.fill();
      ctx.drawImage(imgs.get(t)!, x + tile * 0.12, y + tile * 0.06, tile * 0.76, tile * 0.76);
    }
  }

  // Distribution
  const types = BUILDING_TYPES.filter((t) => d.distribution[t] > 0);
  const slotW = (W - 192) / Math.max(types.length, 1);
  types.forEach((t, k) => {
    const x = 96 + k * slotW + slotW / 2;
    ctx.drawImage(imgs.get(t)!, x - 36, 1130, 72, 72);
    ctx.fillStyle = ink; ctx.font = font(800, 32); ctx.textAlign = 'center';
    ctx.fillText(`×${d.distribution[t]}`, x, 1238);
  });
  ctx.textAlign = 'center'; ctx.fillStyle = muted; ctx.font = font(600, 30);
  ctx.fillText(`Build a little world — play Plot at ${d.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}`, W / 2, 1290, W - 160);
  return canvas;
}

function mix(hex: string, base: string, amt: number): string {
  const p = (c: string) => { const m = /^#?([0-9a-f]{6})$/i.exec(c.trim()); const n = m ? parseInt(m[1], 16) : 0xffffff; return [n >> 16, (n >> 8) & 255, n & 255]; };
  const a = p(hex), b = p(base);
  return `rgb(${a.map((v, i) => Math.round(v * amt + b[i] * (1 - amt))).join(',')})`;
}

/**
 * Share sheet: image card (Web Share with files where supported), text share,
 * clipboard copy and image download. Nothing is shared without a tap.
 */
export async function shareSheet(d: CardData, text: string, extra?: HTMLElement) {
  const imgBox = h('div', { class: 'card-preview' }, h('p', { class: 'muted center' }, 'Drawing your city card…'));
  const actions = h('div', { class: 'row' });
  const body = h('div', { class: 'share-sheet' }, imgBox, actions, extra ?? null,
    h('details', {}, h('summary', {}, 'Text version'), h('pre', { class: 'share-text' }, text)));
  modal('Share your city', body);

  const copyText = async () => {
    try { await navigator.clipboard.writeText(text); toast('Copied to clipboard'); }
    catch { toast('Couldn’t copy — select the text version below'); (body.querySelector('details') as HTMLDetailsElement).open = true; }
  };

  let file: File | null = null;
  try {
    const canvas = await renderCard(d);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
    if (blob) {
      file = new File([blob], 'plot-city.png', { type: 'image/png' });
      const url = URL.createObjectURL(blob);
      imgBox.replaceChildren(h('img', { src: url, alt: `City card: ${d.name}, ${d.score} points` }));
      actions.append(h('a', { class: 'btn ghost', href: url, download: 'plot-city.png' }, '⬇ Save image'));
    }
  } catch {
    imgBox.replaceChildren(h('p', { class: 'muted center' }, 'Couldn’t draw the image here — the text version still works.'));
  }

  if (file && navigator.canShare?.({ files: [file] })) {
    actions.prepend(h('button', { class: 'btn primary', type: 'button', onclick: async () => {
      try { await navigator.share({ files: [file!], text }); } catch { /* cancelled */ }
    } }, '📤 Share card'));
  } else if ('share' in navigator) {
    actions.prepend(h('button', { class: 'btn primary', type: 'button', onclick: async () => {
      try { await navigator.share({ text }); } catch { /* cancelled */ }
    } }, '📤 Share'));
  }
  actions.append(h('button', { class: 'btn ghost', type: 'button', onclick: copyText }, '📋 Copy text'));
}
