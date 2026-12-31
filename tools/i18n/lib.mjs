// Общие части английской версии: поиск русских строк в коде, ссылки на Писание, словарь.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from './vendor/acorn.mjs';  // разбор JavaScript; лицензия MIT, vendor/acorn-LICENSE

export const APP = fileURLToPath(new URL('../../app/', import.meta.url));
export const HERE = fileURLToPath(new URL('./', import.meta.url));
export const CY = /[А-Яа-яЁё]/;
export const read = f => readFileSync(APP + f, 'utf8');

// Файлы, из которых собирается английская версия (порядок — как в index.html).
export const DATA = ['data/entities-v3.js', 'data/characters-v2.js', 'data/places-inner-v1.js', 'data/place-facts-v1.js', 'data/desc-sources-v1.js', 'data/meeting-v1.js'];
export const CODE = ['core/sources.js', 'core/sdk.js', 'formats/illustrations/index.js', 'formats/map/index.js', 'formats/dossier/index.js', 'formats/research/index.js', 'formats/keyverses/index.js', 'formats/game/index.js', 'core/app-v3.js'];
export const MAP = ['map/index.html', 'map/data/mapdata-v25.js'];

/* ---------- Ссылки на Писание ---------- */
export const BOOKS = { 'Быт': 'Gen', 'Исх': 'Exod', 'Лев': 'Lev', 'Чис': 'Num', 'Втор': 'Deut', 'Нав': 'Josh', 'Суд': 'Judg', 'Руф': 'Ruth', '1Цар': '1 Sam', '2Цар': '2 Sam', '3Цар': '1 Kgs', '4Цар': '2 Kgs', '1Пар': '1 Chr', '2Пар': '2 Chr', 'Езд': 'Ezra', 'Неем': 'Neh', 'Есф': 'Esth', 'Иов': 'Job', 'Пс': 'Ps', 'Притч': 'Prov', 'Еккл': 'Eccl', 'Песн': 'Song', 'Ис': 'Isa', 'Иер': 'Jer', 'Плач': 'Lam', 'Иез': 'Ezek', 'Дан': 'Dan', 'Ос': 'Hos', 'Иоил': 'Joel', 'Ам': 'Amos', 'Авд': 'Obad', 'Ион': 'Jonah', 'Мих': 'Mic', 'Наум': 'Nah', 'Авв': 'Hab', 'Соф': 'Zeph', 'Агг': 'Hag', 'Зах': 'Zech', 'Мал': 'Mal', 'Мф': 'Matt', 'Мк': 'Mark', 'Лк': 'Luke', 'Ин': 'John', 'Деян': 'Acts', 'Иак': 'Jas', '1Пет': '1 Pet', '2Пет': '2 Pet', '1Ин': '1 John', '2Ин': '2 John', '3Ин': '3 John', 'Иуд': 'Jude', 'Рим': 'Rom', '1Кор': '1 Cor', '2Кор': '2 Cor', 'Гал': 'Gal', 'Еф': 'Eph', 'Флп': 'Phil', 'Кол': 'Col', '1Фес': '1 Thess', '2Фес': '2 Thess', '1Тим': '1 Tim', '2Тим': '2 Tim', 'Тит': 'Titus', 'Флм': 'Phlm', 'Евр': 'Heb', 'Откр': 'Rev', '1Макк': '1 Macc', '2Макк': '2 Macc', '3Макк': '3 Macc', 'Тов': 'Tob', 'Сир': 'Sir' };
const ALIAS = { 'Числ': 'Чис', 'Ездр': 'Езд', 'Фил': 'Флп', '1Мак': '1Макк', '2Мак': '2Макк', '3Мак': '3Макк' };
export const bookEn = b => { b = b.replace(/\s/g, '').replace(/Царств$/, 'Цар'); b = ALIAS[b] || b; return BOOKS[b] || null; };
const PURE = /^\(?((?:[1-4]\s?)?[А-Я][а-я]+)\.?\s(\d[\d:,;–—\- ]*)\)?$/;
export let versify = (book, c, v) => [c, v];   // Синодальная нумерация → английская; задаёт versify.mjs
export const setVersify = f => { versify = f; };
// «Пс 21:19» → «Ps 22:18»; не ссылка → null
export function refEn(s) {
  const m = PURE.exec(s); if (!m) return null;
  const b = bookEn(m[1]); if (!b) return null;
  let c = 0, last = '';
  const body = m[2].split(/([,;]\s*)/).map((x, i) => {
    if (i % 2) return x;
    const r = /^(?:(\d+):)?(\d+)(?:([–—-])(?:(\d+):)?(\d+))?$/.exec(x.trim()); if (!r) return x;
    if (r[1]) c = +r[1];
    if (!c) return versify(b, +r[2], 0)[0] + (r[5] ? '–' + versify(b, +r[5], 0)[0] : '');
    const a = versify(b, c, +r[2]), z = r[5] ? versify(b, +(r[4] || c), +r[5]) : null;
    if (r[4]) c = +r[4];
    let out = (r[1] || a[0] !== last ? a[0] + ':' : '') + a[1]; last = a[0];
    if (z) { out += '–' + (z[0] !== a[0] ? z[0] + ':' : '') + z[1]; last = z[0]; }
    return out;
  }).join('');
  const p = s.startsWith('('), q = s.endsWith(')');
  return (p ? '(' : '') + b + ' ' + body + (q ? ')' : '');
}

/* ---------- Строки в коде ---------- */
// Русский кусок строки: в HTML-строках берём только текст и подписи между < > " =, в обычных — всю строку без краёв.
export function segments(str) {
  if (GLSL.test(str)) str = str.replace(/\/\/[^\n]*/g, m => ' '.repeat(m.length));  // пояснения внутри шейдеров — не текст
  if (!CY.test(str)) return [];
  const out = [], html = /[<>]|="/.test(str), re = html ? /[^<>"=]+/g : /[\s\S]+/g;
  for (const m of str.matchAll(re)) {
    if (!CY.test(m[0])) continue;
    const t = m[0].trim(), i = m.index + m[0].indexOf(t);
    out.push({ s: i, e: i + t.length, t });
  }
  return out;
}
export const GLSL = /\bvec[234]\b|\buniform\b|\bfloat\b/;
export function literals(src) {
  const comments = [], out = [], rx = [], verses = [], chunks = [], phrases = [];
  const ast = parse(src, { ecmaVersion: 2022, onComment: (b, t, s, e) => comments.push({ s, e }) });
  (function walk(n) {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(walk); return; }
    if (n.type === 'Literal') {
      if (n.regex) { if (CY.test(n.raw)) rx.push({ s: n.start, e: n.end, raw: n.raw }); }
      else if (typeof n.value === 'string' && CY.test(n.value)) out.push({ s: n.start, e: n.end, v: n.value, q: src[n.start] });
      return;
    }
    if (n.type === 'ObjectExpression') {  // { r: 'Мф. 2:1', t: 'текст стиха' } — стих берём из Библии, не переводим
      const p = k => n.properties.find(x => (x.key?.name ?? x.key?.value) === k)?.value, r = p('r'), t = p('t');
      if (r?.type === 'Literal' && t?.type === 'Literal' && refEn(String(r.value))) { verses.push({ s: t.start, e: t.end, ref: r.value, v: t.value }); for (const x of n.properties) if (x.value !== t) walk(x); return; }
      const R = p('ref'), T = p('text'), V = p('verseId'), P = p('phrase') || p('lines');
      if (R?.type === 'Literal' && refEn(String(R.value)) && T?.type === 'ArrayExpression' && T.elements.every(e => e.type === 'ArrayExpression' && e.elements.length === 2)) {  // источник с текстом стихов: [["42", "…"], …]
        chunks.push({ s: T.start, e: T.end, ref: R.value, nums: T.elements.map(e => e.elements[0].value) }); for (const x of n.properties) if (x.value !== T) walk(x); return; }
      if (P?.type === 'Literal' && V?.type === 'Literal' && CY.test(P.value)) { phrases.push({ s: P.start, e: P.end, ref: V.value, v: P.value }); for (const x of n.properties) if (x.value !== P) walk(x); return; }
      const K = p('key'); if (K?.type === 'ObjectExpression') { const g = k => K.properties.find(x => (x.key?.name ?? x.key?.value) === k)?.value, kt = g('text'), kr = g('ref');
        if (kt?.type === 'Literal' && kr?.type === 'Literal' && CY.test(kt.value)) { phrases.push({ s: kt.start, e: kt.end, ref: kr.value, v: kt.value, key: 1 }); for (const x of n.properties) if (x.value !== K) walk(x); return; } }
    }
    if (n.type === 'TemplateElement') { if (CY.test(n.value.cooked)) out.push({ s: n.start, e: n.end, v: n.value.cooked, q: '`' }); return; }
    if (n.type === 'Identifier' && CY.test(n.name)) out.push({ s: n.start, e: n.end, v: n.name, q: 'id' });
    for (const k in n) if (k !== 'type' && k !== 'start' && k !== 'end') walk(n[k]);
  })(ast);
  return { lits: out.sort((a, b) => a.s - b.s), rx, comments, verses, chunks, phrases };
}
export function quote(v, q) {
  if (q === '`') return v.replace(/[\\`]|\$\{/g, m => '\\' + m);
  const j = JSON.stringify(v);
  if (q !== "'") return j;
  return "'" + j.slice(1, -1).replace(/\\"/g, '"').replace(/'/g, "\\'") + "'";
}

/* ---------- Словарь ---------- */
// en/*.txt: «русская строка<TAB>английская», перевод строки внутри — \n. Строка «@@ путь» — дальше только для этого файла («@@ *» — для всех).
export function loadDict() {
  const d = { '*': new Map() }, dir = HERE + 'en/';
  if (existsSync(dir)) for (const f of readdirSync(dir).filter(x => x.endsWith('.txt')).sort()) {
    let cur = '*';
    readFileSync(dir + f, 'utf8').split('\n').forEach((l, i) => {
      if (!l.trim() || l.startsWith('#')) return;
      if (l.startsWith('@@ ')) { cur = l.slice(3).trim(); d[cur] ??= new Map(); return; }
      const t = l.indexOf('\t'); if (t < 0) throw new Error(`${f}:${i + 1}: нет табуляции`);
      d[cur].set(l.slice(0, t).replace(/\\n/g, '\n'), l.slice(t + 1).replace(/\\n/g, '\n'));
    });
  }
  return d;
}
const TAIL = /^(.*?[^\d\s.,:–-])[,]?\s(\d[\d.,:–\- ]*)$/;
// Ключ для словаря: у источников вида «Иосиф Флавий, Иудейские древности 18.1.1» номер в ключ не входит.
export function numKey(t) { const m = TAIL.exec(t); return m && m[1].length < 90 && /,|«/.test(m[1]) && !/[(…]|\.\s/.test(m[1]) ? [m[1] + ' #', m[2]] : null; }
export function translate(t, file, d) {
  const own = d[file];
  if (own?.has(t)) return own.get(t);
  if (d['*'].has(t)) return d['*'].get(t);
  const r = refEn(t); if (r) return r;
  const k = numKey(t);
  if (k && d['*'].has(k[0])) return d['*'].get(k[0]).replace('#', k[1]);
  if (/; /.test(t)) { const p = t.split('; ').map(x => CY.test(x) ? translate(x, file, d) : x); if (p.every(x => x !== null)) return p.join('; '); }
  return null;
}
// Куски HTML-страницы вне <script>/<style>/комментариев и сами скрипты
export function htmlParts(src) {
  const out = []; let pos = 0;
  for (const m of src.matchAll(/<!--[\s\S]*?-->|<style[^>]*>[\s\S]*?<\/style>|(<script[^>]*>)([\s\S]*?)<\/script>/g)) {
    out.push({ k: 'html', s: pos, e: m.index });
    if (m[2]) out.push({ k: 'js', s: m.index + m[1].length, e: m.index + m[1].length + m[2].length });
    else if (m[0].startsWith('<!--')) out.push({ k: 'cut', s: m.index, e: m.index + m[0].length });
    else out.push({ k: 'css', s: m.index, e: m.index + m[0].length });
    pos = m.index + m[0].length;
  }
  out.push({ k: 'html', s: pos, e: src.length });
  return out;
}
