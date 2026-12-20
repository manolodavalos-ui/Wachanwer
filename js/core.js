// Datos, texto, progreso y repaso espaciado. Sin DOM: también lo usan las pruebas.
import U1 from '../data/units1.js';
import U2 from '../data/units2.js';
import { GLOSS } from '../data/glossary.js';

export const UNITS = [...U1, ...U2];
export const unit = (id) => UNITS.find((u) => u.id === Number(id));
export const STEPS = [
  ['vocab', 'Vocabulario', '🗂️', 'Palabras nuevas con audio'],
  ['grammar', 'Gramática', '🧩', 'Explicación corta y ejercicios'],
  ['listen', 'Escucha', '🎧', 'Diálogo y dictado'],
  ['speak', 'Habla', '🎙️', 'Di las frases en voz alta'],
  ['read', 'Lee y escribe', '✍️', 'Historia y texto propio'],
  ['test', 'Reto final', '🏁', 'Aprueba con 80 % o más'],
];
export const SKILLS = { vocab: 'Vocabulario', grammar: 'Gramática', listen: 'Escucha', speak: 'Habla', read: 'Lectura', write: 'Escritura' };

/* ---------- vocabulario ---------- */
export const WORDS = {};
for (const u of UNITS) {
  u.words = u.vocab.map((row, i) => {
    const [emoji, en, es, exEn, exEs] = row.split('|');
    const w = { id: `${u.id}-${i}`, unit: u.id, emoji, en: en.replace(/’/g, "'"), es, exEn: exEn.replace(/’/g, "'"), exEs };
    WORDS[w.id] = w;
    return w;
  });
}
const dict = {};
for (const w of Object.values(WORDS)) if (!w.en.includes(' ')) dict[w.en.toLowerCase()] = w.es;
Object.assign(dict, GLOSS);
export function translate(token) {
  const t = token.toLowerCase().replace(/’/g, "'").replace(/^[^a-z']+|[^a-z']+$/g, '').replace(/^'+|'+$/g, '');
  if (!t) return null;
  return dict[t] || (t.endsWith("'s") && dict[t.slice(0, -2)] ? `${dict[t.slice(0, -2)]} (posesivo o “es”)` : null);
}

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
  v: 1, onboarded: false, start: 1, placed: false, xp: 0, days: {}, steps: {}, srs: {}, errors: {}, skills: {}, scen: {}, labs: {}, writings: {}, fixed: 0,
  settings: { name: '', goal: 150, theme: 'auto', voice: '', rate: 0.95, auto: true, mute: false },
});
export let S = fresh();
export function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) adopt(JSON.parse(raw)); } catch { /* datos dañados: se empieza limpio */ }
}
function adopt(data) {
  const f = fresh();
  const obj = (x) => x && typeof x === 'object' && !Array.isArray(x);
  if (!obj(data) || data.v !== 1) throw new Error('formato');
  S = f;
  for (const k of Object.keys(f)) {
    if (k === 'settings') { if (obj(data.settings)) for (const s of Object.keys(f.settings)) if (typeof data.settings[s] === typeof f.settings[s]) S.settings[s] = data.settings[s]; }
    else if (typeof data[k] === typeof f[k] && (!obj(f[k]) || obj(data[k]))) S[k] = data[k];
  }
  S.srs = Object.fromEntries(Object.entries(S.srs).filter(([id, c]) => WORDS[id] && obj(c)));
  S.errors = Object.fromEntries(Object.entries(S.errors).filter(([k, e]) => obj(e) && refOk(k)));
  if (!unit(S.start)) S.start = 1;
}
function refOk(key) {
  const [k, u, i] = key.split(':');
  if (k === 'w') return !!WORDS[u];
  return !!(unit(u) && (k === 's' ? unit(u).sentences[i] : k === 'g' ? unit(u).gex[i] : null));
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
export const stepDone = (u, s) => !!S.steps[`${u}.${s}`];
export function markStep(u, s, pct = 100) {
  const k = `${u}.${s}`; S.steps[k] = Math.max(S.steps[k] || 0, pct, 1);
  if (s === 'vocab') addWords(unit(u));
  save();
}
export const unitPct = (u) => Math.round(STEPS.filter(([s]) => stepDone(u, s)).length / STEPS.length * 100);
export function nextStep() {
  const order = [...UNITS.filter((u) => u.id >= S.start), ...UNITS.filter((u) => u.id < S.start)];
  for (const u of order) for (const [s] of STEPS) if (!stepDone(u.id, s)) return { u, s };
  return null;
}
export const seenUnits = () => {
  const l = UNITS.filter((u) => STEPS.some(([s]) => stepDone(u.id, s)));
  return l.length ? l : [unit(S.start)];
};

/* ---------- repaso espaciado ---------- */
export function addWords(u) { for (const w of u.words) if (!S.srs[w.id]) S.srs[w.id] = { i: 0, e: 2.3, d: Date.now() + DAY * 0.6, n: 0 }; }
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
const others = (w, key) => {
  const pool = [...shuffle(unit(w.unit).words), ...shuffle(Object.values(WORDS))];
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
const KEEP = /^(I|I'm|I'd|I'll|Mexico|Mexican|American|Canada|Canadian|English|Spanish|Ana|Luis|Puebla|Sunday|Monday|Friday|Emma|Maria|Peter|Anna|Max|TV)$/;
export function orderEx(en, es, ref) {
  const toks = clean(en).replace(/[.,!?]/g, '').split(/\s+/);
  if (!KEEP.test(toks[0])) toks[0] = toks[0].toLowerCase();
  return { t: 'order', skill: 'grammar', ref, head: 'Ordena la frase', q: es || 'Forma una frase correcta', tokens: toks, accept: [en], after: en };
}
export function sentEx(u, i, kind) {
  const [en, es] = u.sentences[i], ref = `s:${u.id}:${i}`;
  if (kind === 'order') return orderEx(en, es, ref);
  if (kind === 'speak') return { t: 'speak', skill: 'speak', ref, head: 'Dilo en voz alta', q: en, es };
  return { t: 'type', skill: 'listen', ref, head: 'Escribe lo que escuchas', say: en, hide: true, accept: [en], typo: true, after: en, why: es, slow: true };
}
export function gramEx(u, i) {
  const [k, q, a, why] = u.gex[i], ref = `g:${u.id}:${i}`;
  if (k === 'mc') {
    const full = q.includes('___') && !a[0].startsWith('(') ? q.replace('___', a[0]).replace(/\s*\([^)]*\)/g, '') : (/[a-z]/i.test(a[0]) && a[0].includes(' ') ? a[0] : '');
    return { t: 'mc', skill: 'grammar', ref, head: 'Elige la opción correcta', q, options: a, enOptions: true, why, after: full };
  }
  const accept = a.split('|');
  if (k === 'fill') return { t: 'type', skill: 'grammar', ref, head: 'Completa la frase', q, accept, why, after: q.replace('___', accept[0]).replace(/\s*\([^)]*\)/g, '').replace(/^./, (c) => c.toUpperCase()) };
  return { t: 'type', skill: 'grammar', ref, head: 'Corrige el error', q, wrong: true, accept, why, after: accept[0], strict: norm(q) === norm(accept[0]) };
}
// Para repasar errores se cambia la forma del ejercicio respecto a la última vez.
export function fromRef(ref, turn = 0) {
  const [k, a, b] = ref.split(':');
  if (k === 'w') return wordEx(WORDS[a], ['es', 'type', 'hear', 'en'][turn % 4]);
  const u = unit(a), i = Number(b);
  if (k === 's') return sentEx(u, i, ['order', 'dict'][turn % 2]);
  const g = gramEx(u, i);
  const words = g.after ? g.after.split(/\s+/).length : 0;
  return turn % 2 && words >= 3 && words <= 9 && !/[.?!] /.test(g.after) ? { ...orderEx(g.after, '', ref), why: g.why } : g;
}
export const qEx = (q, sk) => ({ t: 'mc', skill: sk, head: 'Comprensión', q: q[0], options: q.slice(1) });

export function mixed(units, n) {
  const pool = [];
  for (const u of units) {
    for (const w of u.words) pool.push(() => wordEx(w, sample(['en', 'es', 'hear', 'type'], 1)[0]));
    u.sentences.forEach((_, i) => { pool.push(() => sentEx(u, i, 'order')); pool.push(() => sentEx(u, i, 'dict')); });
    u.gex.forEach((_, i) => { pool.push(() => gramEx(u, i)); pool.push(() => gramEx(u, i)); });
  }
  const seen = new Set(), out = [];
  for (const f of shuffle(pool)) { const e = f(); if (!seen.has(e.ref)) { seen.add(e.ref); out.push(e); } if (out.length >= n) break; }
  return out;
}

export function checkTyped(ex, value) {
  if (ex.strict) return { ok: ex.accept.some((a) => a.replace(/[.!?]/g, '').trim() === value.replace(/[.!?]/g, '').trim()) };
  const v = norm(value);
  if (ex.accept.some((a) => norm(a) === v)) return { ok: true };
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
  ['🌱', 'Primer paso', 'Termina tu primera lección', () => Object.keys(S.steps).length >= 1],
  ['🔥', 'Tres seguidos', 'Racha de 3 días', () => streak() >= 3],
  ['⚡', 'Semana completa', 'Racha de 7 días', () => streak() >= 7],
  ['🎯', 'Meta cumplida', 'Alcanza tu meta diaria', () => Object.values(S.days).some((x) => x >= S.settings.goal)],
  ['📘', 'Unidad dominada', 'Completa una unidad', () => UNITS.some((u) => unitPct(u.id) === 100)],
  ['🗣️', 'Sin pena', 'Di 25 frases en voz alta', () => (S.skills.speak?.ok || 0) >= 25],
  ['👂', 'Buen oído', '40 aciertos de escucha', () => (S.skills.listen?.ok || 0) >= 40],
  ['🧠', 'Memoria', 'Repasa 100 tarjetas', () => Object.values(S.srs).reduce((a, c) => a + c.n, 0) >= 100],
  ['🩹', 'Del error se aprende', 'Corrige 10 errores del cuaderno', () => S.fixed >= 10],
  ['🎭', 'Vida real', 'Termina las 5 situaciones', () => Object.keys(S.scen).length >= 5],
  ['✍️', 'Escritor', 'Escribe 5 textos', () => Object.keys(S.writings).length >= 5],
  ['🏆', 'Nivel A1', 'Completa las 12 unidades', () => UNITS.every((u) => unitPct(u.id) === 100)],
];
