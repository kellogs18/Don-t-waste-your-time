/**
 * Plot's icon set: 24×24 SVGs drawn in the same hand-made style as the
 * building art (rounded 1.8px ink strokes, soft palette fills). Replaces
 * emoji, which render differently on every platform. Icons are decorative
 * (aria-hidden); the text next to them, or the button's aria-label, carries
 * the meaning.
 */
const INK = 'currentColor';
const S = `stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`;

const ICONS = {
  // ── destinations ──
  battle: `<path d="M5 19 17 7M17 7l2-3-3 1M8 16l-3 3" ${S} fill="none"/><path d="M19 19 7 7M7 7 5 4l3 1M16 16l3 3" ${S} fill="none"/><path d="M6.5 14.5l3 3M17.5 14.5l-3 3" ${S}/>`,
  village: `<path d="M3 20V12l5-4 5 4v8z" fill="#F3E3CF" ${S}/><path d="M2 12.5 8 7.5l6 5" fill="none" ${S}/><path d="M13 20v-6l4-3 4 3v6z" fill="#F1E2B6" ${S}/><path d="M7 20v-4h2v4M16 20v-3h2v3" ${S} fill="none"/>`,
  story: `<path d="M3 5.5 8.5 4l7 2 5.5-1.5v14L15.5 20l-7-2L3 19.5z" fill="#E6EEDA" ${S}/><path d="M8.5 4v14M15.5 6v14" ${S} fill="none"/><circle cx="12" cy="10" r="1.6" fill="#E99A86"/>`,
  cards: `<rect x="3.5" y="6" width="11" height="15" rx="2.2" fill="#FFFEFA" ${S} transform="rotate(-8 9 13.5)"/><rect x="9" y="3.5" width="11" height="15" rx="2.2" fill="#F3E3CF" ${S} transform="rotate(8 14.5 11)"/>`,
  community: `<circle cx="8.5" cy="8" r="3" fill="#F3D2B8" ${S}/><circle cx="16" cy="9" r="2.6" fill="#E8B994" ${S}/><path d="M3 19.5c.6-3.6 2.8-5.5 5.5-5.5s4.9 1.9 5.5 5.5M13 15c.9-.7 1.9-1 3-1 2.4 0 4.3 1.7 5 5" fill="none" ${S}/>`,
  // ── resources ──
  coins: `<ellipse cx="12" cy="15.5" rx="7.5" ry="3.5" fill="#E3B95A" ${S}/><path d="M4.5 12v3.5M19.5 12v3.5" ${S}/><ellipse cx="12" cy="12" rx="7.5" ry="3.5" fill="#F2CF7A" ${S}/><path d="M10 12h4" ${S}/>`,
  timber: `<rect x="3" y="8" width="15" height="8" rx="3" fill="#C08A5B" ${S}/><ellipse cx="18" cy="12" rx="3" ry="4" fill="#E8C9A0" ${S}/><path d="M18 11v2M7 10.5l4 1.2" ${S}/>`,
  stone: `<path d="M4 17.5 6 9l5-3.5 6 2 3 6-2.5 4.5z" fill="#B7BCC2" ${S}/><path d="M11 5.5 12 11l5.5 4M12 11l-6 2" ${S} fill="none"/>`,
  community_pts: `<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" fill="#F2B6A6" ${S}/>`,
  // ── status ──
  trophy: `<path d="M7 4h10v4.5a5 5 0 0 1-10 0z" fill="#F2CF7A" ${S}/><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 4M17 6h2.5a2.5 2.5 0 0 1-2.6 4M12 13.5V17M8.5 20h7M9.5 17h5v3h-5z" fill="none" ${S}/>`,
  flame: `<path d="M12 21c-3.9 0-6.5-2.6-6.5-6 0-3.8 3.2-5.6 4-9.5 2.7 1.7 3.7 4 3.3 6.3 1-.5 1.8-1.5 2.1-2.8 1.7 1.6 3.6 3.8 3.6 6.4 0 3.2-2.6 5.6-6.5 5.6z" fill="#F2A07B" ${S}/><path d="M12 21c-1.7 0-2.8-1.2-2.8-2.6 0-1.6 1.4-2.5 2.6-4 1.3 1.3 3 2.4 3 4.1 0 1.4-1.2 2.5-2.8 2.5z" fill="#F7D27A"/>`,
  snow: `<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6.5l2.5-2M9.5 19.5 12 17.5l2.5 2" fill="none" stroke="#6E9BC0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  bulb: `<path d="M8.8 15.2C7.1 14 6 12.3 6 10.2a6 6 0 0 1 12 0c0 2.1-1.1 3.8-2.8 5V17H8.8z" fill="#F7D27A" ${S}/><path d="M9.5 20h5M12 13v-3l-1.5-1.2M12 10l1.5-1.2" fill="none" ${S}/>`,
  target: `<circle cx="12" cy="12" r="8.5" fill="#FFFEFA" ${S}/><circle cx="12" cy="12" r="5" fill="#F2B6A6" ${S}/><circle cx="12" cy="12" r="1.6" fill="${INK}"/>`,
  notebook: `<rect x="5" y="3" width="14" height="18" rx="2" fill="#E8D9BE" ${S}/><path d="M9 3v18M12 8h4M12 11.5h4" ${S} fill="none"/>`,
  lock: `<rect x="5.5" y="10.5" width="13" height="10" rx="2.2" fill="#E7E0D0" ${S}/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" ${S}/><circle cx="12" cy="15.5" r="1.4" fill="${INK}"/>`,
} as const;

export type IconName = keyof typeof ICONS;

export function iconSvg(name: IconName, size = 20): string {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
}

/** An inline icon element. Static markup authored above, never user data. */
export function icon(name: IconName, size = 20, cls = ''): HTMLSpanElement {
  const s = document.createElement('span');
  s.className = 'icon' + (cls ? ' ' + cls : '');
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = iconSvg(name, size);
  return s;
}

/** League medal: a ribbon medal in the league colour with a symbol per tier. */
const LEAGUE_MARK = [
  '<path d="M12 9.2c-1.6 1.3-2.2 3-1.6 4.6 1.8-.2 3-1.5 3.2-3.3M10.4 13.8 9 15.5" fill="none" stroke="#3A3A33" stroke-width="1.3" stroke-linecap="round"/>', // wood: leaf
  '<circle cx="10.6" cy="12.8" r="1.4" fill="#3A3A33"/><circle cx="13.4" cy="11.4" r="1.1" fill="#3A3A33"/><circle cx="13.2" cy="14.2" r=".9" fill="#3A3A33"/>', // stone: pebbles
  '<path d="M12 9l.9 2 2.2.3-1.6 1.5.4 2.2-1.9-1-1.9 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#3A3A33"/>', // bronze: star
  '<path d="M12 8.6l.9 2 2.2.3-1.6 1.5.4 2.2-1.9-1-1.9 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#3A3A33"/><path d="M9.5 16h5" stroke="#3A3A33" stroke-width="1.2" stroke-linecap="round"/>', // silver
  '<path d="M12 8.4l.9 2 2.2.3-1.6 1.5.4 2.2-1.9-1-1.9 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#3A3A33"/><path d="M9.5 15.6h5M10.3 17h3.4" stroke="#3A3A33" stroke-width="1.1" stroke-linecap="round"/>', // gold
  '<path d="M12 8.6l3 3.4-3 4.4-3-4.4z" fill="#FFFFFF" stroke="#3A3A33" stroke-width="1.2" stroke-linejoin="round"/><path d="M9 12h6" stroke="#3A3A33" stroke-width="1"/>', // crystal
  '<path d="M8.6 15.4 8 10l2.3 1.8L12 9l1.7 2.8L16 10l-.6 5.4z" fill="#F7D27A" stroke="#3A3A33" stroke-width="1.2" stroke-linejoin="round"/>', // master: crown
];
export function leagueMedal(index: number, color: string, size = 20): HTMLSpanElement {
  const s = document.createElement('span');
  s.className = 'icon medal';
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false"><path d="M8 2.5h3l1 4-2 .6zM16 2.5h-3l-1 4 2 .6z" fill="${color}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="12" cy="13" r="7" fill="${color}" stroke="${INK}" stroke-width="1.6"/><circle cx="12" cy="13" r="5" fill="#FFFFFF" opacity=".35"/>${LEAGUE_MARK[index] ?? ''}</svg>`;
  return s;
}
