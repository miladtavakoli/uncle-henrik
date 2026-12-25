/* Inline SVG icons as strings. */
import { P } from './config.js';

const SHAPE = {
  oghi: { body: 'M10 3h6v10q5 3 5 9v21q0 3-3 3H8q-3 0-3-3V22q0-6 5-9z', cork: '#e0213f' },
  red: { body: 'M10 2h6v13q6 3 6 10v18q0 3-3 3H7q-3 0-3-3V25q0-7 6-10z', cork: '#ffb21a' },
  white: { body: 'M10.5 1h5v14q5 5 5 12v16q0 3-3 3h-9q-3 0-3-3V27q0-7 5-12z', cork: '#007f86' },
  konyak: { body: 'M10 6h6v9q9 4 9 15 0 9-5 16H6q-5-7-5-16 0-11 9-15z', cork: '#7a3510', y: 3, shine: 5 },
  pom: { body: 'M10 3h6v9q8 3 8 12 0 6-3 10v9q0 3-3 3H8q-3 0-3-3v-9q-3-4-3-10 0-9 8-12z', cork: '#0a8f96', shine: 6 },
  tut: { body: 'M10 2h6v12h6v29q0 3-3 3H7q-3 0-3-3V14h6z', cork: '#7650b8' },
};
let gradientId = 0;
export function bottle(k, h = 34) {
  const { c, d } = P[k];
  const { body, cork, y = 0.8, shine = 7.5 } = SHAPE[k];
  const id = 'bottle' + ++gradientId;
  return `<svg width="${(h * 26) / 48}" height="${h}" viewBox="0 0 26 48" aria-hidden="true"><defs><linearGradient id="${id}"><stop stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs><path d="${body}" fill="url(#${id})" stroke="#3b0a1c" stroke-width="1.6"/><rect x="9.4" y="${y}" width="7.2" height="7" rx="1.6" fill="${cork}"/><rect x="6" y="27" width="14" height="11" rx="1.5" fill="#fff6e3"/><path d="M9 32.5h8" stroke="${d}" stroke-width="2.6"/><path d="M${shine} 24v17" stroke="#fff" stroke-opacity=".75" stroke-width="1.8" stroke-linecap="round"/></svg>`;
}
export const coin = (s = 20) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="10.5" fill="#c97a00"/><circle cx="12" cy="11.5" r="10.5" fill="#ffc531"/><circle cx="12" cy="11.5" r="7.5" fill="none" stroke="#c97a00" stroke-width="1.5"/><path d="M8.5 8v5q0 3 3.5 3t3.5-3V8" fill="none" stroke="#8a4a00" stroke-width="2"/></svg>`;
export const note = (s = 24) =>
  `<svg width="${s}" height="${s * 0.7}" viewBox="0 0 26 18" aria-hidden="true"><rect x="1" y="1" width="24" height="16" rx="2.5" fill="#4fd1a0" stroke="#0a5a42" stroke-width="1.6"/><circle cx="13" cy="9" r="4.5" fill="#d8fff0" stroke="#0a5a42" stroke-width="1.4"/></svg>`;
export const TEA =
  '<svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true"><path d="M3 2h12q-3 6-1 11 1 5-5 5t-5-5q2-5-1-11z" fill="#d9601a" stroke="#fff" stroke-width="1.8"/><path d="M2 20.5h14" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';

const LINE = {
  sound: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 8q3 4 0 8"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9l4 6m0-6l-4 6"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  phone: '<path d="M3 10q9-8 18 0l-3 3-3-2v-2H9v2l-3 2z" fill="currentColor"/><path d="M7 15h10l2 5H5z" fill="currentColor"/>',
  shop: '<path d="M3 11l9-7 9 7v9H3z" fill="currentColor"/><path d="M12 20v-7M9 16l3-3 3 3" stroke="#04585f"/>',
};
export const line = (name) =>
  `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINE[name]}</svg>`;

const small = (paths) => `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">${paths}</svg>`;
export const GRAPES = small(
  '<path d="M13 8q0-5 5-6" fill="none" stroke="#e8c28a" stroke-width="2.5"/><path d="M14 6q7-4 9 2-5 3-9-2" fill="#8bd673"/><g fill="#c58af0" stroke="#3b0a1c" stroke-width="1"><circle cx="8" cy="11" r="3.6"/><circle cx="14" cy="11" r="3.6"/><circle cx="11" cy="16.500" r="3.6"/><circle cx="17" cy="16.500" r="3.6"/><circle cx="14" cy="22" r="3.4"/></g>',
);
export const GASBOTTLE = small(
  '<path d="M9 5V2h8v3" fill="none" stroke="#fff6e3" stroke-width="2.200"/><rect x="11" y="4" width="4" height="4" fill="#ffc531"/><rect x="5" y="7" width="16" height="17" rx="5" fill="#ffb21a" stroke="#3b0a1c" stroke-width="1.400"/><path d="M13 11q5 5 0 9-5-4 0-9" fill="#e0213f"/>',
);
export const GATA = small(
  '<circle cx="13" cy="13" r="10.500" fill="#e8a04a" stroke="#7a3510" stroke-width="1.600"/><circle cx="13" cy="13" r="6.500" fill="none" stroke="#fff0d6" stroke-width="1.600"/><path d="M13 6.500v13M6.500 13h13M8.500 8.500l9 9M17.500 8.500l-9 9" stroke="#fff0d6" stroke-width="1.400"/>',
);
export const KEBAB = small(
  '<path d="M3 23L24 2" stroke="#fff6e3" stroke-width="2" stroke-linecap="round"/><g stroke="#3b0a1c" stroke-width="1"><circle cx="8" cy="18" r="4" fill="#a4431f"/><circle cx="12.500" cy="13.500" r="3.400" fill="#e0213f"/><circle cx="17" cy="9" r="4" fill="#a4431f"/></g>',
);

export const henrikFace = (s = 42) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><path d="M5 40q1-10 15-10t15 10z" fill="#23232b"/><path d="M15 30l5 8 5-8z" fill="#fff"/><path d="M9 18q0-13 11-13t11 13q0 14-11 14T9 18" fill="#f0b184"/><path d="M8 18Q5 3 20 3t12 15q-2-7-7-8-7 2-14 0-2 3-3 8" fill="#17110f"/><path d="M10 16h9v4q-1 3-4.5 3T10 20zm11 0h9v4q-1 3-4.5 3T21 20z" fill="#0b5b66"/><path d="M12 17.5h4m7 0h4" stroke="#8ff0ea" stroke-width="1.5"/><path d="M12 28q3-4 8-2 5-2 8 2-4 1-8 0-4 1-8 0" fill="#17110f"/></svg>`;

const art = (paths) => `<svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">${paths}</svg>`;
const helper = (coat, hair, extra = '') =>
  art(
    `<path d="M6 42q1-14 15-14t15 14z" fill="${coat}"/><circle cx="21" cy="19" r="11" fill="#f5bd92"/><path d="M9 17Q10 5 21 5t12 12q-12-6-24 0" fill="${hair}"/><path d="M17 24q4 4 8 0" fill="none" stroke="#3b0a1c" stroke-width="2"/>${extra}`,
  );
export const UPGRADE_ICON = {
  shelf: art(
    '<path d="M4 4h34v34H4z" fill="#a4511f"/><path d="M8 8h26v11H8zM8 23h26v11H8z" fill="#ffd89a"/><path d="M11 10h4v9h-4zM24 25h4v9h-4z" fill="#d3123f"/><path d="M18 11h4v8h-4zM12 26h4v8h-4z" fill="#007f86"/><path d="M26 10h4v9h-4zM18 26h4v8h-4z" fill="#f08a1c"/>',
  ),
  lamp: art(
    '<path d="M2 8q19 16 38 0" fill="none" stroke="#3b0a1c" stroke-width="2"/><circle cx="9" cy="17" r="5" fill="#ffc531"/><circle cx="21" cy="21" r="5" fill="#ff5b78"/><circle cx="33" cy="17" r="5" fill="#35cfc6"/><path d="M13 30h16l-3 10H16z" fill="#c65a28"/>',
  ),
  vine: art(
    '<path d="M6 4q14 2 14 10" fill="none" stroke="#6b4427" stroke-width="3"/><path d="M20 12q14-10 18 2-8 10-18-2" fill="#4fae3a"/><g fill="#7b2fa0"><circle cx="13" cy="19" r="5"/><circle cx="22" cy="19" r="5"/><circle cx="17" cy="27" r="5"/><circle cx="26" cy="26" r="5"/><circle cx="21" cy="35" r="5"/></g>',
  ),
  neon: art(
    '<rect x="3" y="10" width="36" height="21" rx="5" fill="#ffb21a"/><rect x="6" y="13" width="30" height="15" rx="3" fill="#b3123f"/><path d="M11 24v-7l5 7v-7M20 17h5m-5 3.500h4m-4 3.500h5M29 17v7h4" fill="none" stroke="#ffe08a" stroke-width="2"/><path d="M10 31v6M32 31v6" stroke="#3b0a1c" stroke-width="3"/>',
  ),
  bike: art(
    '<g fill="none" stroke="#3b0a1c" stroke-width="3"><circle cx="10" cy="28" r="7"/><circle cx="32" cy="28" r="7"/></g><path d="M10 28l8-12h10l4 12M18 16l4 12 7-12" fill="none" stroke="#e0213f" stroke-width="3"/><path d="M4 9h13v10H4z" fill="#ffb21a"/>',
  ),
  boy: helper('#ffb21a', '#5a2a18'),
  clerk: helper('#007f86', '#2b1a18', '<path d="M9 15q-4 9 0 15M33 15q4 9 0 15" stroke="#2b1a18" stroke-width="5" fill="none"/>'),
  door: helper('#1554c0', '#1f1512', '<path d="M10 22q2 10 11 10t11-10q-4 5-11 4-7 1-11-4" fill="#1f1512"/>'),
  press: art(
    '<path d="M5 22h32l-4 17H9z" fill="#a4511f"/><path d="M6 28h30M7 34h28" stroke="#ffc531" stroke-width="2.500"/><g fill="#7b2fa0"><circle cx="11" cy="19" r="5"/><circle cx="21" cy="17" r="5"/><circle cx="31" cy="19" r="5"/></g><path d="M21 2v12M15 6h12" stroke="#3b0a1c" stroke-width="3"/>',
  ),
  pipe: art(
    '<path d="M4 12h16v18h18" fill="none" stroke="#3b0a1c" stroke-width="9"/><path d="M4 12h16v18h18" fill="none" stroke="#ffb21a" stroke-width="5.500"/><circle cx="20" cy="12" r="6" fill="#e0213f"/><path d="M20 7v10M15 12h10" stroke="#fff6e3" stroke-width="2"/>',
  ),
  tin: art(
    '<path d="M8 38Q2 14 14 11h14q12 3 6 27z" fill="#e8703a"/><path d="M12 33q-4-14 5-18" fill="none" stroke="#ffe3c4" stroke-width="3"/><path d="M22 20l3 6 6 1-5 4 2 6-6-3-6 3 2-6-5-4 6-1z" fill="#dfe9ee" stroke="#3b0a1c" stroke-width="1.300"/>',
  ),
  tools: art(
    '<rect x="4" y="17" width="34" height="20" rx="3" fill="#e0213f"/><path d="M14 17v-6h14v6" fill="none" stroke="#3b0a1c" stroke-width="3"/><path d="M4 26h34" stroke="#7d0a2c" stroke-width="3"/><rect x="18" y="23" width="6" height="7" fill="#ffc531"/>',
  ),
  jug: art(
    '<path d="M15 4h9v6q10 3 10 14v11q0 4-4 4H12q-4 0-4-4V24q0-11 7-14z" fill="#d9f4ff" stroke="#0a8f96" stroke-width="2.500"/><path d="M9 25h24v10q0 3-3 3H12q-3 0-3-3z" fill="#d3123f"/><path d="M27 12q9-2 8 9" fill="none" stroke="#0a8f96" stroke-width="3"/>',
  ),
  oven: art(
    '<path d="M4 38V18Q4 5 21 5t17 13v20z" fill="#c65a28"/><path d="M11 34V22q0-8 10-8t10 8v12z" fill="#3b0a1c"/><path d="M14 34q2-9 7-13 5 4 7 13z" fill="#ff7a1c"/><circle cx="21" cy="30" r="5" fill="#ffd89a"/>',
  ),
  grill: art(
    '<path d="M4 20h34l-4 11H8z" fill="#4a4f5c"/><path d="M11 31l-3 9M31 31l3 9" stroke="#3b0a1c" stroke-width="3"/><path d="M8 20q3-6 6 0 3-8 7 0 4-7 7 0 3-5 6 0z" fill="#ff7a1c"/><path d="M3 12h36" stroke="#3b0a1c" stroke-width="2"/><g fill="#a4431f"><circle cx="12" cy="12" r="4"/><circle cx="30" cy="12" r="4"/></g><circle cx="21" cy="12" r="4" fill="#e0213f"/>',
  ),
  treader: helper('#7650b8', '#8a4a1c'),
  fixer: helper('#5a8f3a', '#8f8780', '<path d="M8 13Q21 2 34 13l2 3H6z" fill="#ffb21a"/>'),
  ring: art(
    '<circle cx="21" cy="21" r="17" fill="#7d0a2c"/><circle cx="21" cy="21" r="13" fill="none" stroke="#ffc531" stroke-width="5"/><path d="M19 10h4v6q4 3 4 8v8H15v-8q0-5 4-8z" fill="#fff6e3"/>',
  ),
  hdur: henrikFace(),
  hcd: henrikFace(),
};
