import type { CharacterId } from '../story/types';

/**
 * Small SVG portraits drawn from each character's illustration notes
 * (CHARACTER_GUIDE.md). 64×64, flat shapes, no external assets.
 */
const face = (skin: string) => `<circle cx="32" cy="34" r="15" fill="${skin}"/>`;
const eyes = (y = 33) => `<circle cx="26.5" cy="${y}" r="1.6" fill="#343A35"/><circle cx="37.5" cy="${y}" r="1.6" fill="#343A35"/>`;
const smile = (y = 40) => `<path d="M27.5 ${y}q4.5 3.5 9 0" stroke="#343A35" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
const cheeks = `<circle cx="23.5" cy="38" r="2.2" fill="#E99A86" opacity=".45"/><circle cx="40.5" cy="38" r="2.2" fill="#E99A86" opacity=".45"/>`;
const body = (c: string) => `<path d="M12 64c0-11 9-16 20-16s20 5 20 16z" fill="${c}"/>`;

const PORTRAITS: Record<CharacterId, string> = {
  elias: `${body('#6E7787')}<path d="M27 48l5 7 5-7" fill="#E9E4D8"/>${face('#F1CDB0')}
    <path d="M17 26h30l-3-8H20z" fill="#2F4058"/><rect x="15" y="25" width="34" height="4" rx="2" fill="#24344A"/><rect x="29" y="19.5" width="6" height="4" rx="1" fill="#C9A45C"/>
    <circle cx="26.5" cy="33" r="4" fill="none" stroke="#5A5F66" stroke-width="1.3"/><circle cx="37.5" cy="33" r="4" fill="none" stroke="#5A5F66" stroke-width="1.3"/><path d="M30.5 33h3" stroke="#5A5F66" stroke-width="1.3"/>
    ${eyes()}<path d="M25 40q7-4 14 0q-7 2.5-14 0z" fill="#F3F1EC"/><path d="M28 43.5q4 2 8 0" stroke="#343A35" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
  clara: `${body('#668F78')}<rect x="24" y="50" width="16" height="14" fill="#7FA48E"/>
    <path d="M16 36c-2-14 6-20 16-20s18 6 16 20c-2-6-4-9-6-10-6 2-14 2-20 0-2 1-4 4-6 10z" fill="#4A3328"/>
    ${face('#E8B994')}<path d="M17 30c2-9 8-13 15-13s13 4 15 13c-4-4-9-6-15-6s-11 2-15 6z" fill="#4A3328"/>
    <circle cx="32" cy="15" r="6" fill="#4A3328"/><path d="M27 10l10 9" stroke="#E3B95A" stroke-width="2" stroke-linecap="round"/>
    ${eyes()}${cheeks}${smile()}`,
  amelie: `${body('#E8B879')}<path d="M20 52h24" stroke="#C99A5A" stroke-width="3"/>
    ${face('#F3D2B8')}<path d="M18 38c-2-6 0-12 3-14h22c3 2 5 8 3 14-1-5-3-8-5-9H23c-2 1-4 4-5 9z" fill="#C0713F"/>
    <ellipse cx="32" cy="22" rx="22" ry="5" fill="#E3C27A"/><path d="M20 22c1-8 6-11 12-11s11 3 12 11z" fill="#EBCB86"/><path d="M20 21h24" stroke="#C0713F" stroke-width="2"/>
    ${eyes(34)}${cheeks}<g fill="#C0713F" opacity=".55"><circle cx="24" cy="37" r=".8"/><circle cx="26" cy="39" r=".8"/><circle cx="40" cy="37" r=".8"/><circle cx="38" cy="39" r=".8"/></g>${smile(41)}`,
  noah: `${body('#5C6B4F')}<path d="M23 52l-2 12M41 52l2 12" stroke="#3F4A36" stroke-width="2"/><circle cx="32" cy="56" r="4" fill="#343A35"/><circle cx="32" cy="56" r="2" fill="#8FC1DC"/>
    ${face('#D9A988')}<path d="M18 30c0-10 6-15 14-15s14 5 14 15z" fill="#8C9BAA"/><rect x="17" y="27" width="30" height="5" rx="2.5" fill="#76869A"/>
    <path d="M46 30l5-6M46 30l6-2" stroke="#6E9B5E" stroke-width="2" stroke-linecap="round"/>
    ${eyes(35)}<path d="M28 41.5h8" stroke="#343A35" stroke-width="1.6" stroke-linecap="round"/><path d="M22 40q10 10 20 0v4q-10 7-20 0z" fill="#7A5A44" opacity=".55"/>`,
  henri: `${body('#8C9BAA')}<path d="M14 58q4-6 10-6M50 58q-4-6-10-6" stroke="#E0B898" stroke-width="5" stroke-linecap="round"/>
    ${face('#E0B898')}<path d="M16 28q16-12 32 0l-2 3H18z" fill="#5A5048"/><path d="M15 29h36q-2 3-6 3H18z" fill="#4A423C"/>
    <path d="M46 24l6-4" stroke="#E3B95A" stroke-width="2" stroke-linecap="round"/>
    ${eyes(35)}<path d="M24 31.5l5 1M40 31.5l-5 1" stroke="#5A5048" stroke-width="1.8" stroke-linecap="round"/><path d="M26 41.5q6 2.5 12 0" stroke="#343A35" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  sofia: `${body('#AE9FD3')}<path d="M18 50q14 8 28 0l-2 6q-12 6-24 0z" fill="#E99A86"/><path d="M22 52q10 5 20 0" stroke="#E3B95A" stroke-width="1.6" fill="none"/>
    <path d="M44 30q8 10 4 24" stroke="#7E7A80" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${face('#C99474')}<path d="M17 32c0-11 7-16 15-16s15 5 15 16c-3-6-8-9-15-9s-12 3-15 9z" fill="#7E7A80"/><path d="M25 19q7-3 14 0" stroke="#C9C6CC" stroke-width="1.6" fill="none"/>
    ${eyes()}${cheeks}<path d="M27 40q5 5 10 0" stroke="#343A35" stroke-width="1.6" fill="#fff" stroke-linecap="round"/>`,
};

export function portraitSvg(id: CharacterId): string {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="var(--portrait-bg, #EFE7D6)"/><clipPath id="pc-${id}"><circle cx="32" cy="32" r="32"/></clipPath><g clip-path="url(#pc-${id})">${PORTRAITS[id]}</g></svg>`;
}

export function portrait(id: CharacterId, size = 48): HTMLSpanElement {
  const s = document.createElement('span');
  s.className = 'portrait';
  s.style.width = s.style.height = `${size}px`;
  s.innerHTML = portraitSvg(id); // static markup authored above, never user data
  return s;
}
