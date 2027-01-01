#!/usr/bin/env node
// Проверка английских цитат: фраза в “кавычках”, за которой в скобках стоит ссылка («(3:16)», «(Gen 24:11)»), должна дословно быть
// в этой главе Berean Standard Bible; каждая ссылка на Писание должна указывать на существующий стих.
// Запуск: node tools/i18n/check_quotes_en.mjs          код выхода 1, если есть расхождения
//         node tools/i18n/check_quotes_en.mjs --loose  ещё и список фраз в кавычках без ссылки, которых нет в Библии (для просмотра глазами)
import { readFileSync } from 'node:fs';
import { APP, HERE } from './lib.mjs';
import { parse } from './vendor/acorn.mjs';
import { FULL } from './books.mjs';
const loose = process.argv.includes('--loose');
const norm = s => s.toLowerCase().replace(/[’‘']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const B = {}, raw = {};
for (const l of readFileSync(HERE + 'bsb.txt', 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) { const m = /^(.+?) (\d+):(\d+)\t(.*)$/.exec(l); if (m && FULL[m[1]]) { const k = FULL[m[1]] + ' ' + m[2]; (B[k] ??= []).push(norm(m[4])); raw[k + ':' + m[3]] = 1; } }
const CH = {}; for (const k in B) CH[k] = ' ' + B[k].join(' ') + ' ';
const all = Object.values(CH).join(' ');
const BOOK = [...new Set(Object.values(FULL))].map(k => k.replace(/^(\d)/, '$1 ?')).sort((a, b) => b.length - a.length).join('|');
const REF = new RegExp(`(?:(${BOOK})\\s)?(\\d{1,3}):(\\d{1,3})(?:[–-](\\d{1,3}))?`);
const has = (q, hay) => q.split(/…|\.\.\./).map(norm).filter(Boolean).every(p => hay.includes(' ' + p + ' '));
// слова самого Иоанна, рядом с которыми стоит ссылка на место Ветхого Завета
const JOHN = ['He gave them bread from heaven to eat', 'he saw Jesus’ glory'], whole = Object.keys(CH).filter(k => /^John /.test(k)).map(k => CH[k]).join(' ');
let ok = 0; const bad = new Set(), free = new Set();
function check(t, f) {
  for (const m of t.matchAll(/“([^“”]{6,}?)”([^“”]{0,40}?)\(([^()]*?\d:\d[^()]*)\)/g)) {
    const r = REF.exec(m[3]), refs = [...m[3].matchAll(new RegExp(REF.source, 'g'))]; if (!r) continue;
    let bk = 'John'; const chs = refs.map(x => (bk = (x[1] || bk).replace(' ', '')) + ' ' + x[2]);
    if (/[a-z] \d+\.\d|Mishnah|Josephus|Macc|Tob|Sir\b/.test(m[3]) && !r[1]) continue;
    if (chs.some(c => CH[c] && has(m[1], CH[c])) || JOHN.includes(m[1]) && has(m[1], whole)) { ok++; continue; }
    bad.add(`${f}: “${m[1]}” (${m[3]})${has(m[1], all) ? ' — есть, но в другой главе' : ''}`);
  }
  for (const m of t.matchAll(new RegExp(`(?<![\\w.])(${BOOK})\\.?\\s(\\d{1,3}):(\\d{1,3})(?:[–-](\\d{1,3})(?!\\d*:))?`, 'g'))) {
    const k = m[1].replace(' ', '') + ' ' + m[2]; for (const v of [m[3], m[4]]) if (v && !raw[k + ':' + v]) bad.add(`${f}: нет такого стиха: ${m[0]}`);
  }
  if (loose) for (const m of t.matchAll(/“([^“”]{12,}?)”/g)) if (norm(m[1]).split(' ').length > 3 && !has(m[1], all)) free.add(`${f}: “${m[1]}”`);
}
const walk = (n, f) => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(x => walk(x, f)); if (n.type === 'Literal' && typeof n.value === 'string') check(n.value, f); if (n.type === 'TemplateElement') check(n.value.cooked, f); for (const k in n) if (k !== 'type') walk(n[k], f); };
for (const f of ['en/data.js', 'en/formats.js', 'en/app.js', 'map/data/mapdata-en.js']) walk(parse(readFileSync(APP + f, 'utf8'), { ecmaVersion: 2022 }), f);
for (const b of bad) console.log('✗ ' + b);
for (const b of free) console.log('? ' + b);
console.log(`Английских цитат проверено: ${ok + [...bad].length}, расхождений: ${bad.size}`);
if (bad.size) process.exitCode = 1;
