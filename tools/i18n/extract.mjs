#!/usr/bin/env node
// Печатает русские строки, у которых ещё нет английского перевода.
// Запуск: node tools/i18n/extract.mjs [--count] [файл ...]
import { APP, DATA, CODE, MAP, CY, literals, segments, translate, refEn, numKey, loadDict, htmlParts } from './lib.mjs';
import { readFileSync } from 'node:fs';
const args = process.argv.slice(2), count = args.includes('--count'), files = args.filter(a => !a.startsWith('--'));
const root = process.env.SRC || APP, d = loadDict(), seen = new Set(); let total = 0;
for (const f of files.length ? files : [...DATA, ...CODE, ...MAP]) {
  const src = readFileSync(root + f, 'utf8'), keys = [];
  const add = t => { if (translate(t, f, d) !== null) return;
    for (let x of /; /.test(t) && t.split('; ').some(p => refEn(p) || numKey(p)) ? t.split('; ') : [t]) {
      if (!CY.test(x) || translate(x, f, d) !== null) continue;
      const k = numKey(x); if (k) x = k[0]; if (!seen.has(x)) { seen.add(x); keys.push(x); } } };
  const js = s => literals(s).lits.forEach(l => segments(l.v).forEach(g => add(g.t)));
  if (f.endsWith('.html')) htmlParts(src).forEach(p => { const s = src.slice(p.s, p.e); if (p.k === 'js') js(s); else if (p.k === 'html') segments('<' + s).forEach(g => add(g.t)); });
  else js(src);
  const n = keys.reduce((a, k) => a + k.length, 0); total += n;
  if (count) console.log(`${f}: ${keys.length} строк, ${n} знаков`);
  else { console.log('@@ ' + f); keys.forEach(k => console.log(k.replace(/\n/g, '\\n'))); }
}
if (count) console.log('всего', seen.size, total);
