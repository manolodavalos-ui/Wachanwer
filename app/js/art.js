// Dibujos propios de Wachanwer: íconos, escenas de las 18 unidades, portada de Hoy y camino del curso.
// Todo es SVG hecho a mano; los colores que cambian con el modo oscuro salen de variables de app.css.
import { esc } from './core.js';

/* ---------- íconos ---------- */
const line = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const NAV = {
  hoy: line('<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>'),
  curso: line('<path d="M6 20c0-5 12-4 12-9S9 8 9 4"/><circle cx="18" cy="19" r="2" fill="currentColor"/>'),
  practicar: line('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'),
  situaciones: line('<path d="M4 5h16v11h-8l-5 4v-4H4z"/>'),
  avance: line('<path d="M5 20v-6M12 20V9M19 20V4" stroke-width="3.4"/>'),
};
export const GEAR = line('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>');
const pic = (d) => `<svg viewBox="0 0 36 36" aria-hidden="true">${d}</svg>`;
export const PIC = {
  review: pic('<path fill="#3046dc" d="M4 9h20v22H4z"/><path fill="#ffc531" d="M13 4h20v22H13z"/><path d="M18 12h10M18 18h6" stroke="#2b2100" stroke-width="2.4"/>'),
  errors: pic('<path fill="#2f9d7c" d="M6 4h23v28H6z"/><path fill="#fff" d="M11 8h14v20H11z"/><path d="m13 18 3 3 6-7" fill="none" stroke="#0b7a55" stroke-width="2.6"/>'),
  talk: pic('<path fill="#d2412b" d="M12 9a6 6 0 0 1 12 0v9a6 6 0 0 1-12 0z"/><path d="M7 17a11 11 0 0 0 22 0M18 28v5" fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round"/>'),
  scen: pic('<path fill="#3046dc" d="M3 5h20v14H12l-5 5v-5H3z"/><path fill="#ffc531" d="M14 14h19v13h-4v5l-5-5H14z"/>'),
  listen: pic('<path d="M6 22v-4a12 12 0 0 1 24 0v4" fill="none" stroke="var(--ink)" stroke-width="3"/><rect x="3" y="20" width="8" height="12" rx="3" fill="#3046dc"/><rect x="25" y="20" width="8" height="12" rx="3" fill="#3046dc"/>'),
  mix: pic('<rect x="4" y="10" width="20" height="20" rx="4" fill="#d2412b"/><g fill="#fff"><circle cx="9" cy="15" r="2"/><circle cx="19" cy="25" r="2"/><circle cx="14" cy="20" r="2"/></g><rect x="19" y="3" width="14" height="14" rx="3" fill="#ffc531"/><circle cx="26" cy="10" r="2" fill="#2b2100"/>'),
  lab: pic('<path fill="#d2412b" d="M3 18c5-7 9-9 12-7l3 1 3-1c3-2 7 0 12 7-5 8-10 10-15 10S8 26 3 18z"/><path fill="#fff" d="M8 18c4-3 7-3 10-3s6 0 10 3c-4 2-7 3-10 3s-6-1-10-3z"/>'),
  read: pic('<path fill="#3046dc" d="M3 8c5-2 11-2 15 2v21c-4-4-10-4-15-2z"/><path fill="#2334ad" d="M33 8c-5-2-11-2-15 2v21c4-4 10-4 15-2z"/><path d="M7 14c3-1 5 0 7 1M7 20c3-1 5 0 7 1M29 14c-3-1-5 0-7 1M29 20c-3-1-5 0-7 1" stroke="#fff" stroke-width="2" fill="none"/>'),
  write: pic('<path fill="#ffc531" d="M25 4 32 11 14 29 7 22z"/><path fill="#d2412b" d="m25 4 7 7 2-2a3 3 0 0 0 0-4l-3-3a3 3 0 0 0-4 0z"/><path fill="#f0c09a" d="m7 22 7 7-10 3z"/>'),
  video: pic('<rect x="3" y="7" width="30" height="22" rx="5" fill="#d2412b"/><path fill="#fff" d="M15 13v10l8-5z"/>'),
  lesson: pic('<path fill="#3046dc" d="M6 4h21a3 3 0 0 1 3 3v25H9a3 3 0 0 1-3-3z"/><path fill="#fff" d="M9 26h21v4H9a2 2 0 0 1 0-4z"/><path fill="#ffc531" d="M13 9h11v5H13z"/>'),
  test: pic('<path d="M8 3v30" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/><path fill="#ffc531" d="M9 5h22l-6 7 6 7H9z"/>'),
  lock: pic('<path d="M12 16v-4a6 6 0 0 1 12 0v4" fill="none" stroke="var(--soft)" stroke-width="3.4"/><rect x="7" y="15" width="22" height="16" rx="4" fill="var(--soft)"/>'),
};

/* ---------- piezas (origen: abajo a la izquierda) ---------- */
const at = (x, y, d, s = 1) => `<g transform="translate(${x} ${y})${s === 1 ? '' : ` scale(${s})`}">${d}</g>`;
const shade = (cx, rx, ry = 5) => `<ellipse cx="${cx}" cy="2" rx="${rx}" ry="${ry}" opacity=".15"/>`;
const txt = (x, y, t, size, fill = '#fff') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" style="fill:${fill}">${t}</text>`;
const person = (x, y, c, d, skin, hair, h = 0) => at(x, y, `${shade(4, 22)}<path fill="${c}" d="M-16 0v-${30 + h}a16 16 0 0 1 32 0V0z"/><path fill="${d}" d="M4-${45 + h}a16 16 0 0 1 12 15V0H7z"/><circle cy="-${54 + h}" r="12" fill="${skin}"/><path fill="${hair}" d="M-13-${53 + h}c-2-14 5-18 13-18s15 6 13 18c-3-6-7-8-12-9-4 4-9 4-14 9z"/>`);
const ana = (x, y, s = 1) => at(x, y, person(0, 0, '#d2412b', '#ab301e', '#8a5238', '#1c1522'), s);
const tom = (x, y, s = 1) => at(x, y, person(0, 0, '#3046dc', '#2334ad', '#dd9a6e', '#3a2230'), s);
const eva = (x, y, s = 1) => at(x, y, person(0, 0, '#ffc531', '#dba000', '#f0c09a', '#7a4d35', -4), s);
const bubble = (x, y, w, t, fill = '#fff', ink = '#171b3d', right = false) => at(x, y, `<path fill="${fill}" d="M8-30h${w - 16}a8 8 0 0 1 8 8v10a8 8 0 0 1-8 8H${right ? w - 12 : 22}l${right ? '4' : '-10'} 8 ${right ? '-14' : '0'}-8H8a8 8 0 0 1-8-8v-10a8 8 0 0 1 8-8z"/>${txt(w / 2, -11.5, t, 15, ink)}`);
const tree = (x, y, s = 1) => at(x, y, `${shade(4, 18, 4)}<path fill="#7a4d35" d="M-4-20h8V0h-8z"/><path fill="#2f9d7c" d="M-20-34c0-18 12-28 21-28s20 11 20 28c0 12-10 17-21 17s-20-5-20-17z"/><path fill="#1f7a60" d="M8-60c8 4 13 14 13 26 0 12-10 17-21 17 13-8 16-26 8-43z"/>`, s);
const cactus = (x, y) => at(x, y, `${shade(8, 18, 4)}<path fill="#2f9d7c" d="M0 0v-46a7 7 0 0 1 14 0v14h5v-9a5 5 0 0 1 10 0v13a7 7 0 0 1-7 7h-8V0zM0-16h-6a7 7 0 0 1-7-7v-9a4 4 0 0 1 8 0v7h5z"/>`);
const plant = (x, y, s = 1) => at(x, y, `${shade(2, 14, 4)}<path fill="#2f9d7c" d="M0-16C-18-22-20-38-18-44c10 2 16 10 18 20 0-14 4-24 12-30 6 12 2 28-12 38z"/><path fill="#1f7a60" d="M0-16c2-14 10-20 20-22 0 12-8 20-20 22z"/><path fill="#d2412b" d="M-11-18h24l-4 18H-7z"/>`, s);
const house = (x, y, s = 1) => at(x, y, `${shade(46, 60, 7)}<path fill="var(--wall)" d="M0-52h92V0H0z"/><path d="M62-52h30V0H62z" opacity=".1"/><path fill="#d2412b" d="M-8-48 20-84h52l28 36z"/><path fill="#ab301e" d="M72-84 100-48H64z"/><path fill="#3046dc" d="M37 0v-30a8 8 0 0 1 16 0V0z"/><path fill="#ffc531" d="M10-38h16v17H10zM66-38h16v17H66z"/><path d="M18-38v17M74-38v17" stroke="var(--wall)" stroke-width="2.5"/>`, s);
const cafe = (x, y, s = 1) => at(x, y, `${shade(37, 42)}<path fill="var(--wall)" d="M0-58h74V0H0z"/><path d="M50-58h24V0H50z" opacity=".1"/><path fill="#7fb4e8" d="M8-30h32v20H8z"/><path fill="#7a4d35" d="M48-30h16V0H48z"/><path fill="#3046dc" d="M-5-40 0-58h74l5 18z"/><path fill="#fff" d="m10-40 3-18h12l-1 18zM38-40v-18h12l2 18z"/>`, s);
const pyr = `${shade(70, 80, 7)}<path fill="#e9b872" d="M0 0 8-18h12l7-18h12l7-18h10v-16h28v16h10l7 18h12l7 18h12l8 18z"/><path fill="#c98f4c" d="M84-70v16h10l7 18h12l7 18h12l8 18H96z"/><path fill="#f7dcae" d="M60 0v-54h20V0z"/><path d="M60-9h20M60-18h20M60-27h20M60-36h20M60-45h20" stroke="#c98f4c" stroke-width="2"/><path fill="#5a3a22" d="M65-54v-9h10v9z"/>`;
const plane = (x, y, s = 1) => at(x, y, `<g class="fly"><path d="M-70 26Q-40 24-14 8" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 8" stroke-linecap="round" opacity=".9"/><path fill="#fff" d="M-10 6 38-10c9-3 16-2 17 2s-4 8-12 11L0 18c-7 1-12-8-10-12z"/><path fill="#c9d3f5" d="M-6 16 0 18l43-15c8-3 13-7 12-11 2 6-3 12-12 15L4 21c-5 1-8-2-10-5z"/><path fill="#ffc531" d="M12 6 2 28l9-2L30 1zM-8 6l-8-13 7-1L2 4z"/><path fill="#3046dc" d="m36-6 9-3 3 4-9 3z"/></g>`, s);
const tower = `${shade(42, 48)}<path fill="var(--wall)" d="M0-44h26V0H0zM56-34h28V0H56z"/><path fill="#d2412b" d="M26-78h30V0H26z"/><path fill="#ab301e" d="M44-78h12V0H44z"/><path fill="#ffc531" d="M31-70h7v8h-7zM31-54h7v8h-7zM31-38h7v8h-7zM6-36h6v7H6zM15-36h6v7h-6zM6-22h6v7H6zM62-26h6v7h-6zM73-26h6v7h-6z"/>`;
const cube = (x, y, w, t, c, d, ink = '#fff') => at(x, y, `<path fill="${c}" d="M0-${w}h${w}V0H0z"/><path fill="${d}" d="M${w}-${w}l7-6v${w}l-7 6z"/><path fill="${c}" d="M0-${w}l7-6h${w}l-7 6z"/><path fill="#fff" opacity=".28" d="M0-${w}l7-6h${w}l-7 6z"/>${txt(w / 2, -w * 0.24, t, w * 0.72, ink)}`);
const books = `${shade(34, 40)}<path fill="#3046dc" d="M0-14h62V0H0z"/><path fill="#fff" d="M54-11h8v8h-8z"/><path fill="#ffc531" d="M7-28h58v14H7z"/><path fill="#fff" d="M7-25h8v8H7z"/><path fill="#d2412b" d="M2-42h54v14H2z"/><path fill="#fff" d="M48-39h8v8h-8z"/><path fill="#d2412b" d="M34-62c8-4 16 1 14 11-2 8-7 10-12 9-6 1-11-2-12-9-1-9 4-14 10-11z"/><path d="M35-61q0-6 5-9" stroke="#7a4d35" stroke-width="2.5" fill="none"/>`;
const mug = `${shade(32, 34)}<path d="M52-34c16-3 18 20-2 22" fill="none" stroke="#d2412b" stroke-width="7"/><path fill="#d2412b" d="M6-42h48l-5 42H11z"/><path fill="#ab301e" d="M40-42h14l-5 42H38z"/><ellipse cx="30" cy="-42" rx="24" ry="6" fill="#5a3a22"/><path d="M22-54q-5-6 0-12M36-54q-5-6 0-12" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".85"/>`;
const clock = `${shade(34, 32)}<path d="m14-6-7 6M54-6l7 6" stroke="#171b3d" stroke-width="6" stroke-linecap="round"/><circle cx="16" cy="-62" r="10" fill="#ffc531"/><circle cx="52" cy="-62" r="10" fill="#dba000"/><circle cx="34" cy="-34" r="32" fill="#d2412b"/><circle cx="34" cy="-34" r="24" fill="#fff"/><path d="M34-34v-16M34-34l11 6" stroke="#171b3d" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="-34" r="3" fill="#d2412b"/>`;
const sofa = `${shade(62, 70, 6)}<path fill="#3046dc" d="M12-54h100a8 8 0 0 1 8 8v34H4v-34a8 8 0 0 1 8-8z"/><path fill="#4b60f0" d="M16-30h45v18H16zM63-30h45v18H63z"/><path fill="#2334ad" d="M0-36a8 8 0 0 1 16 0v32H0zM108-36a8 8 0 0 1 16 0v32h-16z"/><path fill="#ffc531" d="m24-46 18 5-5 17-18-5z"/><path fill="#7a4d35" d="M8-4h8v6H8zM108-4h8v6h-8z"/>`;
const lamp = (x, y) => at(x, y, `${shade(0, 14, 4)}<path d="M0 0v-62" stroke="#7a4d35" stroke-width="4"/><path fill="#7a4d35" d="M-11-4h22v4h-22z"/><path fill="#ffc531" d="M-10-80h20l8 24h-36z"/>`);
const bus = `${shade(62, 70, 6)}<path fill="#ffc531" d="M4-58h100a10 10 0 0 1 10 10l8 20v20H0v-46a4 4 0 0 1 4-4z"/><path fill="#dba000" d="M0-22h122v8H0z"/><path fill="#7fb4e8" d="M8-50h20v18H8zM33-50h20v18H33zM58-50h20v18H58zM84-50h22l8 20H84z"/><g fill="#171b3d"><circle cx="28" cy="-7" r="11"/><circle cx="94" cy="-7" r="11"/></g><g fill="#c9d3f5"><circle cx="28" cy="-7" r="4.5"/><circle cx="94" cy="-7" r="4.5"/></g>`;
const hospital = `${shade(38, 42)}<path fill="var(--wall)" d="M0-60h76V0H0z"/><path d="M54-60h22V0H54z" opacity=".1"/><path fill="#d2412b" d="M33-76h10v8h8v10h-8v8H33v-8h-8v-10h8z"/><path fill="#7fb4e8" d="M8-42h14v12H8zM54-42h14v12H54zM8-22h14v12H8zM54-22h14v12H54z"/><path fill="#3046dc" d="M29-24h18V0H29z"/>`;
const sign = `${shade(36, 20, 4)}<path fill="#7a4d35" d="M32-74h8V0h-8z"/><path fill="#3046dc" d="M8-70h48l12 9-12 9H8z"/><path fill="#ffc531" d="M66-44H18L6-35l12 9h48z"/><path d="M18-61h28M54-35H28" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
const calendar = `${shade(34, 36)}<path fill="#fff" d="M0-58h68V0H0z"/><path fill="#d2412b" d="M0-68h68v18H0z"/><path d="M16-74v12M52-74v12" stroke="#171b3d" stroke-width="5" stroke-linecap="round"/>${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${7 + c * 14}" y="${-43 + r * 14}" width="11" height="10" rx="2" fill="${r === 1 && c === 2 ? '#ffc531' : '#d9def3'}"/>`).join('')).join('')}`;
const card = `${shade(66, 72, 6)}<rect y="-74" width="134" height="74" rx="9" fill="#fff"/><path fill="#3046dc" d="M0-56v-9a9 9 0 0 1 9-9h116a9 9 0 0 1 9 9v9z"/><rect x="10" y="-48" width="40" height="40" rx="4" fill="#bfe6d3"/><circle cx="30" cy="-32" r="8" fill="#dd9a6e"/><path fill="#d2412b" d="M16-8c0-9 6-13 14-13s14 4 14 13z"/><path fill="#3a2230" d="M21-31c-1-9 3-12 9-12s10 4 9 12c-3-5-13-5-18 0z"/><path d="M60-42h60M60-29h44M60-16h54" stroke="#b0b7dc" stroke-width="6" stroke-linecap="round"/>`;
const table = `${shade(66, 74, 6)}<path fill="#8a5a3c" d="M0-40h134v9H0z"/><path fill="#6b4329" d="M10-31h9V0h-9zM114-31h9V0h-9z"/><path fill="#3046dc" d="M12-68h38v24H12z"/><path fill="#a8d4ff" d="M16-64h30v16H16z"/><path fill="#c9d3f5" d="M6-44h50v4H6z"/><path fill="#d2412b" d="M66-54h26v14H66z"/><path fill="#ffc531" d="M84-49h8v5h-8z"/><path d="M118-40v-22" stroke="#171b3d" stroke-width="3"/><path fill="#ffc531" d="M100-60a18 18 0 0 1 36 0z"/><path fill="#dba000" d="M118-78a18 18 0 0 1 18 18h-12c0-9-2-15-6-18z"/>`;
const pizza = `${shade(66, 74, 6)}<path fill="#8a5a3c" d="M0-14h132v8H0z"/><path fill="#6b4329" d="M12-6h9v8h-9zM110-6h9v8h-9z"/><path fill="#e9b872" d="M6-16c0-26 16-42 36-42s36 16 36 42z"/><path fill="#ffc531" d="M13-16c0-21 13-35 29-35s29 14 29 35z"/><g fill="#d2412b"><circle cx="32" cy="-37" r="5.5"/><circle cx="51" cy="-33" r="5.5"/><circle cx="27" cy="-22" r="5.5"/><circle cx="58" cy="-21" r="4.5"/></g><path fill="#7fb4e8" d="M88-48h20l-3 33H91z"/><path fill="#fff" opacity=".7" d="M88-48h20l-1 8H89z"/><path fill="#d2412b" d="M116-34c7-3 14 1 12 10-1 7-6 10-10 9-6 1-11-3-11-9 0-8 4-12 9-10z"/><path d="M117-33q0-5 4-7" stroke="#2f9d7c" stroke-width="2.5" fill="none"/>`;
const light = `${shade(22, 18, 4)}<path fill="#555c82" d="M18-24h8V0h-8z"/><rect x="6" y="-78" width="32" height="58" rx="8" fill="#171b3d"/><circle cx="22" cy="-66" r="7" fill="#d2412b"/><circle cx="22" cy="-49" r="7" fill="#ffc531"/><circle cx="22" cy="-32" r="7" fill="#5fd9ab"/>`;
const bag = `${shade(32, 34)}<path d="M20-46c0-22 24-22 24 0" fill="none" stroke="#171b3d" stroke-width="4"/><path fill="#3046dc" d="M2-48h60l5 48H-3z"/><path fill="#2334ad" d="M46-48h16l5 48H48z"/><path fill="#ffc531" d="m24-34 18 4-4 20-18-4z"/>${txt(31, -17, '$', 15, '#2b2100')}`;
const shop = `${shade(66, 74, 6)}<path d="M4 0v-70h126V0" fill="none" stroke="#7a4d35" stroke-width="5"/><path fill="#d2412b" d="m22-62 10-5h10l10 5 8 13-9 5-3-5v29H26v-29l-3 5-9-5z"/><path fill="#ab301e" d="m42-67 10 5 8 13-9 5-3-5v29H38z"/><path fill="#ffc531" d="M76-66h14l3 22 9 32H64l9-32z"/><path fill="#3046dc" d="M104-66h22l2 50h-10l-3-34-3 34h-10z"/>`;
const stove = `${shade(60, 66, 6)}<path fill="var(--wall)" d="M46-40h72V0H46z"/><path d="M94-40h24V0H94z" opacity=".1"/><path fill="#555c82" d="M54-30h40v22H54z"/><path fill="#171b3d" d="M42-44h80v6H42z"/><path fill="#d2412b" d="M58-66h48v22H58z"/><path fill="#ab301e" d="M90-66h16v22H90z"/><path d="M50-60h8M106-60h8" stroke="#171b3d" stroke-width="5" stroke-linecap="round"/><path fill="#ffc531" d="M54-72h56v6H54z"/>`;
const weather = `<circle cx="50" cy="-52" r="20" fill="#ffc531"/><path fill="#fff" d="M4-28a14 14 0 0 1 20-14 18 18 0 0 1 34 4 12 12 0 0 1 4 24H16A13 13 0 0 1 4-28z"/><path d="m20-6-4 9M36-6l-4 9M52-6l-4 9" stroke="#3046dc" stroke-width="4" stroke-linecap="round"/>`;
const phone = `${shade(24, 26)}<rect y="-76" width="46" height="76" rx="8" fill="#171b3d"/><rect x="4" y="-69" width="38" height="58" rx="3" fill="#a8d4ff"/>${['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n, i) => `<circle cx="${12 + (i % 3) * 11}" cy="${-58 + Math.floor(i / 3) * 17}" r="4.6" fill="#fff"/>`).join('')}<circle cx="23" cy="-5.5" r="2.6" fill="#fff"/>`;
const board = `${shade(66, 72, 6)}<path d="M18-8 10 0M116-8l8 8" stroke="#6b4329" stroke-width="6"/><path fill="#8a5a3c" d="M2-76h130v70H2z"/><path fill="#1f6b58" d="M8-70h118v58H8z"/><path d="M62-52h50M62-39h38M62-26h44" stroke="#e8fff6" stroke-width="4" stroke-linecap="round"/>${txt(34, -31, 'Aa', 28, '#ffc531')}`;
const cans = `${shade(62, 70, 6)}${[['#d2412b', '#ab301e'], ['#3046dc', '#2334ad'], ['#ffc531', '#dba000']].map(([c, d], i) => at(4 + i * 42, 0, `<path d="M4-40c0-20 28-20 28 0" fill="none" stroke="#555c82" stroke-width="2.5"/><path fill="#c9d3f5" d="M0-40h36V0H0z"/><path fill="#b0b7dc" d="M26-40h10V0H26z"/><path fill="${c}" d="M0-40h36v18c-4 8-8 8-10 0-3-3-6-3-8 5-3 7-8 5-9-3-2-4-6-4-9 0z"/><ellipse cx="18" cy="-40" rx="18" ry="5" fill="${d}"/>`)).join('')}`;
const boxes = `${shade(38, 42)}<path fill="#e9b872" d="M0-50h46V0H0z"/><path fill="#c98f4c" d="M19-50h9V0h-9z"/><path fill="#e9b872" d="M52-24h24V0H52z"/><path fill="#c98f4c" d="M61-24h6V0h-6z"/>`;
const frame = `<path d="M34-76 14-62h40z" fill="none" stroke="#7a4d35" stroke-width="2.5"/><path fill="#8a5a3c" d="M0-62h72V0H0z"/><path fill="#ffd9b8" d="M7-55h58v48H7z"/><circle cx="24" cy="-32" r="9" fill="#dd9a6e"/><path fill="#3046dc" d="M10-7c0-10 6-15 14-15s14 5 14 15z"/><path fill="#3a2230" d="M14-31c-1-10 4-13 10-13s11 4 10 13c-4-6-15-6-20 0z"/><circle cx="48" cy="-29" r="8" fill="#8a5238"/><path fill="#d2412b" d="M36-7c0-9 5-13 12-13s13 4 13 13z"/><path fill="#1c1522" d="M39-28c-1-9 3-11 9-11s10 3 9 11c-4-5-13-5-18 0z"/>`;
const sunrise = `<circle cx="38" cy="-26" r="22" fill="#ffc531"/><path d="M38-58v-10M12-46l-7-7M64-46l7-7M8-24H-2M68-24h10" stroke="#ffc531" stroke-width="5" stroke-linecap="round"/><path fill="#2f9d7c" d="M-6 0c14-22 34-26 46-10 10-10 28-8 38 10z"/>`;

// Escena de cada unidad: m = dibujo principal, r = dibujo a la derecha, l = detalle a la izquierda.
const SCENE = {
  p1: { m: tom(22, 0) + ana(112, 0) + bubble(38, -36, 56, 'Hello!') , r: cafe(0, 0), l: tree },
  p2: { m: shade(66, 72, 6) + cube(0, 0, 38, 'A', '#d2412b', '#ab301e') + cube(48, 0, 38, 'B', '#3046dc', '#2334ad') + cube(96, 0, 34, 'C', '#ffc531', '#dba000', '#2b2100'), r: books, l: tree },
  p3: { m: shade(66, 72, 6) + cube(0, 0, 36, '1', '#3046dc', '#2334ad') + cube(46, 0, 44, '2', '#ffc531', '#dba000', '#2b2100') + cube(100, 0, 32, '3', '#d2412b', '#ab301e'), r: at(14, 0, phone), l: plant },
  p4: { m: board, r: books, l: plant },
  p5: { m: cans, r: boxes, l: tree },
  p6: { m: tom(20, 0) + at(62, 4, person(0, 0, '#d2412b', '#ab301e', '#8a5238', '#1c1522', 4)) + eva(104, 0), r: cafe(0, 0), l: tree },
  u1: { m: pyr, r: plane(28, -48, 0.8), hero: tower, l: cactus },
  u2: { m: house(20, 0, 0.88), r: frame, l: tree },
  u3: { m: card, r: calendar, l: plant },
  u4: { m: table, r: sign, l: tree },
  u5: { m: sofa, r: lamp(20, 0) + plant(56, 0), l: plant },
  u6: { m: clock + at(84, 0, mug, 0.8), r: sunrise, l: tree },
  u7: { m: bus, r: hospital, l: tree },
  u8: { m: tom(22, 0) + ana(112, 0) + bubble(40, -34, 34, '?', '#ffc531', '#2b2100'), r: mug, l: tree },
  u9: { m: pizza, r: cafe(0, 0), l: plant },
  u10: { m: tower + at(92, 0, tower, 0.72), r: at(18, 0, light), l: tree },
  u11: { m: shop, r: at(6, 0, bag), l: plant },
  u12: { m: ana(20, 0) + stove, r: weather, l: tree },
};

/* ---------- portada (Hoy y unidad) ---------- */
export function hero(id) {
  const s = SCENE[id];
  return `<svg class="art" viewBox="0 0 400 330" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--sky1)"/><stop offset="1" stop-color="var(--sky2)"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h400v330H0z"/>${id === 'u6' || id === 'u12' ? '' : '<circle cx="318" cy="142" r="32" fill="#ffc531"/>'}<path fill="#fff" opacity=".75" d="M30 148a14 14 0 0 1 24-9 18 18 0 0 1 33 3 12 12 0 0 1 3 23H40a12 12 0 0 1-10-17z"/><path fill="var(--far)" d="M0 232 60 172l34 32 52-62 60 72 48-40 60 52 40-28 46 40v92H0z"/><path fill="#fff" opacity=".8" d="m146 142 21 25-13-4-9 8-10-7-9 2z"/><path fill="var(--mid)" d="M0 250c60-30 110-18 170-6s130-22 230-2v88H0z"/><path fill="var(--near)" d="M0 258c80-22 150-8 214-2s124-12 186-6v80H0z"/><path fill="var(--near2)" d="M206 330c60-40 130-44 194-40v40z"/>${tree(212, 266, 0.7)}${at(24, 270, s.m, 1.08)}${at(272, 268, s.hero || s.r, 1.12)}${id === 'u1' ? plane(222, 112, 1.05) : ''}</svg>`;
}

/* ---------- camino del curso ---------- */
const H = 410, STOP = [[92, 150], [238, 216], [126, 284], [272, 350]];
const TINT = ['--t1', '--t2', '--t3', '--t4', '--t5', '--t6'];
const mark = { done: '<path d="m-10 0 7 7 13-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>', next: '<path d="M-7-11 12 0-7 11z" fill="#2b2100" stroke="#2b2100" stroke-width="3" stroke-linejoin="round"/>', lock: '<path d="M-6-2v-5a6 6 0 0 1 12 0v5" fill="none" stroke="var(--soft)" stroke-width="3.4"/><rect x="-10" y="-3" width="20" height="15" rx="4" fill="var(--soft)"/>' };
const flag = (c) => `<path d="M-7 12v-24l17 6-17 7" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`;
// units: [{ id, label, title, state, stops: [{ name, state }] }]; state: done | next | lock. La cuarta parada es el cierre.
export function courseMap(units) {
  const pts = [[200, -20]];
  units.forEach((_, i) => { const y = i * H; pts.push([312, y + 42], [222, y + 104], ...STOP.map(([x, d]) => [x, y + d])); });
  pts.push([330, units.length * H + 20]);
  let d = `M${pts[0]}`;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c; d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c}`; }
  const total = units.length * H;
  const land = units.map((u, i) => { const y = i * H; return `<path fill="var(${TINT[i % 6]})" d="${i ? `M0 ${y - 2}c70-22 120 16 190 4s110-26 170-6` : 'M0 0h360'}V${Math.min(total, y + H + 24)}H0z"/>`; }).join('');
  const art = units.map((u, i) => { const y = i * H, s = SCENE[u.id]; return `<g ${u.state === 'lock' ? 'opacity=".6"' : ''}>${at(20, y + 394, s.m)}${at(264, y + 176, s.r)}${s.l === cactus ? cactus(24, y + 266) : s.l(30, y + 260, 0.8)}</g>`; }).join('');
  const names = units.map((u, i) => `<text class="lb" x="20" y="${i * H + 48}">${esc(u.label)}${u.state === 'done' ? ', terminada' : ''}</text><text x="20" y="${i * H + 74}" font-size="${u.title.length > 17 ? 19 : 23}">${esc(u.title)}</text>`).join('');
  const stops = units.map((u, i) => u.stops.map((s, k) => {
    const r = s.state === 'next' ? 31 : 25, fill = { done: '#3046dc', next: '#ffc531', lock: 'var(--bg)' }[s.state];
    return `<g class="stop" data-u="${u.id}" data-k="${k}" tabindex="0" role="button" aria-label="${esc(`${u.label}: ${s.name}. ${{ done: 'Terminada', next: 'Sigue aquí', lock: 'Bloqueada' }[s.state]}`)}" transform="translate(${STOP[k][0]} ${i * H + STOP[k][1]})">${s.state === 'next' ? '<circle class="ping" r="38" fill="none" stroke="#ffc531" stroke-width="7"/>' : ''}<circle r="${r}" cy="4" opacity=".28"/><circle class="rim" r="${r}" fill="${fill}" stroke="var(--bg)" stroke-width="4"/>${k === 3 && s.state !== 'next' ? flag(s.state === 'done' ? '#ffc531' : 'var(--soft)') : mark[s.state]}</g>`;
  }).join('')).join('');
  return `<svg class="map" viewBox="0 0 360 ${total}" role="group" aria-label="Camino del curso">${land}${art}<path d="${d}" fill="none" stroke="var(--roadline)" stroke-width="34" transform="translate(0 4)"/><path d="${d}" fill="none" stroke="var(--road)" stroke-width="30"/><path d="${d}" fill="none" stroke="var(--roadline)" stroke-width="2.5" stroke-dasharray="10 11"/>${names}${stops}</svg>`;
}
