// Revisa el contenido y la lógica: node tests/contenido.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const store = {}; globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
const C = await import('../app/js/core.js');
const { SCENARIOS, PRON, PLACEMENT } = await import('../app/data/extra.js');
const bad = []; const check = (c, m) => { if (!c) bad.push(m); };

check(C.UNITS.length === 18, 'deben ser 18 unidades (6 de inicio y 12 de A1)');
const missing = new Set();
for (const u of C.UNITS) {
  check(u.lessons.length === 3, `${u.id}: deben ser 3 lecciones`);
  for (const l of u.lessons) {
    const at = l.id;
    check(l.title && l.goal && l.grammar?.title && l.grammar.points?.length, `${at}: falta título, meta o explicación`);
    l.words.forEach((w) => check(w.emoji && w.en && w.es && w.exEn && w.exEs && !w.exEs.includes('|'), `${at}: palabra incompleta ${w.en}`));
    l.gex.forEach((g, i) => {
      const e = C.gramEx(l, i);
      if (g[0] === 'mc') check(new Set(g[2]).size === g[2].length && g[2].length >= 3, `${at} gex${i}: opciones`);
      if (g[0] === 'fill') check(g[1].includes('___'), `${at} gex${i}: falta hueco`);
      if (g[0] !== 'mc') for (const a of e.accept) check(C.checkTyped(e, a).ok, `${at} gex${i}: no acepta "${a}"`);
      if (g[0] === 'fix') check(!C.checkTyped(e, g[1]).ok, `${at} gex${i}: acepta la frase incorrecta`);
      for (const t of [0, 1]) check(C.fromRef(`g:${l.id}:${i}`, t), `${at} gex${i}: fromRef`);
    });
    l.sentences.forEach(([en], i) => {
      const o = C.sentEx(l, i, 'order'); check(C.norm(o.tokens.join(' ')) === C.norm(en), `${at} s${i}: orden "${en}"`);
      check(C.checkTyped(C.sentEx(l, i, 'dict'), en.toUpperCase()).ok, `${at} s${i}: dictado`);
      check(C.alignSpeech(en, en).score === 1, `${at} s${i}: voz`);
    });
  }
  const at = u.id;
  const r = C.reviewWriting(u.writing.model, u.writing);
  check(r.ok, `${at}: el modelo de escritura no cumple ${JSON.stringify(r.checks.filter((c) => !c[1]))}`);
  check(!r.tips.length, `${at}: falso error en el modelo: ${r.tips}`);
  check(PRON[u.pron], `${at}: laboratorio ${u.pron}`);
  for (const q of [...u.dialogue.q, ...u.story.q]) check(new Set(q).size === 4, `${at}: pregunta ${q[0]}`);
  for (const [en] of u.story.text) for (const t of en.split(/\s+/)) if (/[a-z]/i.test(t) && !C.translate(t)) missing.add(`${t} (${u.id})`);
}
for (const s of SCENARIOS) {
  const seen = new Set(), walk = (k) => { if (seen.has(k)) return; seen.add(k); const n = s.nodes[k]; if (!n) return bad.push(`${s.id}: falta nodo ${k}`); n.o?.forEach((o) => { check(o.length === 5, `${s.id}.${k}: opción incompleta`); walk(o[2]); }); };
  walk('start'); check(seen.has('end'), `${s.id}: sin final`);
  for (const k of Object.keys(s.nodes)) { check(seen.has(k), `${s.id}: nodo huérfano ${k}`); check(!s.nodes[k].o || s.nodes[k].o.some((o) => o[3] === 2), `${s.id}.${k}: sin respuesta buena`); }
}
PLACEMENT.forEach(([u], i) => { check(C.unit(u), `examen: unidad ${u}`); if (i) check(C.unit(u).n >= C.unit(PLACEMENT[i - 1][0]).n, `examen: orden en ${i}`); });
for (const u of C.UNITS) check(PLACEMENT.some((p) => p[0] === u.id), `examen: falta ${u.id}`);

// lógica
assert.equal(C.norm("I can't. It’s 6:00!"), 'i can not it is six');
assert.equal(C.norm('25'), 'twenty five');
assert.ok(C.alignSpeech('I have two brothers.', 'I have brothers').score === 0.75);
const hasTip = (t, w) => C.reviewWriting(t, C.unit('u2').writing).tips.some((x) => x.includes(w));
assert.ok(hasTip('I have 30 years.', 'edad')); assert.ok(hasTip('She have a dog.', 'lleva -s')); assert.ok(!hasTip('Does she have a dog?', 'lleva -s')); assert.ok(hasTip('i am Ana.', 'mayúscula'));
C.grade('p1a-0', 2, 0); assert.equal(C.S.srs['p1a-0'].i, 2); C.grade('p1a-0', 2, 0); assert.equal(C.S.srs['p1a-0'].i, 5); C.grade('p1a-0', 0, 0); assert.equal(C.S.srs['p1a-0'].i, 0);
C.logError('s:p1a:0'); for (let i = 0; i < 3; i++) C.logFix('s:p1a:0'); assert.ok(!C.S.errors['s:p1a:0']);
// avance en orden: solo se abre lo siguiente
assert.equal(C.nextItem().key, 'p1a'); assert.ok(C.isOpen('p1a')); assert.ok(!C.isOpen('p1b'));
C.markDone('p1a', 90); assert.ok(C.isOpen('p1b')); assert.ok(!C.isOpen('p1c')); assert.ok(C.S.srs['p1a-1']);
assert.deepEqual(C.learned().map((l) => l.id), ['p1a']);
// las opciones falsas solo usan palabras ya enseñadas
for (const w of C.lesson('p1a').words) { const e = C.wordEx(w, 'es'); for (const o of e.options) assert.ok(C.lesson('p1a').words.some((x) => x.en === o), `opción no enseñada: ${o}`); }
// deletreo
assert.ok(C.checkTyped({ accept: ['S-A-M'] }, 'sam').ok); assert.ok(C.checkTyped({ accept: ['S-A-M'] }, 's a m').ok);
C.addXp(10); assert.equal(C.streak(), 1);
const copy = C.exportData(); assert.throws(() => C.importData('{"v":9}')); C.importData(copy); assert.equal(C.S.xp, 10); assert.equal(C.S.done.p1a, 90);
assert.ok(C.mixed(C.unit('u1').lessons, 15).length === 15);
// el avance del curso anterior se conserva: puntos, racha, ajustes; la unidad 1 vieja cuenta como “¡Hola!”
C.importData(JSON.stringify({ v: 1, xp: 500, days: { '2026-01-01': 40 }, steps: { '1.vocab': 100, '1.grammar': 80 }, srs: { '1-0': { i: 3 } }, settings: { name: 'Ana', goal: 250 } }));
assert.equal(C.S.xp, 500); assert.equal(C.S.settings.name, 'Ana'); assert.ok(C.isDone('p1c')); assert.equal(C.nextItem().key, 'p1.listen'); assert.ok(!C.S.srs['1-0']);
// examen de ubicación: empezar en una unidad deja lo anterior como hecho
C.reset(); C.S.start = C.unitItems(C.unit('u3'))[0].i; assert.ok(C.isDone('u2c')); assert.equal(C.nextItem().key, 'u3a'); C.reset();

// el service worker debe guardar todos los archivos
if (existsSync(new URL('../app/sw.js', import.meta.url))) {
  const sw = readFileSync(new URL('../app/sw.js', import.meta.url), 'utf8');
  check(sw.includes(`'wachanwer-${C.APP_VERSION}'`), `sw.js debe usar la versión ${C.APP_VERSION} de core.js`);
  for (const d of ['js', 'css', 'data', 'icons', 'fonts']) for (const f of readdirSync(new URL(`../app/${d}`, import.meta.url))) check(f.endsWith('.txt') || sw.includes(`${d}/${f}`), `sw.js no incluye ${d}/${f}`);
}
// cada palabra, ejemplo y frase del curso debe tener su grabación
{
  const { audioHash } = await import('../app/js/audiokey.js');
  const LISTA = (await import('../app/audio/lista.js')).default;
  const has = (t, v = 'a') => LISTA.has(`${v}-${audioHash(t)}`);
  for (const w of Object.values(C.WORDS)) { check(has(w.en), `sin audio: ${w.en}`); check(has(w.exEn), `sin audio: ${w.exEn}`); }
  for (const u of C.UNITS) if (u.writing?.model) check(has(u.writing.model), `sin audio: ${u.writing.model}`);
  for (const l of C.LESSONS) for (const p of l.grammar.points) for (const [en] of p[2]) check(has(en), `sin audio: ${en}`);
  for (const l of C.LESSONS) for (const [en] of l.sentences) { check(has(en), `sin audio: ${en}`); check(LISTA.has(`as-${audioHash(en)}`), `sin audio lento: ${en}`); }
  const { default: BLOCKS, phrase } = await import('../app/data/blocks.js');
  for (const [id, b] of Object.entries(BLOCKS)) {
    check(C.lesson(id), `bloques: la lección ${id} no existe`);
    for (const [n, f] of b.who) for (const k of b.forms) { check(f[k] && b.rules[k], `bloques ${id}/${n}: falta ${k}`); if (f[k]) check(has(phrase(f[k][0])), `sin audio: ${phrase(f[k][0])}`); }
    (b.ask || []).forEach(([en]) => check(has(en), `sin audio: ${en}`));
  }
  for (const n of LISTA) check(existsSync(new URL(`../app/audio/${n}.mp3`, import.meta.url)), `falta el archivo ${n}.mp3`);
}
if (missing.size) console.log('Sin traducción:', [...missing].join(', '));
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('Contenido y lógica: todo bien.');
await import('./curriculo.mjs');
