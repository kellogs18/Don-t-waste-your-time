import type { BuildingType } from '../engine/buildings';

/**
 * Hand-built 48×48 SVG illustrations. Static strings authored here (never
 * user data), so inserting them as markup is safe.
 */
const svg = (body: string) =>
  `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

const shadow = '<ellipse cx="24" cy="43" rx="17" ry="3" fill="#000" opacity=".1"/>';

const ART: Record<string, string> = {
  // ── classic skins ──
  'skin-house-classic': svg(`${shadow}
    <rect x="31" y="9" width="5" height="10" rx="1" fill="#9c5a43"/>
    <rect x="11" y="22" width="26" height="20" rx="2" fill="#fbefe0"/>
    <path d="M7 24 24 9l17 15z" fill="#c9714f" stroke="#a85a3c" stroke-width="1.5" stroke-linejoin="round"/>
    <rect x="21" y="30" width="7" height="12" rx="3" fill="#a85a3c"/>
    <rect x="14" y="27" width="5" height="5" rx="1" fill="#9cc7d8"/>
    <rect x="31" y="27" width="4" height="5" rx="1" fill="#9cc7d8"/>`),
  'skin-farm-classic': svg(`${shadow}
    <path d="M5 40c4-7 34-7 38 0z" fill="#b9cf86"/>
    ${[9, 15, 21, 27, 33, 39].map((x, i) => `<g transform="translate(${x} ${i % 2 ? 2 : 0})">
      <path d="M0 37V18" stroke="#b58f2e" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="0" cy="17" rx="2.6" ry="5" fill="#e9bf4f"/>
      <path d="M0 26l-3-3M0 30l3-3" stroke="#b58f2e" stroke-width="1.4" stroke-linecap="round"/></g>`).join('')}`),
  'skin-market-classic': svg(`${shadow}
    <rect x="9" y="22" width="30" height="20" rx="2" fill="#fbefe0"/>
    <rect x="12" y="32" width="24" height="5" rx="1.5" fill="#c99a6b"/>
    <circle cx="16" cy="31" r="2.2" fill="#e0715a"/><circle cx="21" cy="31" r="2.2" fill="#9dbe6b"/>
    <circle cx="26" cy="31" r="2.2" fill="#f0bd4f"/><circle cx="31" cy="31" r="2.2" fill="#e0715a"/>
    <path d="M6 22 9 12h30l3 10z" fill="#fffaf2"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => (i % 2 ? '' : `<path d="M${9 + i * 5} 12h5l-0.5 10h-6z" fill="#e7907c"/>`)).join('')}
    <path d="M6 22q3 4 6 0q3 4 6 0q3 4 6 0q3 4 6 0q3 4 6 0q3 4 6 0" fill="none" stroke="#e7907c" stroke-width="2"/>`),
  'skin-factory-classic': svg(`${shadow}
    <circle cx="35" cy="8" r="4" fill="#dfe4ea"/><circle cx="40" cy="5" r="3" fill="#e9edf1"/>
    <rect x="31" y="12" width="6" height="16" fill="#7d8b99"/>
    <path d="M7 42V22l8 5v-5l8 5v-5l8 5v15z" fill="#a3b0bd"/>
    <rect x="7" y="28" width="32" height="14" fill="#8d9aa8"/>
    <rect x="11" y="32" width="5" height="4" rx="1" fill="#f6d48a"/><rect x="20" y="32" width="5" height="4" rx="1" fill="#f6d48a"/>
    <rect x="29" y="32" width="5" height="4" rx="1" fill="#f6d48a"/>`),
  'skin-park-classic': svg(`${shadow}
    <path d="M6 41c3-5 33-5 36 0z" fill="#a7c592"/>
    <rect x="22" y="25" width="4" height="15" rx="1.5" fill="#8a6a4d"/>
    <circle cx="24" cy="18" r="11" fill="#86b07a"/><circle cx="17" cy="22" r="7" fill="#7aa66e"/><circle cx="31" cy="22" r="7" fill="#93bc85"/>
    <circle cx="20" cy="15" r="2" fill="#f2a7a0"/><circle cx="29" cy="19" r="2" fill="#f2a7a0"/>
    <rect x="31" y="35" width="10" height="2" rx="1" fill="#b4875c"/><path d="M32 37v3M40 37v3" stroke="#b4875c" stroke-width="1.5"/>`),
  'skin-well-classic': svg(`${shadow}
    <path d="M11 14 24 6l13 8z" fill="#9b87c4"/>
    <path d="M14 14v14M34 14v14" stroke="#8a6a4d" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M14 18h20" stroke="#8a6a4d" stroke-width="1.6"/>
    <path d="M24 18v6" stroke="#6b5a4a" stroke-width="1"/><rect x="21.5" y="24" width="5" height="4" rx="1" fill="#b4875c"/>
    <rect x="10" y="28" width="28" height="14" rx="4" fill="#c9c0d9"/>
    <path d="M10 33h28M17 28v5M27 28v5M22 33v9M32 33v9M14 37h0" stroke="#a99dc0" stroke-width="1.2"/>
    <ellipse cx="24" cy="28.5" rx="12" ry="2.5" fill="#7fb0d6"/>`),
  // ── alternate skins ──
  'skin-house-cottage': svg(`${shadow}
    <rect x="11" y="24" width="26" height="18" rx="3" fill="#fff4e3"/>
    <path d="M6 27C8 13 40 13 42 27c-3 2-33 2-36 0z" fill="#e2b45f" stroke="#c4953f" stroke-width="1.4"/>
    <path d="M10 22q4 2 8 0q4 2 8 0q4 2 8 0q4 2 6 0" fill="none" stroke="#c4953f" stroke-width="1"/>
    <path d="M20 42v-7a4 4 0 0 1 8 0v7z" fill="#8e9f6a"/>
    <circle cx="16" cy="32" r="3" fill="#9cc7d8" stroke="#c4953f"/><circle cx="33" cy="32" r="3" fill="#9cc7d8" stroke="#c4953f"/>
    <circle cx="10" cy="41" r="2" fill="#f2a7a0"/><circle cx="38" cy="41" r="2" fill="#f4c66d"/>`),
  'skin-farm-windmill': svg(`${shadow}
    <path d="M5 41c4-6 34-6 38 0z" fill="#e3c873"/>
    <path d="M18 42 20 20h8l2 22z" fill="#f2e2c4"/><path d="M22 42v-6a2 2 0 0 1 4 0v6z" fill="#a0764f"/>
    <path d="M19 21 24 15l5 6z" fill="#c9714f"/>
    <g transform="translate(24 18)" fill="#fffaf2" stroke="#b9a47a" stroke-width="1">
      <path d="M0 0 2-14h-4z" transform="rotate(20)"/><path d="M0 0 2-14h-4z" transform="rotate(110)"/>
      <path d="M0 0 2-14h-4z" transform="rotate(200)"/><path d="M0 0 2-14h-4z" transform="rotate(290)"/></g>
    <circle cx="24" cy="18" r="2" fill="#a0764f"/>`),
  'skin-market-bakery': svg(`${shadow}
    <rect x="9" y="18" width="30" height="24" rx="3" fill="#fbe3d4"/>
    <path d="M7 20a17 9 0 0 1 34 0z" fill="#e7907c"/>
    <path d="M7 20q4 4 8.5 0q4 4 8.5 0q4 4 8.5 0q4 4 8.5 0" fill="#fffaf2"/>
    <rect x="13" y="27" width="10" height="8" rx="1.5" fill="#9cc7d8"/>
    <path d="M27 42V30h8v12z" fill="#a0764f"/>
    <ellipse cx="18" cy="12" rx="6" ry="3.2" fill="#d9a35c"/><path d="M14 12l1.5-2M18 12l1.5-2M22 12l1-2" stroke="#b57e3b" stroke-width="1"/>`),
  'skin-factory-workshop': svg(`${shadow}
    <path d="M8 42V20l16-9 16 9v22z" fill="#b97f66"/>
    <path d="M8 26h32M8 32h32M8 38h32M16 20v6M28 20v6M22 26v6M34 26v6M16 32v6M28 32v6" stroke="#9e6a54" stroke-width=".8"/>
    <circle cx="24" cy="25" r="6" fill="#8d9aa8"/><circle cx="24" cy="25" r="2.4" fill="#b97f66"/>
    <path d="M24 17v3M24 30v3M16 25h3M29 25h3M18.5 19.5l2 2M27.5 28.5l2 2M29.5 19.5l-2 2M20.5 28.5l-2 2" stroke="#8d9aa8" stroke-width="2.4"/>
    <rect x="18" y="34" width="12" height="8" rx="1" fill="#7d8b99"/>`),
  'skin-park-pond': svg(`${shadow}
    <path d="M5 41c3-6 35-6 38 0z" fill="#a7c592"/>
    <ellipse cx="22" cy="36" rx="13" ry="5" fill="#8fc1dc"/><ellipse cx="20" cy="35" rx="6" ry="1.4" fill="#bfe0ef"/>
    <path d="M37 38V26M40 38V28M34 38v-9" stroke="#7a9a5c" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse cx="37" cy="25" rx="1.4" ry="3" fill="#8a6a4d"/>
    <circle cx="12" cy="20" r="8" fill="#86b07a"/><rect x="11" y="26" width="2.5" height="7" fill="#8a6a4d"/>
    <path d="M24 33a2.5 2 0 0 1 5 0c0 1.5-5 1.5-5 0z" fill="#fff"/><circle cx="28" cy="31.5" r="1.5" fill="#fff"/><path d="M29.3 31.5h1.5" stroke="#f0bd4f" stroke-width="1"/>`),
  'skin-well-fountain': svg(`${shadow}
    <ellipse cx="24" cy="38" rx="17" ry="5" fill="#c9c0d9"/><ellipse cx="24" cy="36" rx="14" ry="3.5" fill="#8fc1dc"/>
    <rect x="22" y="20" width="4" height="16" fill="#b8acd0"/>
    <ellipse cx="24" cy="22" rx="9" ry="2.6" fill="#c9c0d9"/><ellipse cx="24" cy="21.3" rx="7" ry="1.6" fill="#8fc1dc"/>
    <path d="M24 18c-3-6-8-6-10 2M24 18c3-6 8-6 10 2" fill="none" stroke="#8fc1dc" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M24 19V9" stroke="#8fc1dc" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="8" r="2" fill="#bfe0ef"/>`),
  // ── decorations ──
  'deco-trees': svg(`<path d="M24 6 14 22h5l-7 10h24l-7-10h5z" fill="#7aa66e"/><rect x="22" y="32" width="4" height="8" fill="#8a6a4d"/>`),
  'deco-flowers': svg(`${[12, 24, 36].map((x, i) => `<path d="M${x} 42V26" stroke="#7a9a5c" stroke-width="2"/><path d="M${x - 5} 20c0 6 10 6 10 0l-2.5 2-2.5-4-2.5 4z" fill="${['#e99a86', '#f4c66d', '#c8a2d8'][i]}"/>`).join('')}`),
  'deco-lamps': svg(`<path d="M24 42V14" stroke="#4d5a52" stroke-width="2.4"/><path d="M18 14h12l-2-6h-8z" fill="#4d5a52"/><circle cx="24" cy="12" r="6" fill="#f6d48a" opacity=".45"/><rect x="20" y="40" width="8" height="3" rx="1" fill="#4d5a52"/>`),
  'deco-fountains': svg(`<ellipse cx="24" cy="38" rx="14" ry="4" fill="#c9c0d9"/><ellipse cx="24" cy="36.5" rx="11" ry="2.5" fill="#8fc1dc"/><path d="M24 36V20M24 20c-3-5-8-4-9 2M24 20c3-5 8-4 9 2" fill="none" stroke="#8fc1dc" stroke-width="2" stroke-linecap="round"/>`),
  'deco-lanterns': svg(`<path d="M4 10q20 8 40 0" stroke="#6b5a4a" stroke-width="1.4" fill="none"/>${[[12, 13, '#f2c46d'], [24, 15, '#e58e5e'], [36, 13, '#f2c46d']].map(([x, y, c]) => `<path d="M${x} ${y}v3" stroke="#6b5a4a"/><rect x="${Number(x) - 5}" y="${Number(y) + 3}" width="10" height="13" rx="5" fill="${c}"/><path d="M${Number(x) - 5} ${Number(y) + 9.5}h10" stroke="#fff6da" stroke-width=".8" opacity=".7"/><circle cx="${x}" cy="${Number(y) + 9.5}" r="8" fill="#ffe9a8" opacity=".25"/>`).join('')}`),
  'deco-benches': svg(`<rect x="8" y="24" width="32" height="4" rx="2" fill="#b4875c"/><rect x="8" y="31" width="32" height="4" rx="2" fill="#b4875c"/><path d="M12 35v7M36 35v7M12 28v3M36 28v3" stroke="#6b5a4a" stroke-width="2.4"/>`),
};

export function buildingArt(type: BuildingType, skin?: string): string {
  return ART[skin ?? ''] ?? ART[`skin-${type}-classic`];
}

export function artById(id: string): string | undefined {
  return ART[id];
}

/** As a data: URL, for drawing into a canvas (share cards). */
export function artDataUrl(markup: string): string {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup);
}
