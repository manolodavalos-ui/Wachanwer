// Agrega el nombre de archivo (h) a cada texto: node con-hash.mjs entrada.json > salida.json
import fs from 'fs';
import { pathToFileURL } from 'url';
const { audioHash } = await import(pathToFileURL(process.argv[3]));
const a = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const seen = new Map();
for (const x of a) { x.h = `${x.v}-${audioHash(x.t)}`; const p = seen.get(x.h); if (p && p.toLowerCase() !== x.t.toLowerCase()) console.error('mismo audio:', p, '|', x.t); seen.set(x.h, x.t); }
const uniq = new Map();
for (const x of a) { const o = uniq.get(x.h); if (o) o.slow ||= x.slow; else uniq.set(x.h, x); }
process.stdout.write(JSON.stringify([...uniq.values()]));
