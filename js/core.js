// Datos, texto, progreso y repaso espaciado. Sin DOM: también lo usan las pruebas.
import PRE, { NAMES } from '../data/pre.js';
import A1A from '../data/a1a.js';
import A1B from '../data/a1b.js';
import { GLOSS } from '../data/glossary.js';

export { NAMES };
export const LEVELS = [
  { id: 'pre', title: 'Inicio absoluto', sub: 'Para empezar desde cero: saludos, letras, números, frases de clase y el verbo “to be”.', units: PRE },
  { id: 'a1', title: 'Nivel A1', sub: 'Tu país, tu familia, tu casa, tu día, la comida, la ciudad, las compras y lo que pasa ahora.', units: [...A1A, ...A1B] },
];
export const UNITS = LEVELS.flatMap((lv) => lv.units.map((u) => Object.assign(u, { level: lv.id })));
UNITS.forEach((u, n) => {
  u.n = n; u.label = `${u.level === 'pre' ? 'Inicio' : 'Unidad'} ${u.id.slice(1)}`;
  u.lessons.forEach((l, i) => Object.assign(l, { id: `${u.id}${'abc'[i]}`, unit: u, i }));
});
export const unit = (id) => UNITS.find((u) => u.id === id);
export const LESSONS = UNITS.flatMap((u) => u.lessons);
LESSONS.forEach((l, n) => { l.n = n; });
export const lesson = (id) => LESSONS.find((l) => l.id === id);
export const UNIT_STEPS = [['listen', 'Escucha', '🎧', 'Diálogo, preguntas y dictado'], ['read', 'Lee y escribe', '✍️', 'Historia y texto propio'], ['test', 'Reto de la unidad', '🏁', 'Aprueba con 80 % o más']];
// La ruta completa en orden: en cada unidad, sus 3 lecciones y luego escucha, lectura y reto.
export const PATH = UNITS.flatMap((u) => [
  ...u.lessons.map((l) => ({ key: l.id, kind: 'lesson', u, l, title: l.title, icon: '📘', sub: l.goal })),
  ...UNIT_STEPS.map(([s, t, icon, sub]) => ({ key: `${u.id}.${s}`, kind: s, u, title: t, icon, sub })),
]);
PATH.forEach((p, i) => { p.i = i; });
export const pathItem = (key) => PATH.find((p) => p.key === key);
export const SKILLS = { vocab: 'Vocabulario', grammar: 'Gramática', listen: 'Escucha', speak: 'Habla', read: 'Lectura', write: 'Escritura' };

/* ---------- vocabulario ---------- */
export const WORDS = {};
for (const l of LESSONS) {
  l.words = l.words.map((row, i) => {
    if (typeof row !== 'string') return row;
    const [emoji, en, es, exEn, exEs] = row.split('|');
    const w = { id: `${l.id}-${i}`, lesson: l.id, unit: l.unit.id, emoji, en: en.replace(/’/g, "'"), es, exEn: exEn.replace(/’/g, "'"), exEs };
    WORDS[w.id] = w;
    return w;
  });
}
const dict = {};
for (const l of LESSONS) for (const a of l.also || []) { const [en, es] = a.split('|'); if (!en.includes(' ')) dict[en.toLowerCase()] = es; }
for (const w of Object.values(WORDS)) if (!w.en.includes(' ')) dict[w.en.toLowerCase()] = w.es;
for (const [k, v] of Object.entries(GLOSS)) dict[k] ??= v;
// Piezas de frases de vocabulario (“have breakfast”, “turn left”) que no tienen entrada propia.
const PIECES = { spell: 'deletrear', number: 'número', breakfast: 'desayuno', lunch: 'comida (mediodía)', dinner: 'cena', half: 'media', past: 'pasadas (la hora)', quarter: 'cuarto', free: 'libre', play: 'jugar; tocar (instrumento)', left: 'izquierda', right: 'derecha; correcto', straight: 'derecho', turn: 'dar vuelta', bed: 'cama', name: 'nombre', last: 'último', first: 'primero', phone: 'teléfono', living: 'sala (living room)', fitting: 'probador (fitting room)', of: 'de', course: 'curso; por supuesto (of course)' };
for (const [k, v] of Object.entries(PIECES)) dict[k] ??= v;
const NAMESET = new Set(NAMES.map((n) => n.toLowerCase()));
export function translate(token) {
  const t = token.toLowerCase().replace(/’/g, "'").replace(/^[^a-z']+|[^a-z']+$/g, '').replace(/^'+|'+$/g, '');
  if (!t) return null;
  if (dict[t]) return dict[t];
  if (NAMESET.has(t)) return 'nombre propio';
  if (t.endsWith("'s")) { const b = translate(t.slice(0, -2)); return b ? `${b} (posesivo o “es”)` : null; }
  if (t.includes('-')) { const parts = t.split('-').map((x) => dict[x]); return parts.every(Boolean) ? parts.join(' y ') : null; }
  // Formas con -s, -es, -ies o -ing de palabras conocidas.
  for (const [end, add, note] of [['ies', 'y', ''], ['es', '', ''], ['s', '', ''], ['ing', '', ' (-ando, -iendo)'], ['ing', 'e', ' (-ando, -iendo)']]) {
    if (t.endsWith(end) && t.length > end.length + 1) {
      let b = t.slice(0, -end.length) + add;
      if (!dict[b] && end === 'ing' && /([a-z])\1$/.test(b)) b = b.slice(0, -1);
      if (dict[b]) return dict[b] + note;
    }
  }
  return null;
}
// Palabras que conservan la mayúscula al ordenar frases.
const KEEP = new Set(['I', "I'm", ...NAMES, ...Object.values(WORDS).filter((w) => /^[A-Z][a-z]/.test(w.en)).map((w) => w.en.split(' ')[0])]);

/* ---------- utilidades ---------- */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const shuffle = (a) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};
export const sample = (a, n) => shuffle(a).slice(0, n);

const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export function numWord(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numWord(n % 100) : '');
  return String(n);
}
// Iguala mayúsculas, puntuación, contracciones y números para comparar respuestas.
export function norm(s) {
  return String(s).toLowerCase().replace(/[’‘`´]/g, "'")
    .replace(/(\d{1,2}):00/g, '$1').replace(/\d+/g, (d) => numWord(Number(d)))
    .replace(/\bcan't\b|\bcannot\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not')
    .replace(/\b(it|he|she|that|what|where|there|who|how|here)'s\b/g, '$1 is')
    .replace(/'m\b/g, ' am').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/'d\b/g, ' would')
    .replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
export function distance(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return d[b.length];
}
const SAME = [['to', 'too', 'two'], ['there', 'their'], ['for', 'four'], ['see', 'sea'], ['by', 'bye', 'buy'], ['know', 'no'], ['write', 'right'], ['ok', 'okay'], ["o'clock", 'oclock'], ['hi', 'high'], ['i', 'eye'], ['son', 'sun'], ['ate', 'eight'], ['meet', 'meat'], ['mr', 'mister'], ['here', 'hear']];
const alike = (a, b) => a === b || SAME.some((g) => g.includes(a) && g.includes(b));
// Marca qué palabras de la frase se reconocieron, respetando el orden.
export function alignSpeech(target, heard) {
  const t = norm(target).split(' '), h = norm(heard).split(' ');
  const m = Array.from({ length: t.length + 1 }, () => new Array(h.length + 1).fill(0));
  for (let i = t.length - 1; i >= 0; i--) for (let j = h.length - 1; j >= 0; j--) m[i][j] = alike(t[i], h[j]) ? m[i + 1][j + 1] + 1 : Math.max(m[i + 1][j], m[i][j + 1]);
  const words = []; let i = 0, j = 0;
  while (i < t.length) {
    if (j < h.length && alike(t[i], h[j])) { words.push([t[i], true]); i++; j++; }
    else if (j < h.length && m[i][j + 1] >= m[i + 1][j]) j++;
    else { words.push([t[i], false]); i++; }
  }
  return { words, score: words.filter((w) => w[1]).length / t.length };
}

/* ---------- progreso ---------- */
const KEY = 'wachanwer-v1';
const DAY = 86400000;
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fresh = () => ({
  v: 2, onboarded: false, start: 0, placed: false, xp: 0, days: {}, done: {}, srs: {}, errors: {}, skills: {}, scen: {}, labs: {}, writings: {}, fixed: 0,
  settings: { name: '', goal: 150, theme: 'auto', voice: '', rate: 0.95, auto: true, mute: false },
});
export let S = fresh();
export function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) adopt(JSON.parse(raw)); } catch { /* datos dañados: se empieza limpio */ }
}
// Avance del curso anterior (12 unidades): se conservan puntos, racha, ajustes y estadísticas.
// Quien ya había estudiado la unidad 1 tiene hecho “¡Hola!” del Inicio absoluto.
function migrate(old) {
  const d = { ...old, v: 2, done: {}, srs: {}, errors: {}, writings: {}, start: 0, placed: false };
  if (Object.keys(old.steps || {}).some((k) => k.startsWith('1.'))) for (const k of ['p1a', 'p1b', 'p1c']) d.done[k] = 100;
  delete d.steps;
  return d;
}
function adopt(data) {
  const f = fresh();
  const obj = (x) => x && typeof x === 'object' && !Array.isArray(x);
  if (obj(data) && data.v === 1) data = migrate(data);
  if (!obj(data) || data.v !== 2) throw new Error('formato');
  S = f;
  for (const k of Object.keys(f)) {
    if (k === 'settings') { if (obj(data.settings)) for (const s of Object.keys(f.settings)) if (typeof data.settings[s] === typeof f.settings[s]) S.settings[s] = data.settings[s]; }
    else if (typeof data[k] === typeof f[k] && (!obj(f[k]) || obj(data[k]))) S[k] = data[k];
  }
  S.done = Object.fromEntries(Object.entries(S.done).filter(([k, v]) => pathItem(k) && typeof v === 'number'));
  S.srs = Object.fromEntries(Object.entries(S.srs).filter(([id, c]) => WORDS[id] && obj(c)));
  S.errors = Object.fromEntries(Object.entries(S.errors).filter(([k, e]) => obj(e) && refOk(k)));
  if (!(S.start >= 0 && S.start < PATH.length)) S.start = 0;
  for (const l of LESSONS) if (isDone(l.id)) addWords(l);
}
function refOk(key) {
  const [k, a, i] = key.split(':');
  if (k === 'w') return !!WORDS[a];
  const l = lesson(a);
  return !!(l && (k === 's' ? l.sentences[i] : k === 'g' ? l.gex[i] : null));
}
export let saveFailed = false;
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); saveFailed = false; } catch { saveFailed = true; }
}
export const exportData = () => JSON.stringify(S);
export function importData(text) { adopt(JSON.parse(text)); save(); }
export function reset() { S = fresh(); save(); }

export function addXp(n) {
  S.xp += n; const d = today(); S.days[d] = (S.days[d] || 0) + n; save();
}
export const xpToday = () => S.days[today()] || 0;
export function streak() {
  const d = new Date(); d.setHours(12, 0, 0, 0);
  if (!S.days[today(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (S.days[today(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export function skill(name, ok) {
  const s = S.skills[name] || (S.skills[name] = { ok: 0, n: 0 });
  s.n++; if (ok) s.ok++;
}
// Lo anterior al punto de inicio (examen de ubicación) cuenta como sabido.
export const isDone = (key) => (S.done[key] || 0) > 0 || (pathItem(key)?.i ?? Infinity) < S.start;
export function markDone(key, pct = 100) {
  S.done[key] = Math.max(S.done[key] || 0, pct, 1);
  const l = lesson(key); if (l) addWords(l);
  save();
}
export const nextItem = () => PATH.find((p) => !isDone(p.key)) || null;
// Se avanza en orden: solo está abierto lo ya hecho y lo siguiente.
export const isOpen = (key) => { const p = pathItem(key), nx = nextItem(); return !!p && (isDone(key) || !nx || p.i <= nx.i); };
export const unitItems = (u) => PATH.filter((p) => p.u === u);
export const unitPct = (u) => { const it = unitItems(u); return Math.round(it.filter((p) => isDone(p.key)).length / it.length * 100); };
export const unitDone = (u) => unitItems(u).every((p) => isDone(p.key));
// Lecciones ya estudiadas: de aquí salen repasos, prácticas y retos.
export const learned = () => LESSONS.filter((l) => isDone(l.id));
export const lessonsDoneIn = (u) => u.lessons.every((l) => isDone(l.id));

/* ---------- repaso espaciado ---------- */
export function addWords(l) { for (const w of l.words) if (!S.srs[w.id]) S.srs[w.id] = { i: 0, e: 2.3, d: Date.now() + DAY * 0.6, n: 0 }; }
// grado: 0 otra vez, 1 difícil, 2 bien, 3 fácil
export function nextInterval(c, g) {
  if (g === 0) return 0;
  if (!c.i) return [0, 1, 2, 4][g];
  return Math.min(365, Math.max(c.i + 1, Math.round(c.i * [0, 1.2, c.e, c.e * 1.3][g])));
}
export function grade(id, g, now = Date.now()) {
  const c = S.srs[id] || (S.srs[id] = { i: 0, e: 2.3, d: 0, n: 0 });
  const i = nextInterval(c, g);
  c.e = Math.min(3, Math.max(1.3, c.e + [-0.2, -0.1, 0, 0.1][g]));
  c.i = i; c.n++; c.d = now + (g === 0 ? 10 * 60000 : i * DAY - DAY * 0.3);
  save();
}
export const dueWords = (now = Date.now()) => Object.entries(S.srs).filter(([, c]) => c.d <= now).sort((a, b) => a[1].d - b[1].d).map(([id]) => WORDS[id]);

/* ---------- cuaderno de errores ---------- */
export function logError(ref) {
  if (!ref) return;
  const e = S.errors[ref] || (S.errors[ref] = { n: 0, ok: 0, t: 0 });
  e.n++; e.ok = 0; e.t = Date.now();
}
export function logFix(ref) {
  const e = ref && S.errors[ref]; if (!e) return;
  if (++e.ok >= 3) { delete S.errors[ref]; S.fixed++; }
}

/* ---------- generadores de ejercicios ---------- */
// Opciones falsas: solo palabras ya enseñadas (de la misma lección o anteriores).
const others = (w, key) => {
  const l = lesson(w.lesson), known = LESSONS.filter((x) => x.n <= l.n).flatMap((x) => x.words);
  const pool = [...shuffle(l.words), ...shuffle(known)];
  const out = [];
  for (const o of pool) if (o[key] !== w[key] && o.es !== w.es && !out.includes(o[key])) { out.push(o[key]); if (out.length === 3) break; }
  return out;
};
export function wordEx(w, kind) {
  const ref = `w:${w.id}`;
  if (kind === 'en') return { t: 'mc', skill: 'vocab', ref, head: '¿Qué significa?', q: w.en, big: true, say: w.en, options: [w.es, ...others(w, 'es')], why: `${w.exEn} ${w.exEs}` };
  if (kind === 'es') return { t: 'mc', skill: 'vocab', ref, head: '¿Cómo se dice en inglés?', q: w.es, emoji: w.emoji, big: true, enOptions: true, options: [w.en, ...others(w, 'en')], after: w.en, why: w.exEn };
  if (kind === 'hear') return { t: 'mc', skill: 'listen', ref, head: 'Escucha y elige el significado', say: w.en, hide: true, q: w.en, options: [w.es, ...others(w, 'es')], why: w.exEn };
  return { t: 'type', skill: 'vocab', ref, head: 'Escríbelo en inglés', q: w.es, emoji: w.emoji, big: true, accept: [w.en], typo: true, after: w.en, why: w.exEn };
}
const clean = (s) => s.replace(/’/g, "'");
export function orderEx(en, es, ref) {
  const toks = clean(en).replace(/[“”"]/g, '').replace(/[.,!?…]/g, ' ').trim().split(/\s+/);
  if (!KEEP.has(toks[0]) && !/^[A-Z]$/.test(toks[0])) toks[0] = toks[0].toLowerCase();
  return { t: 'order', skill: 'grammar', ref, head: 'Ordena la frase', q: es || 'Forma una frase correcta', tokens: toks, accept: [en], after: en };
}
export function sentEx(l, i, kind) {
  const [en, es] = l.sentences[i], ref = `s:${l.id}:${i}`;
  if (kind === 'order') return orderEx(en, es, ref);
  if (kind === 'speak') return { t: 'speak', skill: 'speak', ref, head: 'Dilo en voz alta', q: en, es };
  return { t: 'type', skill: 'listen', ref, head: 'Escribe lo que escuchas', say: en, hide: true, accept: [en], typo: true, after: en, why: es, slow: true };
}
// Distingue opciones en español (“Abro mi libro”) de opciones en inglés.
export const isEnglish = (o) => !/[áéíóúñ¿¡]|\b(de|la|el|mi|mis|un|una|en|y|con|que|lo|las|los|es|se|abro|cierro|leo|escucho|siento|pongo|roja|azul|negra|cansado|feliz|triste|hasta|solo|dos|tres|uno|cómo|quién|dónde)\b/i.test(o);
export const fullOf = (q, a) => q.replace('___', a).replace(/\s*\([^)]*\)/g, '').replace(/^./, (c) => c.toUpperCase());
export function gramEx(l, i) {
  const [k, q, a, why] = l.gex[i], ref = `g:${l.id}:${i}`;
  if (k === 'mc') {
    const full = q.includes('___') && !a[0].startsWith('(') ? fullOf(q, a[0]) : (/[a-z]/i.test(a[0]) && a[0].includes(' ') ? a[0] : '');
    return { t: 'mc', skill: 'grammar', ref, head: 'Elige la opción correcta', q, options: a, enOptions: a.every(isEnglish), why, after: full };
  }
  const accept = a.split('|');
  if (k === 'fill') return { t: 'type', skill: 'grammar', ref, head: 'Completa la frase', q, accept, why, after: fullOf(q, accept[0]) };
  return { t: 'type', skill: 'grammar', ref, head: 'Corrige el error', q, wrong: true, accept, why, after: accept[0], strict: norm(q) === norm(accept[0]) };
}
// Para repasar errores se cambia la forma del ejercicio respecto a la última vez.
export function fromRef(ref, turn = 0) {
  const [k, a, b] = ref.split(':');
  if (k === 'w') return wordEx(WORDS[a], ['es', 'type', 'hear', 'en'][turn % 4]);
  const l = lesson(a), i = Number(b);
  if (k === 's') return sentEx(l, i, ['order', 'dict'][turn % 2]);
  const g = gramEx(l, i);
  const words = g.after ? g.after.split(/\s+/).length : 0;
  return turn % 2 && words >= 3 && words <= 9 && !/[.?!] /.test(g.after) ? { ...orderEx(g.after, '', ref), why: g.why } : g;
}
export const qEx = (q, sk) => ({ t: 'mc', skill: sk, head: 'Comprensión', q: q[0], options: q.slice(1) });

// Mezcla de ejercicios solo con lo que enseñan las lecciones dadas.
export function mixed(lessons, n) {
  const pool = [];
  for (const l of lessons) {
    for (const w of l.words) pool.push(() => wordEx(w, sample(['en', 'es', 'hear', 'type'], 1)[0]));
    l.sentences.forEach((_, i) => { pool.push(() => sentEx(l, i, 'order')); pool.push(() => sentEx(l, i, 'dict')); });
    l.gex.forEach((_, i) => { pool.push(() => gramEx(l, i)); pool.push(() => gramEx(l, i)); });
  }
  const seen = new Set(), out = [];
  for (const f of shuffle(pool)) { const e = f(); if (!seen.has(e.ref)) { seen.add(e.ref); out.push(e); } if (out.length >= n) break; }
  return out;
}

export function checkTyped(ex, value) {
  if (ex.strict) return { ok: ex.accept.some((a) => a.replace(/[.!?]/g, '').trim() === value.replace(/[.!?]/g, '').trim()) };
  const v = norm(value);
  if (ex.accept.some((a) => norm(a) === v)) return { ok: true };
  // Deletreo: “A-N-A”, “A N A” y “ANA” valen lo mismo.
  const letters = (s) => norm(s).split(' ').every((t) => t.length === 1);
  if (ex.accept.some((a) => letters(a) && norm(a).replace(/ /g, '') === v.replace(/ /g, ''))) return { ok: true };
  if (ex.typo && ex.accept.some((a) => { const n = norm(a); return n.length > 4 && distance(n, v) <= (n.length > 20 ? 2 : 1); })) return { ok: true, typo: true };
  return { ok: false };
}

/* ---------- revisor de escritura ---------- */
const COMMON = [
  [/\bi have (\d+|[a-z]+(ty|teen)|ten|eleven|twelve)([- ][a-z]+)? years/i, 'La edad se dice con to be: “I am 30 years old”.'],
  [/\bhave (hungry|thirsty|cold|hot|sleepy)\b(?! \w*(water|coffee|food|drink))/i, 'Hambre, sed, frío y sueño van con to be: “I am hungry”.'],
  [/(^|[.!?]\s+)(is|are|am) (?!there|it|he|she|they|you|we|the|this|that|these|those|my|your|his|her|our|their|i\b)/i, 'Parece que falta el sujeto: “It is…”, “He is…”.'],
  [/\b(he|she|it) (have|do|go|work|live|like|want|need|study|play|speak|eat)\b/i, 'Con he, she, it el verbo lleva -s: “she works”, “he has”. (Después de does o can no la lleva.)', /\b(does|can|did|will|doesn't|can't|didn't) (not )?(he|she|it) /i],
  [/\b(he|she|it) don'?t\b/i, 'Con he, she, it se usa doesn’t.'],
  [/\bpeople is\b/i, 'People es plural: “people are”.'],
  [/\b(i|he|she|we|they|you) no \w+/i, 'Para negar usa don’t, doesn’t o not: “I don’t like”.'],
  [/\bcan to\b/i, 'Después de can no va “to”.'],
  [/\b(did|didn'?t) (not )?(went|had|ate|saw|was|\w+ed)\b/i, 'Después de did o didn’t, el verbo va en su forma normal.'],
  [/\b(car|house|bag|dog|cat|shirt|shoes) (red|blue|green|black|white|big|small|new|old)\b(?! (and|one))/i, 'El adjetivo va antes: “a red car”.'],
  [/\b(am|is) (teacher|student|doctor|engineer|driver|nurse|lawyer)\b/i, 'Las profesiones llevan a o an: “I am a teacher”.'],
  [/\b(a) (apple|engineer|umbrella|egg|orange|old|office|interesting|english)\b/i, 'Antes de sonido de vocal se usa an.'],
  [/(^|[^a-zA-Z'])i([^a-zA-Z]|$)/, '“I” (yo) siempre va con mayúscula.', null],
  [/\bmexican[s]?\b/, 'Las nacionalidades llevan mayúscula: Mexican.', null],
];
export function reviewWriting(text, w) {
  const t = text.replace(/’/g, "'");
  const checks = w.checks.map(([label, re]) => [label, new RegExp(re, 'i').test(t)]);
  const n = (t.match(/[a-z']+/gi) || []).length;
  checks.unshift([`Escribes al menos ${w.min} palabras (llevas ${n})`, n >= w.min]);
  const tips = COMMON.filter(([re, , not]) => re.test(t) && !(not && not.test(t))).map((c) => c[1]);
  if (t.trim() && !/[.!?]["']?\s*$/.test(t)) tips.push('Termina la última frase con punto.');
  if (/(^|[.!?]\s+)[a-z]/.test(t.trim())) tips.push('Empieza cada frase con mayúscula.');
  return { checks, tips, ok: checks.every((c) => c[1]) };
}

/* ---------- medallas ---------- */
export const BADGES = [
  ['🌱', 'Primer paso', 'Termina tu primera lección', () => LESSONS.some((l) => (S.done[l.id] || 0) > 0)],
  ['🔥', 'Tres seguidos', 'Racha de 3 días', () => streak() >= 3],
  ['⚡', 'Semana completa', 'Racha de 7 días', () => streak() >= 7],
  ['🎯', 'Meta cumplida', 'Alcanza tu meta diaria', () => Object.values(S.days).some((x) => x >= S.settings.goal)],
  ['📘', 'Unidad dominada', 'Aprueba el reto de una unidad', () => UNITS.some((u) => (S.done[`${u.id}.test`] || 0) > 0)],
  ['🚀', 'Despegue', 'Termina el Inicio absoluto', () => LEVELS[0].units.every(unitDone)],
  ['🗣️', 'Sin pena', 'Di 25 frases en voz alta', () => (S.skills.speak?.ok || 0) >= 25],
  ['👂', 'Buen oído', '40 aciertos de escucha', () => (S.skills.listen?.ok || 0) >= 40],
  ['🧠', 'Memoria', 'Repasa 100 tarjetas', () => Object.values(S.srs).reduce((a, c) => a + c.n, 0) >= 100],
  ['🩹', 'Del error se aprende', 'Corrige 10 errores del cuaderno', () => S.fixed >= 10],
  ['🎭', 'Vida real', 'Termina 3 situaciones', () => Object.keys(S.scen).length >= 3],
  ['✍️', 'Escritor', 'Escribe 5 textos', () => Object.keys(S.writings).length >= 5],
  ['🏆', 'Nivel A1', 'Completa las 12 unidades del A1', () => LEVELS[1].units.every(unitDone)],
];
