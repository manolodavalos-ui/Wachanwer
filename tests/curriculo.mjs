// Regla del curso: nada se pregunta ni se usa en inglés antes de enseñarse.
// Recorre las lecciones en orden y revisa cada frase contra lo enseñado hasta ese momento:
//   1) cada palabra debe estar en el vocabulario, en las palabras de apoyo (also) o en una frase fija (chunks);
//   2) cada estructura (negación, preguntas, plural, posesivo…) debe estar en los tags de una lección anterior o actual.
import * as C from '../app/js/core.js';
import { SCENARIOS, PRON } from '../app/data/extra.js';
import BLOCKS, { phrase } from '../app/data/blocks.js';

const errors = [];
const lex = new Set(), tags = new Set(), chunks = [];
const NAMES = new Set(C.NAMES.map((n) => n.toLowerCase()));

// Detectores de estructuras. Se aplican a cada oración ya normalizada (sin frases fijas).
const RULES = [
  ['be', /\b(am|is|are)\b/],
  ['be-neg', /\b(am|is|are) not\b/],
  ['be-q', /^(am|is|are) (i|you|he|she|it|we|they|this|that|these|those|the|my|your|his|her|our|their|[a-z]+) /],
  ['poss-s', /\b[a-z]+'s\b/],
  ['there', /\bthere (is|are)\b/],
  ['there-neg', /\bthere (is|are) not\b|\bthere (is|are) no\b/],
  ['there-q', /^(is|are) there\b/],
  ['pres-3s', /\b(he|she|it) (?!is\b|was\b)[a-z]+s\b/],
  ['pres-neg', /\b(do|does) not\b/],
  ['pres-q', /^(do|does) /],
  ['wh-do', /^(what|where|when|who|how|what time|why)( [a-z]+)? (do|does) /],
  ['can', /\bcan\b/],
  ['can-neg', /\bcan not\b/],
  ['can-q', /^can (i|you|he|she|it|we|they) /],
  ['cont', /\b(am|is|are) (not )?[a-z]+ing\b/],
  ['cont-q', /^(am|is|are) [a-z]+ [a-z]+ing\b/],
  ['imper-neg', /^do not /],
];

const words = (s) => C.norm(s).split(' ').filter(Boolean);
function learn(text) { for (const t of words(text)) lex.add(t); }
function known(t) {
  if (lex.has(t) || NAMES.has(t) || /^[a-z]$/.test(t)) return true;
  const base = [t.replace(/'s$/, '')];
  if (tags.has('plural') || tags.has('pres-3s')) base.push(t.replace(/s$/, ''), t.replace(/es$/, ''), t.replace(/ies$/, 'y'));
  if (tags.has('cont')) base.push(t.replace(/ing$/, ''), t.replace(/ing$/, 'e'), t.replace(/([a-z])\1ing$/, '$1'));
  return base.some((b) => lex.has(b) || NAMES.has(b));
}
// Revisa un texto en inglés. where: dónde está, para el mensaje.
function check(text, where, { grammar = true } = {}) {
  if (!text) return;
  const plain = String(text).replace(/“[^”]*”/g, ' ').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{20E3}]/gu, ' ');
  for (const raw of plain.split(/(?<=[.!?…])\s+/)) {
    let s = raw;
    for (const c of chunks) s = s.replace(new RegExp(c.replace(/[?.!]+$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['’]"), 'gi'), ' ');
    const n = C.norm(s);
    for (const t of n.split(' ').filter(Boolean)) if (!known(t)) errors.push(`${where}: “${t}” no se ha enseñado («${raw.trim()}»)`);
    if (grammar) for (const [tag, re] of RULES) if (re.test(n) && !tags.has(tag)) errors.push(`${where}: usa la estructura “${tag}” antes de enseñarla («${raw.trim()}»)`);
  }
}
// ¿Es una frase en inglés? (Las consignas en español no se revisan.) Se decide por cuántas palabras ya se conocen.
const looksEnglish = (s) => { if (/[¿¡áéíóúñ]/i.test(s)) return false; const t = words(s.replace(/“[^”]*”/g, ' ')); return t.length > 0 && t.filter(known).length / t.length >= 0.5; };
// Opciones de una sola palabra pueden ser errores a propósito (“fiveteen”): no se revisan.
const option = (o) => C.isEnglish(o) && /\s/.test(o.trim()) && !/^[\d\s,.-]+$/.test(o);

for (const u of C.UNITS) {
  for (const l of u.lessons) {
    const at = `${l.id} (${l.title})`;
    // Primero se aprende lo nuevo de la lección…
    for (const c of l.chunks || []) { chunks.push(c); learn(c); }
    for (const w of l.words) learn(w.en);
    for (const a of l.also || []) learn(a.split('|')[0].replace(/…/g, ' '));
    for (const t of l.tags || []) tags.add(t);
    // …y luego se revisa todo lo que la lección usa.
    for (const w of l.words) check(w.exEn, `${at}, ejemplo de “${w.en}”`);
    for (const p of l.grammar?.points || []) for (const [en] of p[2]) check(en, `${at}, explicación`);
    l.gex.forEach(([k, q, a], i) => {
      const where = `${at}, ejercicio ${i + 1}`;
      if (k === 'mc') {
        // Solo se revisa la respuesta correcta: las opciones falsas pueden tener errores a propósito.
        if (q.includes('___')) check(C.fullOf(q, a[0]), where);
        else { if (looksEnglish(q)) check(q.replace(/\(.*?\)/g, ''), where); if (option(a[0])) check(a[0], where); }
      } else if (k === 'fill') a.split('|').forEach((x) => check(C.fullOf(q, x), where));
      else a.split('|').forEach((x) => check(x, where)); // la frase con error se corrige: no se revisa
    });
    if (BLOCKS[l.id]) { const b = BLOCKS[l.id]; for (const [, f] of b.who) for (const k of b.forms) check(phrase(f[k][0]), `${at}, bloques`); (b.ask || []).forEach(([en]) => check(en, `${at}, bloques`)); }
    l.sentences.forEach(([en], i) => check(en, `${at}, frase ${i + 1}`));
    if (l.words.length < 4 || l.words.length > 11) errors.push(`${at}: tiene ${l.words.length} palabras nuevas (lo ideal es 5 a 9)`);
    if (l.gex.length < 5) errors.push(`${at}: solo ${l.gex.length} ejercicios`);
    if (l.sentences.length < 5) errors.push(`${at}: solo ${l.sentences.length} frases`);
  }
  const at = `${u.id} (${u.title})`;
  u.dialogue.lines.forEach(([, en]) => check(en, `${at}, diálogo`));
  u.story.text.forEach(([en]) => check(en, `${at}, historia`));
  check(u.writing.model, `${at}, ejemplo de escritura`);
  u.writing.starters.forEach((s) => check(s.replace(/…/g, ''), `${at}, frase para empezar`));
  // Situaciones y laboratorios que se abren al terminar esta unidad.
  for (const s of SCENARIOS.filter((z) => z.unit === u.id)) {
    for (const [w] of s.words || []) learn(w);
    for (const [k, n] of Object.entries(s.nodes)) { check(n.en, `situación ${s.id}/${k}`); (n.o || []).forEach((o) => check(o[0], `situación ${s.id}/${k}, opción`)); }
  }
  for (const [k, p] of Object.entries(PRON).filter(([, z]) => z.unit === u.id)) {
    p.phrases.forEach(([en]) => check(en, `laboratorio ${k}`));
  }
}
for (const s of SCENARIOS) if (!C.unit(s.unit)) errors.push(`situación ${s.id}: unidad “${s.unit}” no existe`);
for (const [k, p] of Object.entries(PRON)) if (!C.unit(p.unit)) errors.push(`laboratorio ${k}: unidad “${p.unit}” no existe`);

if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} problemas en el orden del curso.`); process.exit(1); }
console.log(`Orden del curso: todo se enseña antes de usarse (${C.LESSONS.length} lecciones, ${lex.size} palabras).`);
