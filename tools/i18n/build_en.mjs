#!/usr/bin/env node
// Собирает английскую версию приложения из русской: app/en/*.js, app/map/index.en.html, app/map/data/mapdata-en.js.
// Русские файлы не меняет. Правки — в словарях tools/i18n/en/ и в patches.mjs, собранные файлы руками не править.
// Запуск: node tools/i18n/build_en.mjs            собрать
//         node tools/i18n/build_en.mjs --check    проверить, что собранное совпадает с исходниками
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { APP, HERE, CY, DATA, CODE, MAP, literals, segments, GLSL, translate, refEn, quote, loadDict, htmlParts, setVersify } from './lib.mjs';
import { versify } from './versify.mjs';
import { PATCHES } from './patches.mjs';
import { alignMentions } from './mentions.mjs';
setVersify(versify);
const check = process.argv.includes('--check'), problems = [], say = (...a) => problems.push(a.join(' '));
const d = loadDict();

/* ---------- Текст Библии ---------- */
const FULL = { Genesis: 'Gen', Exodus: 'Exod', Leviticus: 'Lev', Numbers: 'Num', Deuteronomy: 'Deut', Joshua: 'Josh', Judges: 'Judg', Ruth: 'Ruth', '1 Samuel': '1Sam', '2 Samuel': '2Sam', '1 Kings': '1Kgs', '2 Kings': '2Kgs', '1 Chronicles': '1Chr', '2 Chronicles': '2Chr', Ezra: 'Ezra', Nehemiah: 'Neh', Esther: 'Esth', Job: 'Job', Psalm: 'Ps', Psalms: 'Ps', Proverbs: 'Prov', Ecclesiastes: 'Eccl', 'Song of Solomon': 'Song', 'Song of Songs': 'Song', Isaiah: 'Isa', Jeremiah: 'Jer', Lamentations: 'Lam', Ezekiel: 'Ezek', Daniel: 'Dan', Hosea: 'Hos', Joel: 'Joel', Amos: 'Amos', Obadiah: 'Obad', Jonah: 'Jonah', Micah: 'Mic', Nahum: 'Nah', Habakkuk: 'Hab', Zephaniah: 'Zeph', Haggai: 'Hag', Zechariah: 'Zech', Malachi: 'Mal', Matthew: 'Matt', Mark: 'Mark', Luke: 'Luke', John: 'John', Acts: 'Acts', Romans: 'Rom', '1 Corinthians': '1Cor', '2 Corinthians': '2Cor', Galatians: 'Gal', Ephesians: 'Eph', Philippians: 'Phil', Colossians: 'Col', '1 Thessalonians': '1Thess', '2 Thessalonians': '2Thess', '1 Timothy': '1Tim', '2 Timothy': '2Tim', Titus: 'Titus', Philemon: 'Phlm', Hebrews: 'Heb', James: 'Jas', '1 Peter': '1Pet', '2 Peter': '2Pet', '1 John': '1John', '2 John': '2John', '3 John': '3John', Jude: 'Jude', Revelation: 'Rev' };
const KEYS = [...new Set(Object.values(FULL))], PART = k => { const i = KEYS.indexOf(k); return i < 5 ? 'law' : i < 17 ? 'history' : i < 39 ? 'prophets' : i < 43 ? 'gospels' : 'letters'; };
const B = {};
for (const l of readFileSync(process.env.BSB || HERE + 'bsb.txt', 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
  const m = /^(.+?) (\d+):(\d+)\t(.*)$/.exec(l); if (!m || !FULL[m[1]]) continue;
  const t = m[4].replace(/\s+/g, ' ').trim(); if (t) ((B[FULL[m[1]]] ??= {})[m[2]] ??= {})[m[3]] = t;
}
const V = {}; for (const c in B.John) for (const v in B.John[c]) V[`JHN.${c}.${v}`] = B.John[c][v];
// «Matt 2:1» или «Matt 2:1–3» → список [номер, текст]
function verses(ref) {
  const m = /^((?:\d )?[A-Za-z]+) (\d+):([\d,–\- ]+)$/.exec(ref); if (!m) return null;
  const ch = B[m[1].replace(' ', '')]?.[m[2]]; if (!ch) return null;
  const out = []; for (const p of m[3].split(',')) { const [a, z = a] = p.trim().split(/[–-]/).map(Number); for (let i = a; i <= z; i++) if (ch[i]) out.push([String(i), ch[i]]); }
  return out.length ? out : null;
}
const tsv = f => readFileSync(HERE + 'en/' + f, 'utf8').split('\n').filter(l => l && !l.startsWith('#')).map(l => l.split('\t'));
const PH = new Map(tsv('phrases.tsv').map(([r, ru, en]) => [r.replace(/^K /, '') + '|' + ru, en])), RT = new Map(tsv('routes.tsv'));
const REMAP = { 'JHN.5.4': 'JHN.5.3' };  // в английском тексте этого стиха нет: он ушёл в примечание

/* ---------- Перевод файла ---------- */
function patch(f, src) {
  for (const [a, b] of PATCHES[f] || []) {
    const hit = typeof a === 'string' ? src.includes(a) : new RegExp(a.source, a.flags.replace('g', '')).test(src);
    if (!hit) say(`${f}: не найдено место правки ${String(a).slice(0, 90)}`);
    src = typeof a === 'string' ? src.split(a).join(b) : src.replace(a, typeof b === 'string' && !/\$\d/.test(b) ? () => b : b);
  }
  return src;
}
const curly = s => s.replace(/«/g, '“').replace(/»/g, '”');
function text(v, f) {
  if (GLSL.test(v)) v = v.replace(/[ \t]*\/\/[^\n]*/g, '');
  let out = v; const seg = segments(v);
  for (const g of seg.reverse()) { const t = translate(g.t, f, d); if (t === null) { say(`${f}: нет перевода «${g.t.slice(0, 80)}»`); continue; } out = out.slice(0, g.s) + (/["]/.test(t) && v[g.s - 1] === '"' && v[g.e] === '"' ? t.replace(/"/g, '&quot;') : t) + out.slice(g.e); }
  return curly(out);
}
function js(src, f) {
  const L = literals(src), ed = [];
  for (const c of L.comments) ed.push({ s: c.s, e: c.e, t: '' });
  for (const l of L.lits) if (l.q !== 'id') ed.push({ s: l.s, e: l.e, t: quote(text(l.v, f), l.q) });
  for (const v of L.verses) { const r = refEn(v.ref.replace(/\.(?=\s)/, '')), t = verses(r); if (!t) { say(`${f}: нет текста ${v.ref} → ${r}`); continue; } ed.push({ s: v.s, e: v.e, t: JSON.stringify(t.map(x => x[1]).join(' ')) }); }
  for (const v of L.chunks) { const r = refEn(v.ref), t = verses(r); if (!t) { say(`${f}: нет текста ${v.ref} → ${r}`); continue; } ed.push({ s: v.s, e: v.e, t: JSON.stringify(t) }); }
  for (const p of L.phrases) { const t = PH.get(p.ref + '|' + p.v), v = REMAP[p.ref] || p.ref; if (!t) say(`${f}: нет отрывка ${p.ref} «${p.v}»`); else if (!V[v]?.includes(t)) say(`${f}: отрывка «${t}» нет в стихе ${v}`); else ed.push({ s: p.s, e: p.e, t: JSON.stringify(t) }); }
  ed.sort((a, b) => b.s - a.s);
  for (const e of ed) src = src.slice(0, e.s) + e.t + src.slice(e.e);
  for (const k in REMAP) src = src.split(`"${k}"`).join(`"${REMAP[k]}"`);
  // «ёлочки», оставшиеся в строках без русских слов
  const rest = []; literals.quotes = 0;
  for (const m of src.matchAll(/[«»]/g)) rest.push(m.index);
  if (rest.length) src = curly(src);
  return src.replace(/[ \t]+\n/g, '\n').replace(/\n{2,}/g, '\n').replace(/^\n/, '');
}
const file = f => { const p = patch(f, readFileSync(APP + f, 'utf8')); return `/* ${f} */\n` + js(p, f).trimEnd() + '\n'; };
const HEAD = '/* Собрано tools/i18n/build_en.mjs из русских файлов — руками не править. */\n';
const out = {};

/* ---------- Данные ---------- */
const win = (() => { const window = {}; for (const f of ['data/john-v1.js', 'data/entities-v3.js']) new Function('window', readFileSync(APP + f, 'utf8'))(window); return window; })();
const john = { ...win.BSA_TEXT, name: 'Gospel of John', short: 'John', translation: 'BSB', chapters: win.BSA_TEXT.chapters.map(c => ({ ...c, verses: c.verses.filter(v => V[v.id]).map(v => ({ ...v, t: V[v.id] })) })) };
const { out: mentions, miss } = alignMentions(win.BSA_ENTITIES.mentions, V);
if (miss.some(m => m[2] === 'FIX')) say('mentions.mjs: ' + miss.filter(m => m[2] === 'FIX').map(m => m.join(' ')).join('; '));
const lost = Object.keys(win.BSA_ENTITIES.entities).filter(e => win.BSA_ENTITIES.mentions.some(m => m.e === e) && !mentions.some(m => m.e === e));
if (lost.length) say('без единого упоминания остались: ' + lost.join(', '));
const routes = {}; for (const r of win.BSA_ENTITIES.routes) { const p = RT.get(r.id), i = V[r.v]?.indexOf(p); if (!(i >= 0)) say(`routes.tsv: «${p}» нет в ${r.v}`); routes[r.id] = [i, p?.length]; }
const fixEnt = `;(function (E) { E.mentions = ${JSON.stringify(mentions)}; var R = ${JSON.stringify(routes)}; E.routes.forEach(function (r) { r.s = R[r.id][0]; r.l = R[r.id][1]; }); })(window.BSA_ENTITIES);\n`;
const ent = file('data/entities-v3.js');
out['en/data.js'] = HEAD + `window.BSA_LANG = 'en';\nwindow.BSA_TEXT=${JSON.stringify(john)};\n` + ent + fixEnt + DATA.slice(1).map(file).join('');
out['en/formats.js'] = HEAD + CODE.slice(0, -1).map(file).join('');
out['en/app.js'] = HEAD + file(CODE.at(-1));

/* ---------- Карта ---------- */
out['map/data/mapdata-en.js'] = HEAD + file(MAP[1]);
{
  const f = MAP[0], src = patch(f, readFileSync(APP + f, 'utf8'));
  out['map/index.en.html'] = htmlParts(src).map(p => { const s = src.slice(p.s, p.e);
    if (p.k === 'js') return js(s, f); if (p.k === 'css') return s.replace(/\/\*[\s\S]*?\*\//g, ''); if (p.k === 'cut') return '';
    return text('<' + s, f).slice(1); }).join('').replace(/<html lang="ru"/, '<html lang="en"');
}

/* ---------- Главы Библии, на которые есть ссылки ---------- */
{
  const names = KEYS.map(k => k.replace(/^(\d)/, '$1 ?')).sort((a, b) => b.length - a.length).join('|'), RE = new RegExp(`(?<![\\w])(${names})\\.?\\s(\\d+)(?![\\d.])`, 'g'), want = {};
  for (const f of ['en/data.js', 'en/formats.js', 'en/app.js']) for (const m of out[f].matchAll(RE)) { const k = m[1].replace(' ', ''); if (k !== 'John' && B[k]?.[m[2]]) (want[k] ??= new Set()).add(+m[2]); }
  const parts = { law: [], history: [], prophets: [], gospels: [], letters: [] };
  for (const k of KEYS) if (want[k]) for (const c of [...want[k]].sort((a, b) => a - b)) parts[PART(k)].push(JSON.stringify(k + ' ' + c) + ':' + JSON.stringify(B[k][c]));
  for (const p in parts) out[`en/scripture-${p}.js`] = '/* Собрано tools/i18n/build_en.mjs. Berean Standard Bible, общественное достояние. */\nObject.assign(window.BSA_SCR = window.BSA_SCR || {}, {\n' + parts[p].join(',\n') + '\n});\n';
}

/* ---------- Проверки и запись ---------- */
for (const f in out) {
  const bad = out[f].replace(/^\/\*.*\*\/$/gm, '').replace("'Русский'", '').split('\n').flatMap(l => [...l.matchAll(/.{0,40}[А-Яа-яЁё]+.{0,40}/g)].map(m => m[0]));
  for (const b of bad.slice(0, 40)) say(`${f}: осталась кириллица: ${b}`);
}
if (problems.length) { console.error(problems.join('\n')); console.error(`Ошибок: ${problems.length}`); if (!process.env.FORCE) process.exit(1); }
if (check) {
  const diff = Object.keys(out).filter(f => !existsSync(APP + f) || readFileSync(APP + f, 'utf8') !== out[f]);
  if (diff.length) { console.error('Английская версия отстала от русской, запустите node tools/i18n/build_en.mjs: ' + diff.join(', ')); process.exit(1); }
  console.log('Английская версия совпадает с исходниками.');
} else {
  mkdirSync(APP + 'en', { recursive: true });
  for (const f in out) writeFileSync(APP + f, out[f]);
  console.log(Object.entries(out).map(([f, t]) => `${f} ${Math.round(Buffer.byteLength(t) / 1024)} КБ`).join('\n'));
  console.log(`упоминаний: ${mentions.length} (в русском ${win.BSA_ENTITIES.mentions.length}); без пары: ${miss.length}`);
}
