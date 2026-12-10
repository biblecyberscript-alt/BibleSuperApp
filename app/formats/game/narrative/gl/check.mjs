import { readFileSync } from 'node:fs';

const { meta, stories, characters, cards, ledgers, scenes } = JSON.parse(
  readFileSync(new URL('./cards.json', import.meta.url), 'utf8'),
);
const { limits } = meta;
const problems = new Set();
const check = (condition, description) => { if (!condition) problems.add(description); };
const index = (rows) => new Map(rows.map((row) => [row.id, row]));
const storyById = index(stories);
const personById = index(characters);
const cardById = index(cards);
const endings = new Map(stories.flatMap((story) => story.endings.map((end) => [end.id, story.id])));
const slots = meta.slots_per_shift.map((length) => Array.from({ length }, () => []));
const position = ({ shift, slot }) =>
  meta.slots_per_shift.slice(0, shift - 1).reduce((sum, length) => sum + length, slot - 1);
const words = (text) => text.toLowerCase().replaceAll('ё', 'е').match(/\p{L}+(?:-\p{L}+)*/gu) ?? [];
const lengthOf = (text) => [...text].length;
const between = (value, [min, max]) => value >= min && value <= max;
const sentenceCount = (text) => (text.match(/[.!?…]+(?=\s|$)/gu) ?? []).length;
const barePhrases = /(?<!\p{L})(?:в прошлый раз|после вашего решения|тот человек|наше соглашение|как мы обсуждали)(?!\p{L})|ваше распоряжение(?!\p{L}|\s+(?:о|об|насчёт|по)\s+\p{L})/iu;
const optionalItems = (ledger) => [...ledger.items.filter((item) => !item.required), ledger.extra];
const paidFlag = (month, item) => `m${month}_${item.id}_paid`;

const ids = new Set();
for (const row of [...stories, ...characters, ...cards, ...scenes, ...stories.flatMap((s) => s.endings)]) {
  check(typeof row.id === 'string' && row.id.length > 0 && !ids.has(row.id), `Повтор или пропуск id: ${row.id}`);
  ids.add(row.id);
}

const flagSources = new Map();
for (const card of cards) {
  for (const choice of card.choices) {
    for (const [id, value] of Object.entries(choice.set_flags)) {
      check(typeof value === 'boolean', `${card.id}: флаг ${id} должен быть логическим`);
      const sources = flagSources.get(id) ?? new Set();
      sources.add(position(card));
      flagSources.set(id, sources);
    }
  }
}
for (const ledger of ledgers) {
  for (const item of [...ledger.items, ledger.extra]) {
    const id = paidFlag(ledger.month, item);
    check(!flagSources.has(id), `Повтор флага ведомости: ${id}`);
    flagSources.set(id, new Set([position({ shift: ledger.month + 1, slot: 1 }) - 0.5]));
  }
}

function validateConditions(condition, owner, before = Infinity) {
  for (const [id, value] of Object.entries(condition.answers ?? {})) {
    const source = cardById.get(id);
    check(source?.choices.some((choice) => choice.id === value), `${owner}: неизвестный ответ ${id}=${value}`);
    if (source) check(position(source) < before, `${owner}: условие ссылается на будущую карточку ${id}`);
  }
  for (const group of [condition.flags ?? {}, ...(condition.any ?? [])]) {
    for (const [id, value] of Object.entries(group)) {
      check(typeof value === 'boolean', `${owner}: значение условия ${id} должно быть логическим`);
      check([...(flagSources.get(id) ?? [])].some((source) => source < before), `${owner}: недоступный флаг ${id}`);
    }
  }
}

for (const story of stories) {
  const own = cards.filter((card) => card.story_id === story.id);
  check(own.length > 0 && own[0].id === story.entry_card_id, `${story.id}: неверная ссылка на начало`);
  check(new Set(own.map(position)).size === story.length, `${story.id}: неверная длина`);
  for (const id of story.characters) check(personById.has(id), `${story.id}: неизвестный персонаж ${id}`);
}

let extended = 0;
for (const card of cards) {
  const { id, choices, conditions, delay_cards: delay } = card;
  const story = storyById.get(card.story_id);
  const targetSlot = slots[card.shift - 1]?.[card.slot - 1];
  check(Boolean(story), `${id}: неизвестная история ${card.story_id}`);
  check(personById.has(card.character_id) && story?.characters.includes(card.character_id), `${id}: неизвестный персонаж ${card.character_id}`);
  check(Boolean(targetSlot), `${id}: неверная смена или позиция`);
  targetSlot?.push(card);
  check(card.role_required === meta.shift_roles[card.shift - 1], `${id}: неверная должность`);
  const total = words(card.text).length;
  const chars = lengthOf(card.text);
  const long = total > limits.ordinary_words[1] || chars > limits.ordinary_chars;
  if (long) extended++;
  check(total >= limits.ordinary_words[0] && total <= limits.extended_words_max && chars <= limits.extended_chars_max,
    `${id}: ${total} слов и ${chars} знаков выходят за лимит`);
  check(between(sentenceCount(card.text), limits.sentences), `${id}: нужно 2–4 предложения`);
  check(!barePhrases.test(card.text), `${id}: запрещённый оборот`);
  check(card.bible === Boolean(card.ref), `${id}: отметка о Писании без ссылки или наоборот`);
  check(Number.isInteger(delay.min) && Number.isInteger(delay.max) && delay.min >= 0 && delay.min <= delay.max,
    `${id}: неверная задержка`);
  validateConditions(conditions, id, position(card));
  const continuation = Object.keys(conditions.answers).length + Object.keys(conditions.flags).length > 0;
  if (continuation) {
    const tokens = words(card.text);
    check(story?.anchor_terms.some((term) => words(term).every((token) => tokens.includes(token))),
      `${id}: продолжение без слова-якоря`);
  }
  if (long) check(continuation || card.notes.includes('Эмоциональный пик'), `${id}: расширенный лимит без основания`);
  check(choices.length === 2 && new Set(choices.map((choice) => choice.id)).size === 2, `${id}: нужно два разных ответа`);
  for (const choice of choices) {
    const label = `${id}/${choice.id}`;
    check(between(words(choice.label).length, limits.choice_words), `${label}: ответ должен быть из 1–2 слов`);
    check(Number.isInteger(choice.purse), `${label}: сумма должна быть целой`);
    check(Object.keys(choice.set_flags).length || choice.purse || choice.next_card_id || choice.ending_id, `${label}: ответ без исхода`);
    if (choice.next_card_id) {
      const target = cardById.get(choice.next_card_id);
      check(target && position(target) > position(card), `${label}: неизвестное или обратное продолжение ${choice.next_card_id}`);
    }
    if (choice.ending_id) {
      check(endings.get(choice.ending_id) === card.story_id, `${label}: неизвестная концовка ${choice.ending_id}`);
    }
  }
}
check(extended <= cards.length * limits.extended_share_max, 'Слишком велика доля длинных карточек');
const sections = slots.flat();
check(sections.every((slot) => slot.length), 'Есть незаполненный слот');
for (let i = 0; i <= sections.length - limits.bible_window; i++) {
  const count = sections.slice(i, i + limits.bible_window).filter((slot) => slot.some((c) => c.bible)).length;
  check(count <= limits.bible_per_window, `Слишком много евангельских карточек в окне ${i + 1}–${i + limits.bible_window}`);
}

check(meta.shift_roles.join('/') === 'deputy/deputy/gate_chief' && meta.transfer_after_shift === 2,
  'Должности должны меняться после второй смены');
check(meta.starting_purse === 40 && meta.salaries.deputy === 100 && meta.salaries.gate_chief === 40,
  'Неверный стартовый кошелёк или жалованье');
check(ledgers.map((l) => l.month).join('/') === '1/2/3' && ledgers.map((l) => l.salary).join('/') === '100/40/40',
  'Неверный порядок ведомостей или жалованье');
for (const ledger of ledgers) {
  const label = `Ведомость ${ledger.month}`;
  const items = [...ledger.items, ledger.extra];
  const required = items.filter((item) => item.required);
  check(required.length === 1 && required[0].id === 'housing' && optionalItems(ledger).length === 4, `${label}: неверный состав строк`);
  check(new Set(items.map((item) => item.id)).size === items.length, `${label}: повтор статьи`);
  for (const item of items) {
    check(lengthOf(item.label) <= limits.ledger_label_chars && Boolean(item.on_skip), `${label}: название или пропуск статьи ${item.id}`);
    const base = typeof item.cost === 'number' ? item.cost : item.cost.base;
    check(Number.isInteger(base) && base > 0, `${label}: неверная цена ${item.id}`);
    for (const { when, amount } of item.cost.adjustments ?? []) {
      validateConditions(when, label, position({ shift: ledger.month + 1, slot: 1 }) - 0.5);
      check(Number.isInteger(amount), `${label}: неверная поправка цены ${item.id}`);
    }
  }
  for (const line of ledger.family_lines) {
    validateConditions(line.when, label, position({ shift: ledger.month + 1, slot: 1 }));
    check(personById.has(line.by) && lengthOf(line.text) <= limits.family_line_chars, `${label}: реакция семьи не в лимите или без персонажа`);
  }
}

const scenesByPhase = new Map(['intro', 'transfer', 'ending'].map((phase) => [
  phase, scenes.filter((scene) => scene.phase === phase),
]));
check(between(scenesByPhase.get('intro').length, [2, 4]), 'Во вступлении должно быть 2–4 экрана');
for (const scene of scenes) {
  const before = scene.phase === 'intro' ? 0 : scene.phase === 'transfer'
    ? position({ shift: 3, slot: 1 }) - 0.5 : Infinity;
  validateConditions(scene.when ?? {}, scene.id, before);
  check(scenesByPhase.has(scene.phase) && words(scene.text).length <= limits.scene_words_max, `${scene.id}: неверная фаза или длина экрана`);
  if (scene.character_id) check(personById.has(scene.character_id), `${scene.id}: неизвестный персонаж`);
  if (scene.ending_id) check(endings.get(scene.ending_id) === 'family', `${scene.id}: неизвестный исход лечения`);
}

function matches(condition, state) {
  const flagsMatch = (group) => Object.entries(group).every(([id, value]) => state.flags.get(id) === value);
  return Object.entries(condition.answers ?? {}).every(([id, value]) => state.answers.get(id) === value)
    && flagsMatch(condition.flags ?? {})
    && (!condition.any || condition.any.some(flagsMatch));
}

function delayAllows(card, state) {
  const lastOfStory = state.shown.findLastIndex((earlier) => earlier.story_id === card.story_id);
  const anchors = [lastOfStory, ...Object.keys(card.conditions.answers).map((id) =>
    state.shown.findIndex((earlier) => earlier.id === id))];
  for (const id of Object.keys(card.conditions.flags)) anchors.push(state.flagTurns.get(id));
  const sources = anchors.filter((turn) => Number.isInteger(turn) && turn >= 0);
  if (!sources.length) return card.delay_cards.min === 0;
  for (const turn of sources) {
    const intervening = state.shown.slice(turn + 1).filter((earlier) => earlier.story_id !== card.story_id).length;
    if (!between(intervening, [card.delay_cards.min, card.delay_cards.max]) || !between(intervening, limits.story_gap)) return false;
  }
  return true;
}

function price(item, state) {
  if (typeof item.cost === 'number') return item.cost;
  return item.cost.adjustments
    .filter(({ when }) => matches(when, state))
    .reduce((sum, { amount }) => sum + amount, item.cost.base);
}

// Воспроизводимый случайный поток для проверки ветвлений и очередности расходов.
let seed = 0x9e3779b9;
function random() {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 2 ** 32;
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

const coverage = new Set();
const shownChoices = new Set();
const shownStoryEndings = new Set();
const transfers = new Set();
const finales = new Set();
const person = (id) => personById.get(id).name;
const spoken = (id, text) => id ? `${person(id)}. ${text}` : text;
const money = (value) => value > 0 ? `+${value}` : String(value);

function runLedger(ledger, state, example) {
  const before = state.purse;
  state.purse += ledger.salary;
  state.log.push('', `### Ведомость ${ledger.month}`, '',
    `На руках до выплаты ${before} ден. Жалованье +${ledger.salary} ден.`, '');
  const extras = optionalItems(ledger);
  const order = [...ledger.items.filter((item) => item.required), ...(example ? extras : shuffle(extras))];
  for (const item of order) {
    const cost = price(item, state);
    check(Number.isInteger(cost) && cost > 0, `Месяц ${ledger.month}: недопустимая итоговая цена ${item.id}`);
    const canPay = state.purse >= cost;
    const wantsToPay = item.required || Boolean(example) || random() < (item.id === 'treatment' ? 0.65 : 0.5);
    const paid = wantsToPay && canPay;
    if (paid || item.required) state.purse -= cost;
    state.flags.set(paidFlag(ledger.month, item), paid);
    const result = paid ? 'оплачено' : item.required ? 'остаток в долг' : wantsToPay ? 'не хватило' : 'пропущено';
    const row = `${item.label} · ${cost} · ${result}`;
    check(lengthOf(row) <= limits.ledger_label_chars, `Ведомость ${ledger.month}: слишком длинная строка ${item.id}`);
    state.log.push(`- ${row}`);
  }
  state.log.push('', `Остаток ${state.purse} ден.`);
  for (const { when, by, text } of ledger.family_lines) {
    if (matches(when, state)) state.log.push('', spoken(by, text));
  }
}

function showScenes(phase, state) {
  const eligible = scenesByPhase.get(phase).filter((scene) => matches(scene.when ?? {}, state));
  if (phase !== 'intro') check(eligible.length === 1, `${phase}: допустимых экранов ${eligible.length}`);
  for (const scene of eligible) {
    const heading = phase === 'transfer' ? 'Приказ о переводе' : 'Дома после расчёта';
    if (phase !== 'intro') state.log.push('', `### ${heading}`);
    state.log.push('', spoken(scene.character_id, scene.text));
    if (phase === 'transfer') transfers.add(scene.id);
    if (phase === 'ending') finales.add(scene.id);
    if (scene.ending_id) shownStoryEndings.add(scene.ending_id);
  }
  return eligible[0]?.id;
}

function play(example) {
  const state = {
    purse: meta.starting_purse, role: 'deputy', flags: new Map(), answers: new Map(), shown: [],
    flagTurns: new Map(), log: [],
  };
  const pending = new Set();
  showScenes('intro', state);
  for (const [index, shift] of slots.entries()) {
    state.log.push('', `### Смена ${index + 1} · ${index < 2 ? 'заместитель префекта' : 'начальник городских ворот'}`, '');
    for (const [slot, variants] of shift.entries()) {
      const eligible = variants.filter((card) =>
        card.role_required === state.role && matches(card.conditions, state) && delayAllows(card, state));
      check(eligible.length === 1, `Смена ${index + 1}, слот ${slot + 1}: допустимых карточек ${eligible.length}`);
      const card = eligible[0];
      if (!card) continue;
      check(!state.answers.has(card.id), `Повтор во время игры: ${card.id}`);
      coverage.add(card.id);
      pending.delete(card.id);
      const preferred = example && card.choices.find(({ set_flags }) =>
        Object.entries(set_flags).some(([id, value]) => value && example.has(id)));
      const choice = preferred ?? card.choices[example ? 0 : Math.floor(random() * card.choices.length)];
      shownChoices.add(`${card.id}/${choice.id}`);
      if (choice.ending_id) shownStoryEndings.add(choice.ending_id);
      state.answers.set(card.id, choice.id);
      state.shown.push(card);
      state.purse += choice.purse;
      for (const [id, value] of Object.entries(choice.set_flags)) {
        state.flags.set(id, value);
        state.flagTurns.set(id, state.shown.length - 1);
      }
      if (choice.next_card_id) pending.add(choice.next_card_id);
      state.log.push(`${state.shown.length}. **${person(card.character_id)}.** ${card.text}  `,
        `    ${card.choices.map((c) => c.label).join(' / ')} → **${choice.label}**${choice.purse ? ` · ${choice.purse_note}, ${money(choice.purse)} ден.` : ''}`);
    }
    if (index + 1 === meta.transfer_after_shift) {
      state.transfer = showScenes('transfer', state);
      if (state.transfer) state.role = 'gate_chief';
    }
    runLedger(ledgers[index], state, example);
  }
  state.ending = showScenes('ending', state);
  check(pending.size === 0, `Несыгранное прямое продолжение: ${[...pending].join(', ')}`);
  const count = state.shown.length;
  check(between(count, limits.playthrough_decisions), `В прохождении ${count} решений`);
  check(between(state.shown.filter((card) => card.bible).length, limits.bible_total), 'Неверное число евангельских карточек в прохождении');
  for (let i = 0; i <= count - limits.bible_window; i++) {
    check(state.shown.slice(i, i + limits.bible_window).filter((c) => c.bible).length <= limits.bible_per_window,
      'Превышен лимит евангельских карточек в одном прохождении');
  }
  return state;
}

const runs = 2000;
const counts = [];
let clean, compromised;
if (problems.size === 0) {
  for (let i = 0; i < runs; i++) {
    counts.push(play().shown.length);
  }
  check(transfers.size === scenesByPhase.get('transfer').length, 'Не все варианты понижения достигнуты');
  check(finales.size === scenesByPhase.get('ending').length, 'Не все исходы лечения достигнуты');
  for (const { id, choices } of cards) {
    check(coverage.has(id), `Карточка не показана за ${runs} прогонов: ${id}`);
    for (const choice of choices) {
      check(shownChoices.has(`${id}/${choice.id}`), `Ответ не выбран за ${runs} прогонов: ${id}/${choice.id}`);
    }
  }
  for (const id of endings.keys()) check(shownStoryEndings.has(id), `Не достигнут исход ${id}`);
  clean = play(new Set([
    'bench_home', 'tax_delay', 'road_trial', 'witness_guard', 'road_survey', 'tirza_rest', 'harbor_road',
    'patrol_reward', 'drought_audit', 'doctor_home', 'harbor_dues', 'bath_hearing', 'one_bundle', 'doctor_daily',
    'harbor_bond', 'witness_copy', 'patrol_hold', 'bath_public', 'blue_board', 'seed_reserved', 'witness_leave',
    'seed_under_roof', 'bread_guarded', 'road_gate_check', 'bread_pickup', 'patrol_open_bales', 'warm_room',
    'seed_witnesses', 'bread_fixed',
  ]));
  compromised = play(new Set([
    'berth_first', 'village_separate', 'load_fee', 'bath_name', 'doctor_daily', 'capernaum_letter', 'dorion_gift',
    'blame_scribe', 'bakers_early', 'harbor_gate_check', 'question_galileans',
  ]));
  check(clean.transfer === 'transfer_petition' && clean.ending === 'final_same', 'Сбой примера с отказом Дориону');
  check(compromised.transfer === 'transfer_scribe' && compromised.ending === 'final_easier', 'Сбой примера с деньгами Дориона');
}

if (counts.length > 0) {
  const mean = counts.reduce((sum, count) => sum + count, 0) / counts.length;
  const unseen = cards.length - coverage.size;
  console.log(`Симуляция · ${counts.length} прохождений. Среднее ${mean.toFixed(2)}, минимум ${Math.min(...counts)}, максимум ${Math.max(...counts)}.`);
  console.log(`Не показано ни разу: ${unseen}/${cards.length} (${(100 * unseen / cards.length).toFixed(2)} %). Приказов: ${transfers.size}. Исходов лечения: ${finales.size}.`);
}
for (const problem of problems) console.error(`• ${problem}`);
console.log(problems.size === 0 ? '0 проблем' : `Проблем: ${problems.size}`);
if (problems.size) {
  process.exitCode = 1;
} else {
  console.log(`\n## Пример 1. Жалоба Дориона и сорок денариев\n${clean.log.join('\n')}`);
  console.log(`\n## Пример 2. Деньги Дориона и подпись Секста\n${compromised.log.join('\n')}`);
}
