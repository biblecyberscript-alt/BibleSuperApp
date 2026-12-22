#!/usr/bin/env node
// Проверка цитат: каждая фраза в «ёлочках», рядом с которой стоит ссылка на Иоанна, должна дословно быть в тексте Ин (data/john-v1.js).
// Запуск: node tools/check_quotes.mjs [файл ...]  (без файлов — все тексты форматов). Код выхода 1, если есть расхождения.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const FILES = ['app/formats/research/index.js', 'app/formats/keyverses/index.js', 'app/formats/dossier/index.js', 'app/data/meeting-v1.js',
  'app/data/characters-v2.js', 'app/data/place-facts-v1.js', 'app/data/desc-sources-v1.js'];
const box = { window: {} };
vm.runInNewContext(readFileSync(join(ROOT, 'app/data/john-v1.js'), 'utf8'), box);
const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[\[\]]/g, '').replace(/[^а-яa-z0-9]+/g, ' ').trim();
const chapters = box.window.BSA_TEXT.chapters;
const whole = ' ' + chapters.map(c => c.verses.map(v => norm(v.t)).join(' ')).join(' ') + ' ';
const chap = n => ' ' + (chapters.find(c => c.n === n)?.verses || []).map(v => norm(v.t)).join(' ') + ' ';

const files = process.argv.slice(2).length ? process.argv.slice(2) : FILES;
let bad = 0, ok = 0;
for (const f of files) {
  const src = readFileSync(f.startsWith('/') ? f : join(ROOT, f), 'utf8');
  src.split('\n').forEach((line, i) => {
    // «цитата» … (3:16) или (Ин 3:16): ссылка не дальше 40 знаков после кавычки
    for (const m of line.matchAll(/«([^«»]{6,}?)»(?=[^«»]{0,40}?\((?:Ин\s*)?(\d{1,2}):(\d{1,2}))/g)) {
      const parts = norm(m[1].replace(/…|\.\.\./g, '|').split('|').join(' | ')).length ? m[1].split(/…|\.\.\./).map(norm).filter(Boolean) : [];
      const n = +m[2], hay = n >= 1 && n <= 21 ? chap(n) : whole;
      if (parts.every(p => hay.includes(' ' + p + ' '))) { ok++; continue; }
      bad++; console.log(`✗ ${f}:${i + 1} «${m[1]}» (${m[2]}:${m[3]})${parts.every(p => whole.includes(' ' + p + ' ')) ? ' — есть, но в другой главе' : ''}`);
    }
    // точные цитаты полей lines/phrase/key вместе с verseId в той же строке
    const v = line.match(/["']?verseId["']?:\s*["']JHN\.(\d+)\.(\d+)/);
    if (v) for (const m of line.matchAll(/["']?(?:lines|phrase|key)["']?:\s*(?:"([^"]+)"|'([^']+)')/g)) {
      const q = norm(m[1] || m[2]); if (!q) continue;
      if (chap(+v[1]).includes(' ' + q + ' ')) { ok++; continue; }
      bad++; console.log(`✗ ${f}:${i + 1} поле «${m[1] || m[2]}» (Ин ${v[1]}:${v[2]})`);
    }
  });
}
console.log(`Цитат проверено: ${ok + bad}, расхождений: ${bad}`);
if (bad) process.exitCode = 1;
