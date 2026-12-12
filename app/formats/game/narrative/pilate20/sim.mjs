import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { pathToFileURL } from 'node:url';

export const campaign = JSON.parse(readFileSync(new URL('./data/campaign.json', import.meta.url), 'utf8'));
const nodes = new Map(campaign.nodes.map(node => [node.id, node]));
const axes = Object.keys(campaign.initial_stats);
const deputy = 'deputy_prefect';
const gates = 'gate_chief';
const familyIds = ['F01', 'F02', 'F03', 'F04', 'F05'];
export const styles = ['random', 'yes', 'no', 'honest', 'greedy'];
export const styleNames = {
  random: 'Случайный', yes: 'Да всему', no: 'Нет всему', honest: 'Честный', greedy: 'Жадный',
};

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = Math.imul(state ^ state >>> 15, 1 | state);
    value ^= value + Math.imul(value ^ value >>> 7, 61 | value);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

const integer = (random, min, max) => min + Math.floor(random() * (max - min + 1));
const choose = (random, list) => list[integer(random, 0, list.length - 1)];
const moneyChange = choice => choice.effects.find(effect => effect.type === 'money')?.delta ?? 0;
const deputyStarts = campaign.stories.filter(story => story.id.startsWith('P')).map(story => nodes.get(story.start));
const openingExtremes = Object.fromEntries(deputyStarts.map(node => [
  node.id, axes.map(key => {
    const values = node.choices.map(choice => choice.effects.find(effect => effect.key === key)?.delta ?? 0);
    return [Math.min(0, ...values), Math.max(0, ...values)];
  }),
]));
for (let i = 0; i < axes.length; i++) {
  const bounds = Object.values(openingExtremes).map(extremes => extremes[i]);
  if (bounds.reduce((sum, [low]) => sum + low, 50) <= 0 ||
      bounds.reduce((sum, [, high]) => sum + high, 50) >= 100) {
    throw new Error(`Завязки могут исчерпать шкалу ${axes[i]} до показа всех историй`);
  }
}

function canShowWhileOpening(node, unseen, stats) {
  if (node.required_role !== deputy || node.start || unseen.size === 0) return true;
  const reserved = axes.map(() => [0, 0]);
  for (const id of unseen) {
    const bounds = openingExtremes[id];
    for (let i = 0; i < axes.length; i++) {
      reserved[i][0] += bounds[i][0];
      reserved[i][1] += bounds[i][1];
    }
  }
  return node.choices.every(choice => choice.effects.every(effect => {
    if (effect.type !== 'stat') return true;
    const [low, high] = reserved[axes.indexOf(effect.key)];
    const result = stats[effect.key] + effect.delta;
    return result + low > 0 && result + high < 100;
  }));
}

function chooseDemotion(stats, firstAxis, random, force) {
  const distances = axes.map(key => Math.min(stats[key], 100 - stats[key]));
  const minimum = Math.min(...distances);
  if (minimum > 0 && !force) return null;
  const candidates = axes.filter((_, i) => distances[i] === minimum);
  const key = candidates.includes(firstAxis) ? firstAxis : choose(random, candidates);
  const edge = stats[key] === 50 ? choose(random, [0, 100]) : stats[key] < 50 ? 0 : 100;
  // Шкалы удержаны — это не провал: префект переводит героя к воротам особым поручением.
  if (minimum > 0) return { type: 'transfer', key, edge, value: stats[key], text: campaign.transfer_order };
  return { type: 'edge', key, edge, value: stats[key], text: campaign.demotion_orders[key][edge] };
}

function chooseStyle(style, node, random) {
  if (node.choices[0].label === node.choices[1].label) return 0;
  if (style === 'yes') return 1;
  if (style === 'no') return 0;
  if (style === 'honest' && node.honest_choice !== undefined) return node.honest_choice;
  if (style === 'greedy') {
    const [left, right] = node.choices.map(moneyChange);
    if (left !== right) return Number(right > left);
    if (node.greedy_choice !== undefined) return node.greedy_choice;
  }
  return integer(random, 0, 1);
}

function openingTickets(queue, role) {
  for (const story of campaign.stories) {
    const node = nodes.get(story.start);
    if (node.required_role === role) queue.set(node.id, { node });
  }
}

export function* play(seed) {
  const deckRandom = seededRandom(seed ^ 0x897627FC);
  const marketRandom = seededRandom(seed ^ 0x454F9EBC);
  const stats = { ...campaign.initial_stats };
  const flags = {};
  const queue = new Map();
  const unseen = new Set(deputyStarts.map(node => node.id));
  const seen = new Set();
  const outcomes = { ledgers: [], paused: [], waits: 0, decisions: 0, screens: 0 };
  const { deputy_screens: deputyScreens, count: monthCount, days, gates_at: gatesAt } = campaign.months;
  let role = deputy;
  let wallet = campaign.initial_wallet;
  let cards = 0;
  let ordinaryCards = 0;
  let monthCards = 0;
  let day = 1;
  let month = 1;
  let moneyEntries = [];
  let beforeF05 = false;
  const f04 = nodes.get('F04');
  const opening = (campaign.opening ?? []).slice();
  const openingSet = new Set(opening);
  let openingStep = 0;
  const event = frame => {
    outcomes.screens++;
    return { ...frame, screen: outcomes.screens, month, day };
  };

  function enqueue(id, range, { ordinary = false, daysAfter = 0, sameWatch = false, urgent = false } = {}) {
    const [min, max] = range;
    const counter = ordinary ? ordinaryCards : cards;
    const node = nodes.get(id);
    if (queue.has(id) || seen.has(id)) throw new Error(`Повторный запуск ${id}`);
    // Keep one slot for a competing letter whose deadline falls on the same turn.
    const latestRoll = urgent || /^[FR]/.test(id) ? Math.max(min, max - 1) : max;
    queue.set(id, {
      node, ordinary, available: counter + integer(deckRandom, min, latestRoll), deadline: counter + max,
      day: Math.max(day + daysAfter, node.min_campaign_day ?? day), sameWatch, urgent,
    });
  }

  function addF04() {
    if (f04.trigger.flags.every(flag => flags[flag]) && !queue.has(f04.id) && !seen.has(f04.id)) {
      enqueue(f04.id, f04.trigger.ordinary_cards, { ordinary: true });
    }
  }

  function* switchRole(reason) {
    if (unseen.size !== 0) throw new Error('Понижение до показа всех 15 завязок');
    role = gates;
    flags.demoted = true;
    if (reason.type === 'transfer') flags.transferred = true;
    if (flags.lucius_post === 'chief') flags.lucius_gate_section = 'other_section';
    for (const [id, ticket] of queue) {
      if (ticket.node.required_role === deputy) {
        outcomes.paused.push({
          id, cardsUntilAvailable: Math.max(0, (ticket.available ?? cards) - cards),
          cardsUntilDeadline: Math.max(0, (ticket.deadline ?? cards) - cards),
          daysUntilAvailable: Math.max(0, (ticket.day ?? day) - day),
        });
        queue.delete(id);
      }
    }
    outcomes.paused.sort((a, b) => a.id.localeCompare(b.id));
    outcomes.demotion = { ...reason, month, card: monthCards };
    addF04();
    yield event({ kind: 'demotion', ...outcomes.demotion, lucius: flags.lucius_gate_section });
  }

  function getNext() {
    const eligible = [];
    let mustOpen = false;
    if (month === 1 && unseen.size) mustOpen = monthCards >= 20 - unseen.size;
    for (const ticket of queue.values()) {
      const { node } = ticket;
      if (node.required_role !== 'any' && node.required_role !== role) continue;
      if (node.requires?.some(flag => !flags[flag])) continue;
      const presentCount = ticket.ordinary ? ordinaryCards : cards;
      if (presentCount < (ticket.available ?? 0) || day < (ticket.day ?? day)) continue;
      if (!canShowWhileOpening(node, unseen, stats)) continue;
      eligible.push({ ticket, remaining: (ticket.deadline ?? Infinity) - presentCount });
    }
    const familyDue = eligible.filter(({ ticket, remaining }) => remaining <= 1 && /^[FR]/.test(ticket.node.id));
    const timed = familyDue.length ? familyDue : eligible.filter(({ ticket, remaining }) => remaining <= 0 && ticket.urgent);
    if (timed.length) {
      const nearest = Math.min(...timed.map(item => item.remaining));
      return choose(deckRandom, timed.filter(item => item.remaining === nearest)).ticket;
    }
    // Первая партия начинается с выстроенного ряда историй; каждое третье место — последствие уже принятого решения.
    while (opening.length && seen.has(opening[0])) opening.shift();
    if (opening.length && !mustOpen) {
      openingStep++;
      const follow = eligible.filter(({ ticket }) => !ticket.node.start && /^P/.test(ticket.node.id));
      if (openingStep % 3 === 0 && follow.length) {
        const soonest = Math.min(...follow.map(item => item.remaining));
        return follow.find(item => item.remaining === soonest).ticket;
      }
      const scripted = eligible.find(({ ticket }) => ticket.node.id === opening[0]);
      if (scripted) return scripted.ticket;
    }
    if (mustOpen) {
      return choose(deckRandom, eligible.filter(({ ticket }) => unseen.has(ticket.node.id)))?.ticket;
    }
    const earliestDeadline = Math.min(...eligible.map(item => item.remaining));
    if (earliestDeadline <= 1) {
      return choose(deckRandom, eligible.filter(item => item.remaining === earliestDeadline)).ticket;
    }
    return choose(deckRandom, eligible)?.ticket;
  }

  function advanceDay() {
    if ([...queue.values()].some(ticket => ticket.sameWatch)) return;
    day = Math.min(day + 1, month * days);
  }

  function* show(ticket) {
    const { node } = ticket;
    queue.delete(node.id);
    if (seen.has(node.id)) throw new Error(`Повторный показ ${node.id}`);
    seen.add(node.id);
    unseen.delete(node.id);
    if (node.required_role !== 'any' && node.required_role !== role) throw new Error(`Чужая роль у ${node.id}`);
    if (node.id.startsWith('G') && month !== gatesAt) throw new Error(`Карточка ворот вне смены ворот ${node.id}`);
    if (node.id === 'R01') outcomes.r01AfterDemotion = Boolean(flags.demoted);
    const branching = node.choices[0].label !== node.choices[1].label;
    if (branching) outcomes.decisions++;
    let text = node.text;
    if (node.text_variants) {
      for (const variant of node.text_variants) {
        if (flags[variant.when]) text = text.replace(variant.replace, variant.text);
      }
    }
    const late = Math.max(0, (ticket.ordinary ? ordinaryCards : cards) - (ticket.deadline ?? Infinity));
    const index = yield event({ kind: 'card', node, text, role, late });
    const choice = node.choices[index ?? 0];
    if (!choice) throw new RangeError(`Недопустимый свайп в ${node.id}`);
    cards++;
    monthCards++;
    if (/^[PG]/.test(node.id)) ordinaryCards++;
    let firstAxis;
    for (const effect of choice.effects) {
      if (effect.type === 'flag') flags[effect.key] = effect.value;
      if (effect.type === 'stat') {
        const result = Math.min(100, Math.max(0, stats[effect.key] + effect.delta));
        stats[effect.key] = result;
        if ((result === 0 || result === 100) && firstAxis === undefined) firstAxis = effect.key;
      }
      if (effect.type === 'money') {
        wallet += effect.delta;
        if (wallet < 0) throw new Error(`Недостаточно средств для возврата в ${node.id}`);
        moneyEntries.push({ label: effect.label, delta: effect.delta });
      }
    }
    if (choice.next) {
      // Истории первого ряда отвечают быстро: игрок сразу видит, что мир помнит его решения.
      const range = choice.other_cards ?? (node.start && openingSet.has(node.id) ? [3, 5]
        : [node.min_other_cards_before_next, node.max_other_cards_before_next]);
      enqueue(choice.next, range, {
        daysAfter: choice.other_cards && node.urgent ? 0 : node.min_days_before_next,
        sameWatch: node.same_watch,
        urgent: node.urgent && range[1] <= 3,
      });
    }
    addF04();
    advanceDay();
    if (role === deputy && firstAxis !== undefined) {
      yield* switchRole(chooseDemotion(stats, firstAxis, deckRandom, false));
    }
  }

  function* idle() {
    outcomes.waits++;
    cards++;
    monthCards++;
    ordinaryCards++;
    const waitingInWatch = [...queue.values()].some(ticket => ticket.sameWatch);
    // Заполнитель пустой очереди показываем не больше двух раз за партию, дальше время идёт без экрана.
    if (outcomes.waits <= 2) yield event({
      kind: 'service',
      text: waitingInWatch
        ? 'Стража у ворот продолжает дежурство.'
        : 'Дежурство окончено. Следующие вести принесут вестовые.',
      note: null,
    });
    advanceDay();
  }

  function* settle(startRole) {
    const salary = startRole === gates && flags.transferred ? campaign.salary.gate_special : campaign.salary[startRole];
    const remittances = campaign.remittances.map(item => ({
      ...item,
      amount: item.amount + (item.surcharge ? choose(marketRandom, item.surcharge) : 0),
    }));
    const openingWallet = wallet - moneyEntries.reduce((sum, entry) => sum + entry.delta, 0);
    wallet += salary;
    const extraBudget = wallet - remittances.filter(item => item.required).reduce((sum, item) => sum + item.amount, 0);
    const frame = event({
      kind: 'ledger', openingWallet, salary, startRole, wallet, extraBudget, moneyEntries,
      remittances, stats: { ...stats }, romeKnown: Boolean(flags.family_rome_plan_known),
    });
    const send = (yield frame) ?? remittances.map(item => item.key);
    const payments = remittances.map(item => {
      const paid = (item.required || send.includes(item.key)) && wallet >= item.amount;
      if (paid) wallet -= item.amount;
      if (item.required && !paid) throw new Error(`Обязательная пересылка ${item.key} не покрыта`);
      return { ...item, paid };
    });
    frame.payments = payments;
    frame.closingWallet = wallet;
    const missed = payments.filter(item => !item.paid && item.missed);
    for (const item of payments) if (!item.required) flags['skipped_' + item.key] = !item.paid || Boolean(flags['skipped_' + item.key]);
    if (missed.length) yield event({ kind: 'missed', month, lines: missed.map(item => item.missed) });
    outcomes.ledgers.push({ month, salary, startRole, stats: frame.stats, wallet, cards: monthCards });
    moneyEntries = [];
  }

  openingTickets(queue, deputy);
  enqueue('F01', nodes.get('F01').trigger.other_cards);
  yield event({ kind: 'intro', text: 'Пилат доверил вам дела Кесарии. Пока вы сидите за этим столом, ваше слово имеет силу его слова. Первый проситель уже ждёт.' });
  for (month = 1; month <= monthCount; month++) {
    monthCards = 0;
    day = (month - 1) * days + 1;
    const startRole = role;
    if (month === gatesAt) openingTickets(queue, gates);
    const limit = month < gatesAt ? deputyScreens[month - 1] : 100;
    while (monthCards < limit && queue.size) {
      if (month < gatesAt && month === outcomes.demotion?.month) break;
      const ticket = getNext();
      if (month === monthCount && queue.size === 1 && ticket?.node.id === 'F05') {
        beforeF05 = true;
        break;
      }
      if (ticket) {
        yield* show(ticket);
      } else {
        if (month < gatesAt && role === gates) break;
        yield* idle();
      }
    }
    if (month === gatesAt - 1 && role === deputy) {
      yield* switchRole(chooseDemotion(stats, undefined, deckRandom, true));
    }
    if (month === monthCount && queue.size !== Number(beforeF05)) throw new Error('Остались карточки после смены ворот');
    yield* settle(startRole);
  }
  month = monthCount;
  if (beforeF05) yield* show(queue.get('F05'));
  for (const id of familyIds) if (!seen.has(id)) throw new Error(`Пропущено письмо ${id}`);
  if (seen.has('R02_PUNISH') === seen.has('R02_FORGIVE')) throw new Error('Нарушено взаимоисключение R02');
  if (!outcomes.demotion || !flags.family_core_complete) throw new Error('Кампания без полного финала');
  for (const story of campaign.stories.filter(story => story.id.startsWith('G'))) {
    if (!seen.has(story.start) || ![...seen].some(id => id.startsWith(story.id + '_E'))) {
      throw new Error(`Неполная ветка ворот ${story.id}`);
    }
  }
  yield event({ kind: 'final', wallet, target: campaign.rome.target, paused: outcomes.paused.length, skippedPhysician: Boolean(flags.skipped_physician), skippedFuel: Boolean(flags.skipped_fuel) });
  return { ...outcomes, seen, flags, wallet };
}

export function simulate(style, seed, capture = false) {
  const random = seededRandom(seed ^ 0x730B55A3);
  const game = play(seed);
  const frames = [];
  let result = game.next();
  while (!result.done) {
    const frame = result.value;
    if (capture) frames.push(frame);
    const reply = frame.kind === 'card' ? chooseStyle(style, frame.node, random) : undefined;
    if (capture && frame.kind === 'card') frame.selected = reply;
    result = game.next(reply);
  }
  return { ...result.value, frames };
}

const span = () => ({ min: Infinity, max: -Infinity, total: 0 });
function countSpan(entry, value) {
  entry.min = Math.min(entry.min, value);
  entry.max = Math.max(entry.max, value);
  entry.total += value;
}

export function balance(runs = 20_000) {
  const covered = new Set();
  const summaries = [];
  for (const style of styles) {
    const summary = {
      style, runs, edges: 0, early: 0, monthOne: 0, wallet: span(), funded: 0,
      screens: span(), decisions: span(), waits: span(),
      perMonth: [span(), span(), span()], causes: {}, edgeCauses: {}, courier: {}, failures: 0,
    };
    const styleCoverage = new Set();
    for (let seed = 1; seed <= runs; seed++) {
      let result;
      try {
        result = simulate(style, seed);
      } catch (error) {
        summary.failures++;
        summary.firstFailure ??= { seed, message: error.message };
        continue;
      }
      const { demotion } = result;
      summary.causes[demotion.key] = (summary.causes[demotion.key] ?? 0) + 1;
      if (demotion.month === 1) summary.monthOne++;
      if (demotion.type === 'edge') {
        summary.edges++;
        summary.edgeCauses[demotion.key] = (summary.edgeCauses[demotion.key] ?? 0) + 1;
        if (demotion.month === 1 && demotion.card <= Math.ceil(campaign.months.deputy_screens[0] / 3)) summary.early++;
      }
      const courier = `${result.r01AfterDemotion ? 'after' : 'before'}:${result.flags.family_jesus_rumor_source}`;
      summary.courier[courier] = (summary.courier[courier] ?? 0) + 1;
      for (const id of result.seen) styleCoverage.add(id);
      countSpan(summary.wallet, result.wallet);
      if (result.wallet >= campaign.rome.target) summary.funded++;
      countSpan(summary.screens, result.screens);
      countSpan(summary.decisions, result.decisions);
      countSpan(summary.waits, result.waits);
      result.ledgers.forEach((ledger, index) => countSpan(summary.perMonth[index], ledger.cards));
    }
    summary.reached = styleCoverage.size;
    for (const id of styleCoverage) covered.add(id);
    summaries.push(summary);
  }
  return {
    summaries, reachable: covered.size,
    unreachable: campaign.nodes.map(node => node.id).filter(id => !covered.has(id)),
  };
}

export function finalText(frame) {
  const n = Math.abs(frame.wallet) % 100, n1 = n % 10;
  const coins = n >= 11 && n <= 14 ? 'динариев' : n1 === 1 ? 'динарий' : n1 >= 2 && n1 <= 4 ? 'динария' : 'динариев';
  const purse = frame.wallet >= frame.target
    ? `В кошельке ${frame.wallet} ${coins} — на дорогу Ливии в Рим (${frame.target}) хватает.`
    : `В кошельке ${frame.wallet} из ${frame.target} динариев. На дорогу Ливии в Рим ещё предстоит накопить.`;
  const health = frame.skippedPhysician ? ' Ливии хуже: не каждый месяц удавалось послать к лекарю.'
    : frame.skippedFuel ? ' Дома всю зиму берегли дрова и масло, и Ливия часто мёрзла.' : '';
  return `${purse}${health}`;
}

async function interactive(seed) {
  const keyboard = createInterface({ input: stdin, output: stdout });
  const game = play(seed);
  try {
    let result = game.next();
    while (!result.done) {
      const frame = result.value;
      let reply;
      if (frame.kind === 'card') {
        console.log(`\n${frame.node.speaker}\n${frame.text}`);
        const labels = frame.node.choices.map(choice => choice.label);
        if (labels[0] === labels[1]) {
          await keyboard.question(`${labels[0]} [Enter] `);
          reply = 0;
          if (frame.node.id === 'F03') console.log(`${campaign.rome.label} — ${campaign.rome.target} денариев.`);
        } else {
          let answer;
          do { answer = await keyboard.question(`1. ${labels[0]}   2. ${labels[1]} `); }
          while (answer !== '1' && answer !== '2');
          reply = Number(answer) - 1;
        }
      } else if (frame.kind === 'ledger') {
        console.log(`\nВедомость за месяц ${frame.month}\nОстаток с прошлого месяца: ${frame.openingWallet}\nЖалованье: +${frame.salary}`);
        for (const entry of frame.moneyEntries) console.log(`${entry.label}: ${entry.delta}`);
        console.log('Шкалы:', frame.stats);
        reply = [];
        let available = frame.extraBudget;
        for (const item of frame.remittances) {
          if (item.required) {
            console.log(`${item.label}: −${item.amount} (обязательно)`);
          } else if (available >= item.amount && !/^(н|n)/i.test(await keyboard.question(`${item.label}: −${item.amount}. Отправить? [Да/нет] `))) {
            reply.push(item.key);
            available -= item.amount;
          } else {
            console.log(item.missed);
          }
        }
        console.log(frame.romeKnown
          ? `Дорога Ливии в Рим: ${available}/${campaign.rome.target}`
          : `Остаток: ${available}`);
      } else {
        console.log('\n' + (frame.kind === 'final' ? finalText(frame) : frame.text));
        if (frame.kind === 'demotion' && frame.lucius) console.log('Луций остаётся начальником другого участка ворот.');
        if (frame.kind !== 'final') await keyboard.question('Далее [Enter] ');
      }
      result = game.next(reply);
    }
  } finally {
    keyboard.close();
  }
}

function printBalance(report) {
  const pct = (count, runs) => (100 * count / runs).toFixed(2) + '%';
  const description = (item, runs) => `${(item.total / runs).toFixed(2)} (${item.min}–${item.max})`;
  for (const row of report.summaries) {
    const { runs, failures } = row;
    if (failures) console.error(`${styleNames[row.style]}: ${failures} сбоев`, row.firstFailure);
    const played = runs - failures;
    console.log(
      `${styleNames[row.style]} (${runs}): край ${pct(row.edges, runs)}, первая треть ${pct(row.early, runs)}, ` +
      `Рим ${description(row.wallet, played)} из ${campaign.rome.target}, собрали ${pct(row.funded, runs)}, ` +
      `экраны ${description(row.screens, played)}, решения ${description(row.decisions, played)}`,
    );
    console.log('  Причины:', row.causes, 'По краю:', row.edgeCauses);
    console.log('  Карты по сменам:', row.perMonth.map(item => description(item, played)).join(' / '),
      'Ожидание:', description(row.waits, played), 'Месяц 1:', row.monthOne, 'Гонец:', row.courier);
  }
  console.log(`Охват: ${report.reachable}/${campaign.nodes.length}. Недостижимы: ${report.unreachable.join(', ') || '—'}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [command, argument] = process.argv.slice(2);
  if (command === '--play') {
    await interactive(argument === undefined ? Date.now() >>> 0 : Number(argument));
  } else {
    const runs = argument === undefined ? 20_000 : Number(argument);
    if (command && !['--runs', '--json'].includes(command) || !Number.isSafeInteger(runs) || runs <= 0) {
      throw new Error('Использование: node sim.mjs [--runs N | --json N | --play SEED]');
    }
    const report = balance(runs);
    if (command === '--json') console.log(JSON.stringify(report));
    else printBalance(report);
    if (report.summaries.some(row => row.failures)) process.exitCode = 1;
  }
}
