import { BUILDINGS_V, DISTRICTS, type VillageState } from '../meta/village';

/**
 * Isometric village, drawn as SVG from fixed shapes and numbers only (no
 * user text ever goes into the markup). 4 lots per row; each district is
 * one or two rows.
 */
const TW = 80, TH = 40, COLS = 4;
const OX = 200, OY = 90;
export const VILLAGE_VIEWBOX = '0 10 400 270';

export function lotCentre(i: number): [number, number] {
  const col = i % COLS, row = Math.floor(i / COLS);
  return [OX + (col - row) * (TW / 2), OY + (col + row) * (TH / 2)];
}

const diamond = (cx: number, cy: number, a: number, b: number) => `${cx},${cy - b} ${cx + a},${cy} ${cx},${cy + b} ${cx - a},${cy}`;

function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/** An iso box with a pyramid roof. Returns SVG markup. */
function box(cx: number, cy: number, a: number, b: number, H: number, wall: string, roof: string, roofH = 12): string {
  const top = cy - H;
  const apex = `${cx},${top - roofH}`;
  return `<polygon points="${cx - a},${top} ${cx},${top + b} ${cx},${cy + b} ${cx - a},${cy}" fill="${shade(wall, 0.86)}" stroke="#5a5048" stroke-width=".6"/>
    <polygon points="${cx},${top + b} ${cx + a},${top} ${cx + a},${cy} ${cx},${cy + b}" fill="${wall}" stroke="#5a5048" stroke-width=".6"/>
    <polygon points="${cx - a},${top} ${cx},${top - b} ${apex}" fill="${shade(roof, 1.08)}"/>
    <polygon points="${cx},${top - b} ${cx + a},${top} ${apex}" fill="${shade(roof, 1.15)}"/>
    <polygon points="${cx - a},${top} ${cx},${top + b} ${apex}" fill="${shade(roof, 0.85)}" stroke="#5a5048" stroke-width=".6"/>
    <polygon points="${cx},${top + b} ${cx + a},${top} ${apex}" fill="${roof}" stroke="#5a5048" stroke-width=".6"/>`;
}

const tree = (x: number, y: number, s = 1) => `<rect x="${x - 1}" y="${y - 6 * s}" width="2" height="${6 * s}" fill="#7a5a44"/><circle cx="${x}" cy="${y - 9 * s}" r="${6 * s}" fill="#7aa66e" stroke="#5f8a55" stroke-width=".6"/>`;

function buildingSvg(id: keyof typeof BUILDINGS_V, level: number, cx: number, cy: number, festival: boolean): string {
  const d = BUILDINGS_V[id];
  const H = 12 + level * 7;
  switch (id) {
    case 'park':
      return `<polygon points="${diamond(cx, cy, 30, 15)}" fill="#A9CF95"/>${tree(cx - 12, cy + 2)}${tree(cx + 10, cy - 2, 1.1)}${level >= 2 ? tree(cx, cy + 8, 0.9) : ''}${level >= 3 ? `<circle cx="${cx + 2}" cy="${cy - 6}" r="4" fill="#8FC1DC"/>` : ''}`;
    case 'farm':
      return `<polygon points="${diamond(cx, cy, 32, 16)}" fill="#E8CF85"/>${[0, 1, 2].map((k) => `<line x1="${cx - 24 + k * 8}" y1="${cy + 4 - k * 4}" x2="${cx + 0 + k * 8}" y2="${cy + 16 - k * 4}" stroke="#C9A24A" stroke-width="2"/>`).join('')}${box(cx + 10, cy - 4, 10, 5, 8 + level * 4, d.color, d.roof, 7)}`;
    case 'townhall':
      return `${box(cx, cy, 24, 12, H, d.color, d.roof)}${box(cx, cy - H - 4, 7, 3.5, 14 + level * 2, d.color, d.roof, 8)}<line x1="${cx}" y1="${cy - H - 30 - level * 2}" x2="${cx}" y2="${cy - H - 42 - level * 2}" stroke="#5a5048"/><path d="M${cx} ${cy - H - 42 - level * 2}l8 3-8 3z" fill="#E99A86"/>`;
    case 'station':
      return `${box(cx, cy, 28, 14, 14 + level * 4, d.color, d.roof, 8)}<rect x="${cx + 8}" y="${cy - 34 - level * 4}" width="4" height="10" fill="#7a5a44"/><line x1="${cx - 30}" y1="${cy + 14}" x2="${cx + 2}" y2="${cy + 30}" stroke="#8A7A66" stroke-width="3"/>`;
    case 'factory':
      return `${box(cx, cy, 24, 12, H, d.color, d.roof, 8)}<rect x="${cx + 10}" y="${cy - H - 22}" width="5" height="18" fill="#8C9BAA" stroke="#5a5048" stroke-width=".6"/><circle cx="${cx + 13}" cy="${cy - H - 27}" r="4" fill="#E6E6E6" opacity=".8"/>`;
    case 'waterworks':
      return `${box(cx - 6, cy + 3, 18, 9, H - 6, d.color, d.roof, 8)}<ellipse cx="${cx + 14}" cy="${cy - 18 - level * 3}" rx="8" ry="4" fill="#8FC1DC" stroke="#5a5048" stroke-width=".6"/><rect x="${cx + 6}" y="${cy - 18 - level * 3}" width="16" height="${16 + level * 3}" fill="#6E9BC0" stroke="#5a5048" stroke-width=".6"/>`;
    case 'festival':
      return `<polygon points="${diamond(cx, cy, 32, 16)}" fill="#EAD9AE"/><path d="M${cx - 26} ${cy - 14}q26 12 52 0" stroke="#6b5a4a" fill="none"/>${[-16, 0, 16].map((dx, k) => `<rect x="${cx + dx - 3}" y="${cy - 12 + (k === 1 ? 5 : 1)}" width="6" height="8" rx="3" fill="${k === 1 ? '#E58E5E' : '#F2C46D'}"/>${festival ? `<circle cx="${cx + dx}" cy="${cy - 8 + (k === 1 ? 5 : 1)}" r="8" fill="#FFE29A" opacity=".35"/>` : ''}`).join('')}<polygon points="${diamond(cx, cy + 4, 10, 5)}" fill="#C9C0D9"/><rect x="${cx - 1.5}" y="${cy - 12}" width="3" height="16" fill="#8A7A66"/>`;
    default:
      return box(cx, cy, id === 'house' ? 18 : 24, id === 'house' ? 9 : 12, id === 'house' ? 8 + level * 6 : H, d.color, d.roof);
  }
}

export function villageSvg(v: VillageState, open: Set<string>, opts: { selected?: number | null } = {}): string {
  const festival = v.lots.some((l) => l.building === 'festival');
  const tiles: string[] = [];
  const things: { y: number; svg: string }[] = [];
  v.lots.forEach((l, i) => {
    const [cx, cy] = lotCentre(i);
    const isOpen = open.has(l.district);
    const district = DISTRICTS.findIndex((d) => d.id === l.district);
    const ground = !isOpen ? '#CFCBC0' : ['#CFE0BF', '#C6DCC8', '#DCD6BE', '#D6D2C6'][district];
    tiles.push(`<polygon class="lot-tile" data-lot="${i}" points="${diamond(cx, cy, TW / 2 - 2, TH / 2 - 1)}" fill="${ground}" stroke="${opts.selected === i ? '#343A35' : '#FFFFFF'}" stroke-width="${opts.selected === i ? 2 : 1}"/>`);
    if (l.building) things.push({ y: cy, svg: buildingSvg(l.building, l.level, cx, cy, festival) });
    else if (!isOpen && i % 4 === 0) things.push({ y: cy, svg: `<g transform="translate(${cx - 6} ${cy - 8})"><rect x="1.5" y="6" width="9" height="7.5" rx="1.6" fill="#E7E0D0" stroke="#5a5048" stroke-width="1.2"/><path d="M3.5 6V4.4a2.5 2.5 0 0 1 5 0V6" fill="none" stroke="#5a5048" stroke-width="1.2"/></g>` });
  });
  things.sort((a, b) => a.y - b.y);
  const sky = festival ? '<rect width="400" height="330" fill="#E9E4F0"/>' : '';
  return `<svg viewBox="${VILLAGE_VIEWBOX}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${sky}
    <path d="M10 268 C 120 250, 280 285, 390 262" stroke="#A8CFE0" stroke-width="10" fill="none" opacity=".7"/>
    ${tiles.join('')}${things.map((t) => t.svg).join('')}</svg>`;
}
