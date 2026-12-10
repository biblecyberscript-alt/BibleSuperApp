// Финальная карта прототипа Z2 «Следующая колода» и жесты вместо кнопок (решения Самуила 2026-11-28).
// Запуск один раз после fix_v6b.mjs.
import fs from 'node:fs';

const file = new URL('C_falls.json', import.meta.url);
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

// Одна карта для всех пяти концовок: голос интерфейса, без героя и без «вы».
data.finale = {
  id: 'finale_next_deck',
  title: 'Конец первой части',
  lines: [
    'Решений: {decisions}. Записей в деле: {records}.',
    'Префект возвращается к Пасхе. Канцелярия едет за ним в Иерусалим.',
  ],
  deck: { tag: 'II', plate: 'Следующая колода · Часть II · Иерусалим на праздник' },
  gestures: { left: 'restart', right: 'read', tap: 'open_case' },
  authorNote: 'Название части — рабочее, из плана кампании (NARRATIVE §3.9). {decisions} — число свайпов с выбором, {records} — записей в деле. Действия берутся из ending.buttons по action.',
};

// Кнопки концовки становятся жестами финальной карты.
const gesture = { restart: 'left', read: 'right', open_case: 'tap' };
for (const ending of data.cards.filter(c => c.kind === 'ending')) {
  for (const button of ending.buttons ?? []) button.gesture = gesture[button.action];
}

fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('ok');
