// Слова до ведомости (`preLines`): диагноз и предложение лекаря звучат раньше, чем игрок видит цену в ведомости.
// Запрос сессии формата игры, 2026-11-28. Запуск один раз после fix_v6c.mjs.
import fs from 'node:fs';

const file = new URL('C_falls.json', import.meta.url);
let raw = fs.readFileSync(file, 'utf8');
raw = raw.replaceAll('ден..', 'ден.'); // двойная точка после замены «денариев» → «ден.»
const data = JSON.parse(raw);
const home = id => data.cards.find(c => c.id === id);

// Дом 1: диагноз, слова жены и Ноа — до ведомости; после неё — только строка копилки и реакции на выбор.
const h1 = home('home_1');
h1.preLines = h1.lines.filter(line => typeof line !== 'string');
h1.lines = h1.lines.filter(line => typeof line === 'string');

// Дом 2: лекарь говорит о долгом лечении до ведомости, цену называет ведомость.
const h2 = home('home_2');
h2.preLines = [{ by: 'Лекарь', text: 'Лечить буду здесь, долго. Кашель не дело одного дня. Платить — каждый месяц, вперёд.' }];
h2.lines = h2.lines.filter(line => !(typeof line !== 'string' && line.by === 'Лекарь' && /записка и счёт/.test(line.text)));

fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('home_1 preLines', h1.preLines.length, '· lines', h1.lines.length, '· home_2 lines', h2.lines.length);
