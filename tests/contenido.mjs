// Revisa el contenido y la lógica: node tests/contenido.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const store = {}; globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
const C = await import('../app/js/core.js');
const { SCENARIOS, PRON, PLACEMENT } = await import('../app/data/extra.js');
const bad = []; const check = (c, m) => { if (!c) bad.push(m); };

check(C.UNITS.length === 12, 'deben ser 12 unidades');
const missing = new Set();
for (const u of C.UNITS) {
  const at = `U${u.id}`;
  check(u.words.length === 14, `${at}: ${u.words.length} palabras`);
  u.words.forEach((w) => check(w.emoji && w.en && w.es && w.exEn && w.exEs && !w.exEs.includes('|'), `${at}: palabra incompleta ${w.en}`));
  u.gex.forEach((g, i) => {
    const e = C.gramEx(u, i);
    if (g[0] === 'mc') check(new Set(g[2]).size === g[2].length && g[2].length >= 3, `${at} gex${i}: opciones`);
    if (g[0] === 'fill') check(g[1].includes('___'), `${at} gex${i}: falta hueco`);
    if (g[0] !== 'mc') for (const a of e.accept) check(C.checkTyped(e, a).ok, `${at} gex${i}: no acepta "${a}"`);
    if (g[0] === 'fix') check(!C.checkTyped(e, g[1]).ok, `${at} gex${i}: acepta la frase incorrecta`);
    for (const t of [0, 1]) check(C.fromRef(`g:${u.id}:${i}`, t), `${at} gex${i}: fromRef`);
  });
  u.sentences.forEach(([en], i) => {
    const o = C.sentEx(u, i, 'order'); check(C.norm(o.tokens.join(' ')) === C.norm(en), `${at} s${i}: orden "${en}"`);
    check(C.checkTyped(C.sentEx(u, i, 'dict'), en.toUpperCase()).ok, `${at} s${i}: dictado`);
    check(C.alignSpeech(en, en).score === 1, `${at} s${i}: voz`);
  });
  const r = C.reviewWriting(u.writing.model, u.writing);
  check(r.ok, `${at}: el modelo de escritura no cumple ${JSON.stringify(r.checks.filter((c) => !c[1]))}`);
  check(!r.tips.length, `${at}: falso error en el modelo: ${r.tips}`);
  check(PRON[u.pron], `${at}: laboratorio ${u.pron}`);
  for (const q of [...u.dialogue.q, ...u.story.q]) check(new Set(q).size === 4, `${at}: pregunta ${q[0]}`);
  for (const [en] of u.story.text) for (const t of en.split(/\s+/)) if (/[a-z]/i.test(t) && !C.translate(t)) missing.add(`${t} (U${u.id})`);
}
for (const s of SCENARIOS) {
  const seen = new Set(), walk = (k) => { if (seen.has(k)) return; seen.add(k); const n = s.nodes[k]; if (!n) return bad.push(`${s.id}: falta nodo ${k}`); n.o?.forEach((o) => { check(o.length === 5, `${s.id}.${k}: opción incompleta`); walk(o[2]); }); };
  walk('start'); check(seen.has('end'), `${s.id}: sin final`);
  for (const k of Object.keys(s.nodes)) { check(seen.has(k), `${s.id}: nodo huérfano ${k}`); check(!s.nodes[k].o || s.nodes[k].o.some((o) => o[3] === 2), `${s.id}.${k}: sin respuesta buena`); }
}
PLACEMENT.forEach(([u], i) => check(u === Math.floor(i / 2) + 1, `examen: orden en ${i}`));

// lógica
assert.equal(C.norm("I can't. It’s 6:00!"), 'i can not it is six');
assert.equal(C.norm('25'), 'twenty five');
assert.ok(C.alignSpeech('I have two brothers.', 'I have brothers').score === 0.75);
const hasTip = (t, w) => C.reviewWriting(t, C.UNITS[1].writing).tips.some((x) => x.includes(w));
assert.ok(hasTip('I have 30 years.', 'edad')); assert.ok(hasTip('She have a dog.', 'lleva -s')); assert.ok(!hasTip('Does she have a dog?', 'lleva -s')); assert.ok(hasTip('i am Ana.', 'mayúscula'));
C.grade('1-0', 2, 0); assert.equal(C.S.srs['1-0'].i, 2); C.grade('1-0', 2, 0); assert.equal(C.S.srs['1-0'].i, 5); C.grade('1-0', 0, 0); assert.equal(C.S.srs['1-0'].i, 0);
C.logError('s:1:0'); for (let i = 0; i < 3; i++) C.logFix('s:1:0'); assert.ok(!C.S.errors['s:1:0']);
C.addXp(10); assert.equal(C.streak(), 1);
const copy = C.exportData(); assert.throws(() => C.importData('{"v":9}')); C.importData(copy); assert.equal(C.S.xp, 10);
assert.ok(C.mixed([C.UNITS[0]], 15).length === 15);

// el service worker debe guardar todos los archivos
if (existsSync(new URL('../app/sw.js', import.meta.url))) {
  const sw = readFileSync(new URL('../app/sw.js', import.meta.url), 'utf8');
  for (const d of ['js', 'css', 'data', 'icons']) for (const f of readdirSync(new URL(`../app/${d}`, import.meta.url))) check(sw.includes(`${d}/${f}`), `sw.js no incluye ${d}/${f}`);
}
// cada palabra, ejemplo y frase del curso debe tener su grabación
{
  const { audioHash } = await import('../app/js/audiokey.js');
  const LISTA = (await import('../app/audio/lista.js')).default;
  const has = (t, v = 'a') => LISTA.has(`${v}-${audioHash(t)}`);
  for (const w of Object.values(C.WORDS)) { check(has(w.en), `sin audio: ${w.en}`); check(has(w.exEn), `sin audio: ${w.exEn}`); }
  for (const u of C.UNITS) if (u.writing?.model) check(has(u.writing.model), `sin audio: ${u.writing.model}`);
  for (const u of C.UNITS) for (const [en] of u.sentences) { check(has(en), `sin audio: ${en}`); check(LISTA.has(`as-${audioHash(en)}`), `sin audio lento: ${en}`); }
  for (const n of LISTA) check(existsSync(new URL(`../app/audio/${n}.mp3`, import.meta.url)), `falta el archivo ${n}.mp3`);
}
if (missing.size) console.log('Sin traducción:', [...missing].join(', '));
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('Contenido y lógica: todo bien.');
