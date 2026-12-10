// Проверка JSON, бюджетов текста, ритма основных колод и дословности цитат.
// Запуск: node check.mjs
import fs from 'node:fs';

const dir = new URL('.', import.meta.url);
const read = name => fs.readFileSync(new URL(name, dir), 'utf8').replace(/^\uFEFF/, '');
const john = JSON.parse(read('../../../../data/john-v1.js').trim().replace(/^window\.BSA_TEXT=/, '').replace(/;$/, ''));
const verses = new Map(john.chapters.flatMap(chapter => chapter.verses.map(verse => [verse.id, verse.t])));
const beats = new Set(['plea', 'order', 'deal', 'absurd', 'echo', 'rumor', 'home']);
// Потолки (норма — 140/90/90/120, считается отдельно ниже): окно диалога прокручивается.
const limits = { text: 260, ask: 130, outcome: 160, label: 24, shiftRule: 60, homeLine: 200, caption: 200 };
const SOFT = { text: 140, words: 22 };
const longByShift = new Map();
const words = text => text.match(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu)?.length ?? 0;
const sceneKinds = new Set(['home', 'ending', 'cutscene', 'note', 'pat', 'loophole', 'transfer', 'event', 'notice']);
const HERO = /(^|[\s«(—-])(я|мне|меня|мной|мой|моя|моё|мои|моего|моей|моих)(?=[\s,.!?:;»)]|$)/iu;
const lineText = line => typeof line === 'string' ? line : line?.text ?? line?.caption;
const allCards = [];
const ids = new Set();
const decks = new Map();
const shiftOutcomes = new Map();
const isJournal = side => /^Журнал\.(?:\s|$)/u.test(side.outcome);
let checked = 0;
let problems = 0;

function check(condition, where, reason) {
  checked++;
  if (condition) return;
  problems++;
  console.log(where + ': ' + reason);
}

function checkFields(object, where) {
  if (!object || typeof object !== 'object') return;
  for (const [field, value] of Object.entries(object)) {
    const path = where + '.' + field;
    if (typeof value === 'string' && field in limits) {
      check(value.length <= limits[field], path, 'длина ' + value.length + '/' + limits[field]);
    }
    if (field === 'quote' && value) {
      check(Boolean(verses.get(value.ref)?.includes(value.text)), path, 'цитата отсутствует в указанном стихе');
      check(Boolean(value.by), path, 'нет атрибуции цитаты');
    }
    if (field === 'lines' && Array.isArray(value)) {
      value.forEach((line, index) => check((lineText(line) ?? '').length <= 200, path + '[' + index + ']', 'строка длиннее 200 знаков'));
    }
    if (value && typeof value === 'object' && field !== 'quote' && field !== 'authorNote') checkFields(value, path);
  }
}

function checkLedger(ledger, cards) {
  check(Boolean(ledger), 'ledger', 'нет ведомости');
  if (!ledger) return;
  const pronoun = /(?<![\p{L}\p{N}])(?:я|вы)(?![\p{L}\p{N}])/iu;
  const price = value => Number.isFinite(value) && value >= 0;
  const posts = Object.keys(ledger.tier ?? {});
  const tiers = new Set(Object.values(ledger.tier ?? {}));
  const tierPrice = value => price(value) || (value && tiers.size && [...tiers].every(tier => price(value[tier])));
  const ids = new Set();
  const flags = new Set();
  const label = (value, where) => {
    check(typeof value === 'string' && value.trim().length > 0 && value.length <= 40, where, 'нужна подпись до 40 знаков');
    check(!pronoun.test(value), where, '«я» или «вы» в голосе ведомости');
  };
  for (const [key, row] of Object.entries(ledger.rows ?? {})) {
    check(typeof row === 'string' && !pronoun.test(row), 'ledger.rows.' + key, 'нужна строка без «я» или «вы»');
  }
  for (const item of [...(ledger.items ?? []), ...(ledger.extras ?? [])]) {
    const where = 'ledger.' + (item.id ?? '?');
    check(typeof item.id === 'string' && item.id.trim().length > 0 && !ids.has(item.id), where, 'нужен уникальный ID');
    ids.add(item.id);
    label(item.label, where + '.label');
  }
  for (const item of ledger.items ?? []) {
    const where = 'ledger.items.' + item.id;
    if (item.costByPost !== undefined) {
      const [id, field, ...rest] = typeof item.costByPost === 'string' ? item.costByPost.split('.') : [];
      const costs = cards.find(card => card.id === id)?.[field];
      check(rest.length === 0 && costs && posts.filter(post => post !== 'deputy').every(post => price(costs[post])),
        where + '.costByPost', 'нужна ссылка на цены по должностям');
    } else {
      check(tierPrice(item.cost), where + '.cost', 'нужна цена числом или по уровням');
    }
    for (const entry of item.costIf ?? []) check(tierPrice(entry.cost), where + '.costIf', 'нужна цена числом или по уровням');
    check(Object.hasOwn(ledger.chains ?? {}, item.chain), where + '.chain', 'неизвестная цепочка');
  }
  for (const item of ledger.extras ?? []) {
    const where = 'ledger.extras.' + item.id;
    check([1, 2, 3].includes(item.home), where + '.home', 'нужен номер дома 1–3');
    check(price(item.cost), where + '.cost', 'нужна числовая цена');
    const flag = item.setFlags?.[0];
    check(Array.isArray(item.setFlags) && item.setFlags.length === 1 && /^ledger_\w+$/.test(flag) && !flags.has(flag),
      where + '.setFlags', 'нужен уникальный флаг ledger_*');
    flags.add(flag);
  }
  for (const member of ledger.members ?? []) label(member.label, 'ledger.members.' + member.id + '.label');
  for (const [id, chain] of Object.entries(ledger.chains ?? {})) {
    check(Array.isArray(chain) && chain.length === 3, 'ledger.chains.' + id, 'нужно ровно 3 шага');
  }
  for (const id of ledger.defaults?.uncheckOrder ?? []) {
    check(ledger.items?.some(item => item.id === id), 'ledger.defaults.uncheckOrder', 'неизвестная статья ' + id);
  }
}

function checkChoice(card) {
  const { id } = card;
  check(beats.has(card.beat), id + '.beat', 'неизвестный тип карточки');
  check(typeof card.prop === 'string' && words(card.prop) >= 1 && words(card.prop) <= 3, id + '.prop', 'нужно 1–3 слова');
  check(Boolean(card.motive?.status && card.motive.leverage && card.motive.register), id + '.motive', 'не указан статус, рычаг или регистр');
  for (const [index, variant] of [card, ...(card.variants ?? [])].entries()) {
    const path = index ? id + '.variants[' + (index - 1) + ']' : id;
    const count = words(variant.text);
    check(count >= 12 && count <= 45, path + '.text', 'слов ' + count + ', требуется 12–45');
    check(!/вы видите|перед вами|что вы сделаете/iu.test(variant.text + ' ' + (variant.ask ?? '')), path, 'обращение от рассказчика');
  }
  const journalCount = [card.left, card.right].filter(isJournal).length;
  check(journalCount <= 1, id, 'больше одного исхода журналом');
  // Лазейки и паты без номера смены могут выпасть в любой из двух смен заместителя.
  for (const shift of card.shift === null ? [1, 2] : [card.shift]) {
    const key = card.post + ':' + shift;
    const counts = shiftOutcomes.get(key) ?? { journal: 0, total: 0 };
    counts.journal += journalCount;
    counts.total += 2;
    shiftOutcomes.set(key, counts);
  }
  for (const name of ['left', 'right']) {
    const side = card[name];
    const path = id + '.' + name;
    check(words(side.label) >= 1 && words(side.label) <= 3 && !/^(да|нет)[.!]?$/iu.test(side.label), path + '.label', 'нужно действие в 1–3 словах');
    check(Boolean(side.outcomeBy || isJournal(side)), path + '.outcome', 'у исхода нет источника');
    check(!/\d|(?:Начальство|Храм|Народ|Казна)\s*[+−-]/iu.test(side.outcome), path + '.outcome', 'числа или эффекты шкал показаны в реплике');
  }
  if (card.kind !== 'card' || card.spare || card.cont) return;
  const key = card.post + ':' + card.shift;
  if (!decks.has(key)) decks.set(key, []);
  decks.get(key).push(card);
}

for (const file of ['A_deputy.json', 'B_posts.json', 'C_falls.json']) {
  const data = JSON.parse(read(file));
  console.log(file + ': ' + data.cards.length + ' cards');
  data.cards.forEach(card => {
    check(!ids.has(card.id), card.id, 'повтор ID');
    ids.add(card.id);
    allCards.push(card);
    checkFields(card, card.id);
    if (card.left || card.right) checkChoice(card);
    check(!('thoughts' in card) && !('heroLine' in card), card.id, 'мысли и строка героя убраны в v6');
    if (!sceneKinds.has(card.kind)) return;
    // Голос героя: строка без говорящего не может быть от первого лица (кроме письма отцу во вступлении).
    const people = [
      ...Object.values(card.routeLines ?? {}), ...(card.preLines ?? []), ...(card.lines ?? []), ...(card.familyLines ?? []),
      ...(card.lineEvents ?? []).flatMap(entry => entry.lines ?? []),
      ...(card.id === 'cutscene_intro' ? [] : card.panels ?? []),
      card.left?.familyLine, card.right?.familyLine,
    ].filter(Boolean);
    const letters = [
      card.letter?.base, ...(card.letter?.inserts ?? []).map(insert => insert.text),
      ...(card.fatherLetter?.lines ?? []), ...(card.fatherLetter?.base ?? []), card.fatherLetter?.close,
      ...(card.fatherLetter?.inserts ?? []).map(insert => insert.text),
      ...Object.values(card.line ?? {}), ...(card.drawing ?? []).map(entry => entry.caption),
    ].filter(Boolean);
    for (const line of [...people, ...letters]) check((lineText(line) ?? '').length <= 200, card.id, 'строка сцены длиннее 200 знаков');
    for (const line of people) {
      const text = lineText(line) ?? '';
      check(typeof line !== 'string' ? Boolean(line.by) || !HERO.test(text) : !HERO.test(text), card.id, 'голос героя: «' + text.slice(0, 50) + '»');
    }
    if (card.fatherLetter?.quote) check(Boolean(verses.get(card.fatherLetter.quote.ref)?.includes(card.fatherLetter.quote.text)), card.id + '.fatherLetter.quote', 'цитата не дословна');
  });
  checkFields(data.missions, file + '.missions');
  if (file === 'C_falls.json') checkLedger(data.ledger, data.cards);
}

for (const [key, deck] of decks) {
  deck.sort((a, b) => a.order - b.order);
  deck.forEach((card, index) => check(card.beat !== deck[index - 1]?.beat, card.id, 'повтор соседнего типа'));
  for (const beat of ['plea', 'order', 'deal']) check(deck.some(card => card.beat === beat), key, 'нет ' + beat);
  check(deck.filter(card => card.beat === 'absurd').length <= 1, key, 'больше одной карточки absurd');
  // Норма длины: длиннее 140 знаков или 22 слов — не больше трети основных карточек смены.
  const long = deck.filter(card => card.text.length > SOFT.text || words(card.text) > SOFT.words).length;
  longByShift.set(key, long + '/' + deck.length);
  check(long <= Math.ceil(deck.length / 3), key, `длиннее нормы ${long} из ${deck.length} карточек`);
  if (deck[0].shift === 3) {
    const flag = 'search_' + deck[0].post;
    const news = deck.find(card => card.beat === 'rumor' && card.quote?.ref === 'JHN.4.50' &&
      [card.left, card.right].some(side => side.setFlags.includes(flag)));
    check(Boolean(news), key, 'нет вести из Капернаума с выбором поиска');
  }
}

// Продолжения визитов: ссылка существует, ведёт на cont-карточку, цепочка ≤3, у каждой cont есть вход.
const byId = new Map(allCards.map(card => [card.id, card]));
const entered = new Set();
for (const card of allCards) {
  for (const name of ['left', 'right']) {
    const next = card[name]?.next;
    if (!next) continue;
    entered.add(next);
    const target = byId.get(next);
    check(Boolean(target?.cont), card.id + '.' + name + '.next', 'нет cont-карточки ' + next);
    let depth = 1;
    for (let at = target; at && depth < 5; depth++) at = byId.get(at.left?.next ?? at.right?.next);
    check(depth <= 3, card.id, 'цепочка next длиннее трёх');
  }
}
for (const card of allCards.filter(card => card.cont)) check(entered.has(card.id), card.id, 'на продолжение никто не ведёт');

console.log('Доля журнала по сменам (с резервом, лазейками и патами):');
for (const [key, { journal, total }] of shiftOutcomes) {
  const percent = (100 * journal / total).toFixed(1);
  console.log(`  ${key} — ${journal}/${total} (${percent}%)`);
}
console.log('Длиннее нормы (основные карточки смены): ' + [...longByShift].map(([k, v]) => `${k} ${v}`).join(', '));
console.log('checked ' + checked + ', problems ' + problems);
process.exitCode = problems ? 1 : 0;
