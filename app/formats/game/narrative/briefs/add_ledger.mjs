// Добавляет ведомость (§3.3a) в C_falls.json: верхнее поле ledger и строки героя в home_1..3.
import fs from 'node:fs';
const file = new URL('../v5/C_falls.json', import.meta.url);
const data = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, ''));
data.ledger = {
  authorNote: 'NARRATIVE §3.3a. Кошелёк один: остаток после ведомости = копилка «Рим» (до перевода) или запас на лечение (после). Ведомость — документ, голос интерфейса.',
  tier: { deputy: 'deputy', held: 'deputy', toll: 'lower', gate: 'lower', temple: 'lower', market: 'lower' },
  rows: {
    purse: 'В кошельке',
    salary: 'Жалованье за месяц',
    move: 'Переезд',
    left: 'Останется',
    short: 'Не хватает: {n}',
    rome: 'Рим: {romeFund} из {romeTarget}',
    fund: 'Запас на лечение: {romeFund}',
  },
  move: 20,
  items: [
    { id: 'rent', label: 'Хозяину за комнату', cost: { deputy: 25, lower: 10 }, locked: true, chain: 'rent' },
    { id: 'bread', label: 'Хлеб на месяц', cost: { deputy: 20, lower: 15 },
      costIf: [{ when: 'family:mother_left', cost: { deputy: 16, lower: 12 } }], chain: 'bread' },
    { id: 'oil', label: 'Масло для лампы и жаровни', cost: { deputy: 5, lower: 4 }, chain: 'oil' },
    { id: 'doctor', label: 'Лекарю за месяц', costByPost: 'home_2.doctorCosts', fromHome: 2, chain: 'doctor' },
  ],
  extras: [
    { id: 'blanket', home: 1, label: 'Одеяло из верблюжьей шерсти дочери', cost: 10, setFlags: ['ledger_blanket'],
      effect: 'Прощает один пропуск масла: серия лечения не рвётся, шаг 2 цепочки «Масло» не наступает.' },
    { id: 'sandals', home: 2, label: 'Сандалии сыну', cost: 5, setFlags: ['ledger_sandals'], effect: 'Только строка в доме 3.' },
    { id: 'bird', home: 3, label: 'Глиняная птичка-свистулька дочери', cost: 2, setFlags: ['ledger_bird'], effect: 'Только строка в доме 3.' },
  ],
  defaults: {
    checked: 'Жильё зафиксировано. Хлеб, масло, лечение отмечены, если были оплачены в прошлом месяце (в первый раз — отмечены). Разовые не отмечены.',
    uncheckOrder: ['doctor', 'oil', 'bread'],
    overBudget: 'Если отмеченное больше кошелька, галочки снимаются по uncheckOrder. Подтвердить, пока итог больше кошелька, нельзя.',
  },
  chains: {
    rent: [
      { set: 'rent_debt', word: 'долг хозяину', note: 'Только если не хватило даже на жильё. Долг переносится обязательной строкой.' },
      { set: 'rent_pledge', word: 'сундук в залоге у хозяина' },
      { set: 'evicted', word: 'семью выставили', campaign: true },
    ],
    bread: [
      { set: 'hungry', word: 'голодны' },
      { set: 'mother_left', word: 'мать жены уехала к сестре', permanent: true },
      { set: 'son_sick', word: 'сын слёг', campaign: true },
    ],
    oil: [
      { set: 'cold', word: 'холодно и темно', note: 'Лечение этого месяца не идёт в серию «легче».' },
      { set: 'daughter_worse', word: 'дочери хуже от холода', note: 'Даже при оплаченном лечении.' },
      { set: 'wife_sick', word: 'жена слегла', campaign: true },
    ],
    doctor: [
      { set: 'daughter_worse', word: 'дочери хуже' },
      { set: 'daughter_grave', word: 'дочери тяжело', permanent: true },
      { set: 'daughter_lost', word: 'гибель дочери за кадром; жена уезжает к родителям', campaign: true },
    ],
  },
  easier: 'Два месяца лечения подряд без холода в эти месяцы (одеяло прощает один) → daughter_easier.',
  members: [
    { id: 'wife', label: 'Жена' },
    { id: 'son', label: 'Сын' },
    { id: 'daughter', label: 'Дочь' },
    { id: 'mother', label: 'Мать жены' },
  ],
};
const add = (id, events) => {
  const card = data.cards.find(c => c.id === id);
  card.lineEvents = [...(card.lineEvents ?? []).filter(e => !events.some(n => n.when === e.when)), ...events];
};
add('home_1', [
  { when: 'flag:ledger_blanket', lines: ['Я укрыл дочь новым одеялом. Она уснула, не дожидаясь лампы.'] },
  { when: 'family:hungry', lines: ['Я отдал свою лепёшку сыну. Жена сказала, что уже поела.'] },
  { when: 'family:cold', lines: ['Я задул лампу раньше обычного. Дочь кашляла в темноте.'] },
]);
const later = [
  { when: 'family:mother_left', lines: ['Я донёс узел матери жены до повозки. Свою миску она оставила нам.'] },
  { when: 'family:daughter_grave', lines: ['Я сидел у постели до рассвета. Лекарь больше не называет сроков.'] },
  { when: 'family:rent_pledge', lines: ['Хозяин унёс наш сундук в залог. Одежду мы сложили в угол.'] },
];
add('home_2', [
  ...later,
  { when: 'flag:ledger_sandals', lines: ['Я отдал сыну сандалии. Он сразу побежал смотреть новую улицу.'] },
  { when: 'family:hungry', lines: ['Я отдал свою лепёшку сыну. Жена сказала, что уже поела.'] },
  { when: 'family:cold', lines: ['Я задул лампу раньше обычного. Дочь кашляла в темноте.'] },
]);
add('home_3', [
  ...later,
  { when: 'flag:ledger_sandals', lines: ['Сын бегает к роднику в новых сандалиях. Ремешок уже чинил сам.'] },
  { when: '!flag:ledger_sandals', lines: ['Сын бегает к роднику босиком. Говорит, так быстрее.'] },
  { when: 'flag:ledger_bird', lines: ['Я поставил у постели глиняную птичку. Дочь свистнула в неё дважды и уснула.'] },
]);
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('ok');
