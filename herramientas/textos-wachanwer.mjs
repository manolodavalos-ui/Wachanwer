// Junta todo lo que Wachanwer dice en voz alta. Salida: JSON [{t, v, slow}] (v: 'a' voz principal, 'b' segunda voz).
import { pathToFileURL } from 'url';
globalThis.localStorage = { getItem: () => null, setItem() {} };
const C = await import(pathToFileURL('app/js/core.js'));
const { SCENARIOS, PRON } = await import(pathToFileURL('app/data/extra.js'));
const { default: BLOCKS, phrase } = await import(pathToFileURL('app/data/blocks.js'));
const out = new Map();
const add = (t, v = 'a', slow = false) => { if (!t || !/[a-z]/i.test(t)) return; t = t.replace(/’/g, "'").trim(); const k = v + '|' + t.toLowerCase(); const o = out.get(k); if (o) o.slow ||= slow; else out.set(k, { t, v, slow }); };
const words = (s) => s.split(/\s+/).map((w) => w.replace(/^[^\w]+|[^\w]+$/g, '')).filter(Boolean).forEach((w) => add(w));
add('Hello! Nice to meet you. Are you ready to learn?');
for (const w of Object.values(C.WORDS)) { add(w.en); add(w.exEn); }
for (const l of C.LESSONS) {
  l.sentences.forEach(([en]) => add(en, 'a', true));
  l.gex.forEach((_, i) => { const g = C.gramEx(l, i); add(g.after); });
  for (const p of l.grammar.points) for (const [en] of p[2]) add(en);
}
for (const b of Object.values(BLOCKS)) { for (const [, f] of b.who) for (const k of b.forms) add(phrase(f[k][0])); (b.ask || []).forEach(([en]) => add(en)); }
for (const u of C.UNITS) {
  const names = [...new Set(u.dialogue.lines.map((l) => l[0]))];
  u.dialogue.lines.forEach(([who, en]) => add(en, names.indexOf(who) ? 'b' : 'a'));
  u.story.text.forEach(([en]) => { add(en); words(en); });
  if (u.writing?.model) add(u.writing.model);
}
for (const s of SCENARIOS) for (const [en] of s.words || []) add(en);
for (const s of SCENARIOS) for (const n of Object.values(s.nodes)) { add(n.en, 'b'); (n.o || []).forEach((o) => add(o[0])); }
for (const p of Object.values(PRON)) { (p.pairs || []).forEach((r) => { add(r[0]); add(r[2]); }); (p.phrases || []).forEach(([en]) => add(en)); }
process.stdout.write(JSON.stringify([...out.values()]));
