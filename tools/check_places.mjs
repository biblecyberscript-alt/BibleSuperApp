#!/usr/bin/env node
// Проверка наполнения мест на карте (мерка: docs/briefs/awwards-2026-12.md, последний раздел).
// Запуск: node tools/check_places.mjs            — таблица и проверка (код выхода 1, если мерка не выполнена)
//         node tools/check_places.mjs --md       — та же таблица в Markdown (для отчёта)
//         node tools/check_places.mjs --quiet    — только нарушения и итог
// Что открывается нажатием: 39 мест Ин (data/entities-v3.js) и объекты живой карты (map/data/mapdata-v25.js):
// единицы, области, природные объекты и города. Объект карты, который есть в Ин, приложение открывает как место Ин
// (app-v3.js.parts/10-place-card.js, mapId) — такой объект считается вместе с местом Ин.
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const APP = fileURLToPath(new URL('../app/', import.meta.url));
const read = p => readFileSync(join(APP, p), 'utf8');
const MD = process.argv.includes('--md'), QUIET = process.argv.includes('--quiet');

const mem = new Map();
const window = { localStorage: { getItem: k => mem.get(k) || null, setItem: (k, v) => mem.set(k, v) }, console: { warn(m, e) { throw e || Error(m); } } };
const ctx = vm.createContext({ window, Date });
const scripts = ['data/john-v1.js', 'data/entities-v3.js', 'core/sdk.js', ...readdirSync(join(APP, 'formats'), { withFileTypes: true })
  .filter(e => e.isDirectory()).map(e => 'formats/' + e.name + '/index.js').sort(),
  'data/place-facts-v1.js', 'data/places-inner-v1.js', 'data/desc-sources-v1.js', 'map/data/mapdata-v25.js'];
for (const f of scripts) vm.runInContext(read(f), ctx, { filename: f });

const json = x => JSON.parse(JSON.stringify(x));
const B = window.BSA, ENT = window.BSA_ENTITIES, MAP = window.BSA_MAP, FACTS = window.BSA_PLACE_FACTS;
const SRC = window.BSA_DESC_SRC, INNER = window.BSA_INNER;
const DIRS = ['power', 'life', 'faith', 'nature', 'word', 'people'];
const CATS = ['power', 'faith', 'life', 'nature'];

// Известные объекты карты: не меньше 3 фактов
const KNOWN = ['place:caesarea-maritima', 'place:sepphoris', 'place:scythopolis', 'place:samaria', 'place:jericho', 'place:hebron',
  'place:emmaus', 'place:damascus', 'place:tyre', 'place:sidon', 'place:gerasa', 'place:gadara', 'place:hippos', 'place:masada'];

// Исключения: объект карты -> чего не хватает и почему. Каждая причина должна быть настоящей.
const EXCEPTIONS = {
  'place:nelkomia': {
    src: 'источник прежнего описания (греческая надпись) при проверке не найден, описание сказано осторожно: «письменных сведений мало»',
    facts: 'письменных сведений мало: ничего, кроме имени на карте, проверить не удалось, факты не выдумываем',
    dirs: 'фактов нет'
  }
};

const mapObjects = [];
for (const [type, list] of [['unit', 'units'], ['region', 'regions'], ['area', 'areas'], ['place', 'places']])
  for (const o of MAP[list]) mapObjects.push({ key: type + ':' + o.key, o });
const mapBy = Object.fromEntries(mapObjects.map(x => [x.key, x.o]));

const johnIds = Object.keys(ENT.entities).filter(k => k.startsWith('place:'));
const block = id => { const r = json(B.zone('reader.entity', { entityId: id })).filter(f => (f.types || []).includes('place'))[0]; return r ? r.block : {}; };
const atOf = id => { const m = /[?&]place=([^&]*)/.exec(block(id).embed || ''); return m ? decodeURIComponent(m[1]) : ''; };
const innerBy = Object.fromEntries(INNER.inner.map(x => [x.id, x]));
// то же правило, что mapEnt в 10-place-card.js
const MAT = {};
for (const k of johnIds) { const at = atOf(k); if (at && (!MAT[at] || k === at || (MAT[at] !== at && innerBy[MAT[at]] && !innerBy[k]))) MAT[at] = k; }

// то же, что plInside / plEvents в 10-place-card.js
function inside(id) {
  const kids = INNER.inner.filter(x => x.parent === id).map(x => x.id);
  if (kids.length) { const all = []; (function add(l) { l.forEach(k => { all.push(k); add(INNER.inner.filter(x => x.parent === k).map(x => x.id)); }); })(kids); return all; }
  const name = ENT.entities[id].name;
  return johnIds.filter(k => { if (k === id) return false; const b = block(k); return b.region === name && b.sub !== name; });
}
function chronicle(id, list) {
  const set = new Set(inside(id));
  return list.filter(ev => ev.place === id || set.has(ev.place) || set.has(INNER.ev[ev.id]) || INNER.ev[ev.id] === id);
}

const defn = t => { const m = /^[^.—]{1,60}? — ([\s\S]+)$/.exec(t || ''); return m ? m[1][0].toUpperCase() + m[1].slice(1) : t || ''; };
const sentences = t => String(t).replace(/(^|[\s(])(н|э|г|гг|в|вв|ок|до|см|др|т|е|м|км)\.(?=\s)/g, '$1$2·').split(/(?<=[.!?…»)])(?<![а-яё]»)(?<![а-яё]\))\s+(?=[А-ЯЁ«])/).length;

const problems = [], rows = [];
const fail = (key, what) => { if (!(EXCEPTIONS[key] && EXCEPTIONS[key][what.kind])) problems.push(key + ' — ' + what.text); };

function checkDesc(key, desc, src) {
  const n = desc.length, s = sentences(desc);
  if (!n) fail(key, { kind: 'desc', text: 'нет описания' });
  else if (n < 90 || n > 260) fail(key, { kind: 'desc', text: 'описание ' + n + ' знаков (нужно 90–260)' });
  else if (s > 3) fail(key, { kind: 'desc', text: 'описание из ' + s + ' предложений' });
  if (!src || !((src.refs || []).length + (src.hist || []).length)) fail(key, { kind: 'src', text: 'у описания нет источника' });
}
function checkFacts(key, facts, min, minDirs) {
  const dirs = new Set();
  facts.forEach((f, i) => {
    const tag = 'факт ' + (i + 1) + ' «' + f.title.slice(0, 50) + '»';
    if (!DIRS.includes(f.dir)) fail(key, { kind: 'shape', text: tag + ': нет dir' });
    else dirs.add(f.dir);
    if (!CATS.includes(f.cat)) fail(key, { kind: 'shape', text: tag + ': cat не из четырёх' });
    if (!f.ref && !f.source && !f.verseId) fail(key, { kind: 'shape', text: tag + ': нет ссылки' });
  });
  if (facts.length < min) fail(key, { kind: 'facts', text: 'фактов ' + facts.length + ' (нужно ' + min + ')' });
  if (dirs.size < minDirs) fail(key, { kind: 'dirs', text: 'направлений ' + dirs.size + ' (нужно ' + minDirs + ')' });
  return dirs;
}
const srcLabel = src => src ? [(src.refs || []).length ? 'Писание ' + src.refs.length : '', (src.hist || []).length ? 'история ' + src.hist.length : ''].filter(Boolean).join(' + ') : '—';

const ids = new Set();
for (const sc of ENT.scenes || []) {
  if (ids.has(sc.id)) problems.push(sc.id + ' — повтор id сцены'); ids.add(sc.id);
  if (!ENT.entities[sc.place]) problems.push(sc.id + ' — нет места ' + sc.place);
  const m = /^JHN\.(\d+)\.(\d+)(?:-(\d+))?$/.exec(sc.ref || '');
  const ch = m && window.BSA_TEXT.chapters.find(c => c.n === +m[1]);
  if (!ch || !ch.verses.some(v => v.n === +m[2]) || (m[3] && !ch.verses.some(v => v.n === +m[3]))) problems.push(sc.id + ' — неверная ссылка ' + sc.ref);
  for (const p of sc.participants || []) if (!ENT.entities[p]) problems.push(sc.id + ' — нет участника ' + p);
}

for (const id of johnIds) {
  const b = block(id), desc = b.desc || '', src = SRC[id];
  const fb = json(B.zone('entity.facts', { entityId: id }))[0];
  const facts = fb ? fb.block.items : [];
  const ev = chronicle(id, ENT.events || []).length, sc = chronicle(id, ENT.scenes || []).length;
  const aliases = Object.entries(MAT).filter(([, v]) => v === id).map(([k]) => k).filter(k => mapBy[k]);
  checkDesc(id, desc, src);
  const dirs = checkFacts(id, facts, 4, 3);
  if (!ev && !sc) fail(id, { kind: 'chron', text: 'нет хроники' });
  rows.push({ group: 'Ин', key: id, name: ENT.entities[id].name + (aliases.length ? ' (' + aliases.join(', ') + ')' : ''), len: desc.length, src: srcLabel(src), chron: ev + ' соб. + ' + sc + ' сц.', facts: facts.length, dirs: dirs.size });
}
for (const { key, o } of mapObjects) {
  if (MAT[key]) continue;
  const desc = defn(o.desc), src = SRC['map:' + key];
  const facts = (FACTS[key] || []).map(x => ({ title: x.text, cat: x.cat, dir: x.dir, ref: x.label, source: x.source, verseId: x.ref }));
  const refs = (o.refs || []).length;
  checkDesc(key, desc, src);
  const dirs = checkFacts(key, facts, KNOWN.includes(key) ? 3 : 2, 1);
  const gosp = (o.refs || []).some(r => /^(Мф|Мк|Лк)/.test(r.r));
  if (gosp && !o.gospel) fail(key, { kind: 'gospel', text: 'есть ссылка на другие Евангелия, а строки о них нет' });
  rows.push({ group: 'карта', key, name: o.name, len: desc.length, src: srcLabel(src), chron: refs ? refs + ' упом.' + (gosp ? ' (есть Мф/Мк/Лк)' : '') : '—', facts: facts.length, dirs: dirs.size });
}
for (const key of Object.keys(FACTS)) if (!mapBy[key]) problems.push(key + ' — факты есть, а объекта на карте нет');

if (!QUIET) {
  const head = ['Группа', 'Ключ', 'Название', 'Описание, зн.', 'Источник описания', 'Хроника', 'Фактов', 'Направл.'];
  const line = r => [r.group, r.key, r.name, r.len, r.src, r.chron, r.facts, r.dirs];
  if (MD) console.log('| ' + head.join(' | ') + ' |\n|' + head.map(() => '---').join('|') + '|\n' + rows.map(r => '| ' + line(r).join(' | ') + ' |').join('\n'));
  else { console.log(head.join('\t')); for (const r of rows) console.log(line(r).join('\t')); }
  console.log();
}
const john = rows.filter(r => r.group === 'Ин'), map = rows.filter(r => r.group === 'карта');
const sum = a => a.reduce((s, r) => s + r.facts, 0);
console.log('Мест Ин: ' + john.length + ' (фактов ' + sum(john) + '), объектов карты вне Ин: ' + map.length + ' (фактов ' + sum(map) + '), объектов карты всего: ' + mapObjects.length);
console.log('Мест Ин без своей хроники: ' + john.filter(r => r.chron === '0 соб. + 0 сц.').length + '; мест Ин с <4 фактами: ' + john.filter(r => r.facts < 4).length + '; объектов карты с <2 фактами: ' + map.filter(r => r.facts < 2).length);
const exc = Object.entries(EXCEPTIONS);
if (exc.length) console.log('Исключения (' + exc.length + '):\n' + exc.map(([k, v]) => '  ' + k + ' — ' + Object.values(v).join('; ')).join('\n'));
if (problems.length) { console.log('\nНарушения (' + problems.length + '):\n' + problems.map(p => '  ✗ ' + p).join('\n')); process.exitCode = 1; }
else console.log('✓ Мерка наполнения мест выполнена');
