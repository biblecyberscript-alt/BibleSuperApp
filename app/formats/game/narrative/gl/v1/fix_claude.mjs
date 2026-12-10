// Правки Claude после проверки (2026-12-01): ясные пересечения двух историй.
import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('cards.json', 'utf8'));
const salt = { 1: 'Сухую соль вы отложили солильщикам', 0: 'Сухую соль вы оставили в общей продаже' };
const gire = { 1: 'лёгкую гирю с насечкой вы велели изъять, но у соляного склада нашли такую же', 0: 'лёгкую гирю с насечкой изымать не стали, и теперь ею взвешивают мешки соли' };
const yard = { 1: 'Вы велели ставить мокрую соль во дворе стражи', 0: 'Вы не пустили мокрую соль во двор стражи, мешки лежат за воротами' };
const pass = { 1: 'Я варю для ночлежки Ноэмы, у меня ваш пропуск на припасы', 0: 'Пропуска на припасы для ночлежки Ноэмы вы не дали, а котёл уже на огне' };
const set = (id, text) => { const c = d.cards.find(x => x.id === id); c.text = text; };
for (const a of [0, 1]) for (const b of [0, 1]) {
  set(`salt_4_${a}${b}`, `${salt[a]}, а ${gire[b]}. Велите сверять мешки со складской мерой при выдаче?`);
  set(`salt_7_${a}${b}`, `${yard[a]}. ${pass[b]}. Позволите донести один мешок до кухни на руках?`);
}
fs.writeFileSync('cards.json', JSON.stringify(d, null, 2) + '\n');
console.log('ok');

// Те же тексты в SCENARIO.md (третья колонка строки карточки).
let md = fs.readFileSync('SCENARIO.md', 'utf8');
for (const c of d.cards.filter(c => /^salt_[47]_\d\d$/.test(c.id))) {
  md = md.split('\n').map(line => {
    if (!line.includes('`' + c.id + '`')) return line;
    const cells = line.split(' | ');
    if (cells.length > 3) cells[2] = c.text;
    return cells.join(' | ');
  }).join('\n');
}
fs.writeFileSync('SCENARIO.md', md);
console.log('md ok');
