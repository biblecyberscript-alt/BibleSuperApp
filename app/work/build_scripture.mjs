#!/usr/bin/env node
// Собирает data/scripture-<часть>.js — главы Библии (кроме Ин), на которые ссылаются факты и описания.
// Источник: work/dossier_rel/rus-synodal.zefania.xml (Синодальный перевод, общественное достояние).
// Запуск: node app/work/build_scripture.mjs   (после правки данных с новыми ссылками; проверка — tools/check_sources.mjs)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const APP = fileURLToPath(new URL('..', import.meta.url));
const KEYS = 'Быт Исх Лев Чис Втор Нав Суд Руф 1Цар 2Цар 3Цар 4Цар 1Пар 2Пар Езд Неем Есф Иов Пс Притч Еккл Песн Ис Иер Плач Иез Дан Ос Иоил Ам Авд Ион Мих Наум Авв Соф Агг Зах Мал Мф Мк Лк Ин Деян Рим 1Кор 2Кор Гал Еф Флп Кол 1Фес 2Фес 1Тим 2Тим Тит Флм Евр Иак 1Пет 2Пет 1Ин 2Ин 3Ин Иуд Откр'.split(' ');
const PART = i => i < 5 ? 'law' : i < 17 ? 'history' : i < 39 ? 'prophets' : i < 43 ? 'gospels' : 'letters';
const ALIAS = { Числ: 'Чис', Ездр: 'Езд', Фил: 'Флп' };
const names = [...KEYS, ...Object.keys(ALIAS)].map(k => k.replace(/^(\d)/, '$1 ?')).sort((a, b) => b.length - a.length).join('|');
const RE = new RegExp('(?<![\\wА-Яа-яЁё])(' + names + ')(?:ств)?\\.?\\s(\\d+)(?![\\d.])', 'g');
const dir = d => readdirSync(APP + d).filter(f => f.endsWith('.js')).map(f => d + '/' + f);
const files = [...dir('data').filter(f => !/scripture-/.test(f)), ...dir('core/app-v3.js.parts'), ...['research', 'dossier', 'keyverses'].map(f => `formats/${f}/index.js`)];
const want = {};
for (const f of files) for (const m of readFileSync(APP + f, 'utf8').matchAll(RE)) {
  let k = m[1].replace(' ', ''); k = ALIAS[k] || k;
  if (k !== 'Ин') (want[k] ??= new Set()).add(+m[2]);
}
// В файле перевода псалмы и часть глав пронумерованы по еврейскому тексту, а номер по Синодальному стоит в начале стиха: «(21:2) Боже мой!».
// Поэтому сначала раскладываем стихи по синодальным номерам.
const xml = readFileSync(APP + 'work/dossier_rel/rus-synodal.zefania.xml', 'utf8');
const add = (b, c, v, t) => { const o = b[c] ??= {}; o[v] = o[v] ? o[v] + ' ' + t : t; };
const out = {};
let n = 0;
for (const b of xml.split('<BIBLEBOOK ').slice(1)) {
  const i = +/bnumber="(\d+)"/.exec(b)[1] - 1, k = KEYS[i]; if (!want[k]) continue;
  const book = {};
  for (const c of b.split('<CHAPTER ').slice(1)) {
    const cn = +/cnumber="(\d+)"/.exec(c)[1];
    for (const v of c.matchAll(/<VERS vnumber="(\d+)">([\s\S]*?)<\/VERS>/g)) {
      const t = v[2].replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
      const bits = t.split(/\((\d+):(\d+)\)\s*/);
      if (bits[0].trim()) add(book, cn, +v[1], bits[0].trim());
      for (let j = 1; j < bits.length; j += 3) if (bits[j + 2].trim()) add(book, +bits[j], +bits[j + 1], bits[j + 2].trim());
    }
  }
  for (const cn of [...want[k]]) if (book[cn]) { (out[PART(i)] ??= {})[k + ' ' + cn] = book[cn]; want[k].delete(cn); n++; }
}
for (const p in out) {
  writeFileSync(`${APP}data/scripture-${p}.js`, '/* Собирает work/build_scripture.mjs — руками не править. Синодальный перевод. */\nObject.assign(window.BSA_SCR = window.BSA_SCR || {}, {\n' + Object.entries(out[p]).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n});\n');
}
const miss = Object.entries(want).filter(([, s]) => s.size).map(([k, s]) => k + ' ' + [...s].join(','));
console.log(`глав: ${n}; не нашлось: ${miss.join('; ') || 'нет'}`);
