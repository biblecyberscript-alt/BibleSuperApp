#!/usr/bin/env node
// Проверка наполнения глав Путеводителя (мерка из docs/briefs/awwards-2026-12.md).
// Запуск: node tools/check_content.mjs [номера глав ...]. Таблица — по всем 21 главе,
// код выхода 1 — только если есть ошибки или недобор в главах из аргументов.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../app/', import.meta.url));
const window = {localStorage: {getItem: () => null, setItem() {}}, console};
const ctx = vm.createContext({window, Date});
const load = (f, patch) => { const src = readFileSync(root + f, 'utf8'); vm.runInContext(patch ? patch(src) : src, ctx, {filename: f}); };
['data/john-v1.js', 'data/entities-v3.js', 'core/sdk.js', 'data/meeting-v1.js', 'formats/keyverses/index.js'].forEach(f => load(f));
load('formats/research/index.js', src => src.replace(/\}\)\(window\.BSA\);\s*$/,
  'window.__G = {facts, dossierFacts, QUESTIONS, EVENTS, DIRS, MORE: [MORE_A, MORE_B, MORE_C]};\n})(window.BSA);'));

const G = window.__G, db = window.BSA_ENTITIES;
const only = process.argv.slice(2).map(Number).filter(Boolean);
const num = ref => +String(ref).split('.')[1], vn = ref => +String(ref).split('.')[2];
const text = ref => window.BSA_TEXT.chapters[num(ref) - 1].verses[vn(ref) - 1]?.t || '';
const dirs = new Set(G.DIRS.map(d => d.id));
const added = new Set(G.MORE.flatMap(m => m.facts.concat(m.dossierFacts)));
const errors = [];
const err = (chapter, msg) => errors.push({chapter, msg});

const ids = new Set();
for (const f of G.facts.concat(G.dossierFacts)) {
  if (ids.has(f.factId)) err(num(f.verseId), 'повтор id ' + f.factId);
  ids.add(f.factId);
}
for (const f of G.facts.concat(G.dossierFacts)) {
  const n = num(f.verseId), person = G.dossierFacts.includes(f);
  if (!text(f.verseId).includes(f.phrase)) err(n, f.factId + ': фразы нет в стихе ' + f.verseId);
  if (added.has(f) || !person && only.includes(n)) {
    if (!dirs.has(f.dir)) err(n, f.factId + ': нет или неверное направление dir');
  } else if (f.dir && !dirs.has(f.dir)) err(n, f.factId + ': неверное направление ' + f.dir);
  if (f.about && !db.entities[f.about]) err(n, f.factId + ': нет сущности ' + f.about);
  if (person) {
    if (db.entities[f.about]?.type !== 'person') err(n, f.factId + ': about должен быть человеком');
    else if (!db.mentions.some(m => m.e === f.about && num(m.v) === n)) err(n, f.factId + ': ' + f.about + ' не упомянут в главе ' + n);
  } else {
    const ev = G.EVENTS.find(e => e.id === f.event);
    const [a, b] = ev ? ev.ref.split('.')[2].split('-').map(Number) : [0, 0];
    if (!ev || ev.chapter !== n || vn(f.verseId) < a || vn(f.verseId) > b) err(n, f.factId + ': стих вне события ' + f.event);
  }
  if (added.has(f)) {
    if (f.title.length > 40) err(n, f.factId + ': заголовок длиннее 40 знаков (' + f.title.length + ')');
    const len = f.body.join(' ').length;
    if (len > 260 || f.body.length < 1 || f.body.length > 2) err(n, f.factId + ': тело — 1–2 абзаца до 260 знаков (' + len + ')');
    if (!f.sources.length) err(n, f.factId + ': нет источника');
  }
}
for (const [id, q] of Object.entries(G.QUESTIONS)) {
  const n = num(q.verseId);
  if (!text(q.verseId).includes(q.lines)) err(n, id + ': строк нет в стихе ' + q.verseId);
  if (q.options && q.options.length !== 2) err(n, id + ': либо две позиции, либо ни одной');
  if (!q.text.includes('?')) err(n, id + ': это не вопрос');
  if (q.text.length > 170) err(n, id + ': вопрос длиннее 170 знаков (' + q.text.length + ')');
  if (!G.EVENTS.some(e => { const [a, b] = e.ref.split('.')[2].split('-').map(Number); return e.chapter === n && vn(q.verseId) >= a && vn(q.verseId) <= b; })) err(n, id + ': стих вопроса вне событий главы');
}
const marks = {};
G.facts.forEach(f => { marks[f.verseId] = (marks[f.verseId] || 0) + 1; });
Object.values(G.QUESTIONS).forEach(q => { marks[q.verseId] = (marks[q.verseId] || 0) + 1; });
for (const [v, c] of Object.entries(marks)) if (c > 2) err(num(v), v + ': ' + c + ' значка на стихе (не больше 2)');

const table = [];
for (let n = 1; n <= 21; n++) {
  const facts = G.facts.filter(f => num(f.verseId) === n);
  const row = {
    'глава': n,
    'остановки': facts.length,
    'направления': new Set(facts.map(f => f.dir).filter(Boolean)).size,
    'о людях': G.dossierFacts.filter(f => num(f.verseId) === n).length,
    'вопросы': Object.values(G.QUESTIONS).filter(q => num(q.verseId) === n).length,
    'ключевые': (window.BSA_KEYVERSES[n] || []).length,
    'события': G.EVENTS.filter(e => e.chapter === n).length,
    'встреча': (window.BSA_MEETING['JHN.' + n]?.q || []).length
  };
  table.push(row);
  const min = {'остановки': 6, 'направления': 4, 'о людях': 6, 'вопросы': 1, 'ключевые': 3, 'события': 2, 'встреча': 5};
  for (const [k, m] of Object.entries(min)) if (row[k] < m) err(n, 'мало «' + k + '»: ' + row[k] + ' из ' + m);
}
console.table(table);
const bad = errors.filter(e => only.includes(e.chapter));
bad.forEach(e => console.log('✗ Ин ' + e.chapter + ' — ' + e.msg));
console.log(only.length ? 'Главы ' + only.join(', ') + ': ошибок ' + bad.length : 'Главы не заданы: только таблица');
if (bad.length) process.exitCode = 1;
