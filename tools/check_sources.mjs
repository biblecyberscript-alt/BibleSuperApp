#!/usr/bin/env node
// Проверка источников: у каждого факта есть источник, каждая библейская ссылка источника находится в тексте, выдержки в фактах совпадают с текстом.
// Запуск: node tools/check_sources.mjs. Код выхода 1, если есть ошибки.
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const APP = fileURLToPath(new URL('../app/', import.meta.url));
const box = {}; box.window = box; vm.createContext(box);
for (const f of ['data/john-v1.js', 'data/place-facts-v1.js', 'data/desc-sources-v1.js', ...readdirSync(APP + 'data').filter(f => /^scripture-/.test(f)).map(f => 'data/' + f), 'core/sources.js']) vm.runInContext(readFileSync(APP + f, 'utf8'), box, { filename: f });
const { parse, link } = box.BSA_SOURCES;
const john = {}; box.BSA_TEXT.chapters.forEach(c => { john['Ин ' + c.n] = Object.fromEntries(c.verses.map(v => [+v.id.split('.')[2], v.t])); });
const text = k => john[k] || box.BSA_SCR[k];
const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]+/g, ' ').trim();
let bad = 0, bible = 0, ext = 0, open = 0, quotes = 0; const say = s => { bad++; console.log('✗ ' + s); };
function one(where, ref, quote) {
  const p = parse(ref);
  if (!p) { ext++; const l = link(ref); if (!l.length) say(`${where}: нет ссылки у «${ref}»`); if (l.every(x => x.open)) open++; return; }
  bible++;
  if (p.deut) return;
  p.parts.forEach(q => { const c = text(p.book + ' ' + q.c); if (!c) return say(`${where}: нет главы ${p.book} ${q.c} («${ref}»)`); if (q.v && !c[q.v]) say(`${where}: нет стиха ${ref}`); if (q.to && !c[q.to] && !q.c2) say(`${where}: нет стиха ${ref} (конец)`); });
  (quote || []).forEach(([n, t]) => { if (!n) return; const c = text(p.book + ' ' + p.parts[0].c); quotes++; const hay = norm((c && c[n]) || ''); if (!t.split(/…|\.\.\./).map(norm).every(x => hay.includes(x))) say(`${where}: выдержка ${ref} ст. ${n} не совпадает:\n   факт:  ${t}\n   текст: ${c && c[n]}`); });
}
for (const [k, a] of Object.entries(box.BSA_PLACE_FACTS)) a.forEach((x, i) => { const r = x.src === 'history' ? x.source : x.label || x.source; if (!r) say(`место ${k} факт ${i}: нет источника`); else one(`место ${k}`, r); });
for (const [k, d] of Object.entries(box.BSA_DESC_SRC)) [...(d.refs || []), ...(d.hist || [])].forEach(r => one(`описание ${k}`, r));
let facts = 0;
for (const line of readFileSync(APP + 'formats/research/index.js', 'utf8').split('\n')) {
  if (!/^\s*\{"factId"/.test(line)) continue; facts++;
  const f = JSON.parse(line.trim().replace(/\/\*.*$/, '').replace(/[,\];]+$/, ''));
  if (!(f.sources || []).length) { const r = f.src === 'history' ? f.source : f.ref || f.source; if (r) one(`факт ${f.factId}`, r); else say(`факт ${f.factId}: нет источников`); }
  (f.sources || []).forEach(s => one(`факт ${f.factId}`, s.ref, s.text));
}
console.log(`Фактов путеводителя: ${facts}. Ссылок на Библию: ${bible}, выдержек сверено: ${quotes}; сторонних источников: ${ext}, из них с прямой ссылкой: ${open}. Ошибок: ${bad}`);
if (bad) process.exitCode = 1;
