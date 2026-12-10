// Правки Claude после проверки охвата условий и атрибуций цитат (2026-11-27). Запуск один раз после fix_v6.mjs.
// Источник истины v6 — JSON в этой папке. Части parts/*.json — история: повторный merge_parts.mjs откатит правки.
import fs from 'node:fs';

const dir = new URL('.', import.meta.url);
const files = ['A_deputy.json', 'B_posts.json', 'C_falls.json'];
const data = Object.fromEntries(files.map(f => [f, JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'))]));
const all = files.flatMap(f => data[f].cards);
const card = id => all.find(c => c.id === id);

// 1. Ин 4:50: «пойди, сын твой здоров» сказал Иисус отцу. Слуги этих слов не слышали.
card('toll3_cana').quote.by = 'Завдей пересказывает, что услышал отец:';
card('gate3_capernaum').quote.by = 'Елиав передаёт, что услышал отец:';
card('temple3_capernaum').quote.by = 'Иоиль передаёт, что услышал отец:';
card('market3_capernaum').quote.by = 'Елеазар со слов купцов передаёт, что услышал отец:';

// 2. Рисунок в середине смены 3: оплачен максимум один месяц лечения, поэтому «легче» и «тяжело» недостижимы.
card('note_drawing_2').drawing = [
  { when: 'family:daughter_worse', shows: 'Постель, рядом большой человечек — папа', caption: 'Папе. Приходи раньше.' },
  { when: 'default', shows: 'Ноа у окна, за окном корабль с красным парусом', caption: 'Папе. Это наш корабль в Рим.' },
];

// 3. Приоритет вариантов: флаг эпизода раньше статуса семьи (NARRATIVE §3.8).
for (const c of all) {
  if (!c.variants?.length) continue;
  const rank = v => /^flag:/.test(v.when) ? 0 : 1;
  c.variants.sort((a, b) => rank(a) - rank(b));
}

// 4. Иона с вестью от отца встречается только на заставе.
for (const ending of data['C_falls.json'].cards.filter(c => c.kind === 'ending' && c.post !== 'toll')) {
  ending.fatherLetter.inserts = ending.fatherLetter.inserts.filter(insert => insert.when !== 'flag:father_greeting');
}

for (const f of files) fs.writeFileSync(new URL(f, dir), JSON.stringify(data[f], null, 2) + '\n');
console.log('ok');
