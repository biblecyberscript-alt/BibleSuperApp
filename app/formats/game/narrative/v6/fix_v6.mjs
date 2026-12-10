// Правки Claude после сквозного чтения пяти прохождений (2026-11-27). Запуск один раз: node fix_v6.mjs
import fs from 'node:fs';

const dir = new URL('.', import.meta.url);
const files = ['A_deputy.json', 'B_posts.json', 'C_falls.json'];
const data = Object.fromEntries(files.map(f => [f, JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'))]));
const card = id => files.map(f => data[f].cards.find(c => c.id === id)).find(Boolean);

// 1. Вступление: смысл напутствия Пилата («махинации с казной») потерялся при сокращении.
card('cutscene_intro').panels[3].caption =
  'И ещё: «Махинации с казной или, упаси Юпитер, чудеса — и следующим чудом станет твой полёт со стены претория».';

// 2. Водонос не может знать имя отца — он только узнаёт земляка.
card('dep1_water_carts_b').left.outcome = 'Так и думал. Мир тебе, земляк. Отцу при случае кланяйся.';

// 3. «Где Он»: первый ответ не должен спорить с продолжением («ушёл в Иерусалим на праздник»).
card('toll3_cana').left.outcome = 'Где Он? Погодите, господин, слуги ещё кое-что говорили.';
card('gate3_capernaum').left.outcome = 'Где Он? Дайте вспомнить, господин. Слуги говорили и про час.';

// 4. Письмо отца в доме 2: рассказ → выписка → закрытие.
const letter = card('home_2').fatherLetter;
if (letter.lines.length === 2) letter.close = letter.lines.pop();

// 5. Концовки: письмо отца не повторяет «где Он» дважды; статусы дочери не дублируют дом 3.
for (const ending of data['C_falls.json'].cards.filter(c => c.kind === 'ending')) {
  for (const insert of ending.fatherLetter.inserts) {
    if (/^flag:search_(toll|gate|temple|market|held)$/.test(insert.when)) insert.when += ' && !flag:search_sent';
  }
  ending.lineEvents = (ending.lineEvents ?? []).filter(entry => !entry.when.startsWith('family:'));
}

for (const f of files) fs.writeFileSync(new URL(f, dir), JSON.stringify(data[f], null, 2) + '\n');
console.log('ok');
