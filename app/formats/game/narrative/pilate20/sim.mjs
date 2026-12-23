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
const MUST_OPEN_SLACK = 4; // запас экранов, когда завязки открываются без лимита
const EDGE_MEMORY = 20; // шкала, задержанная у края, считается непоправленной, пока ближе 20 к краю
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

function chooseDemotion(stats, firstAxis, random, force, flags = {}) {
  const distances = axes.map(key => Math.min(stats[key], 100 - stats[key]));
  const minimum = Math.min(...distances);
  if (minimum > 0 && !force) return null;
  const candidates = axes.filter((_, i) => distances[i] === minimum);
  const key = candidates.includes(firstAxis) ? firstAxis : choose(random, candidates);
  const edge = stats[key] === 50 ? choose(random, [0, 100]) : stats[key] < 50 ? 0 : 100;
  // Шкалы удержаны — это не провал: префект переводит героя к воротам особым поручением.
  if (minimum > 0) {
    const calm = axes.every(axis => stats[axis] >= 20 && stats[axis] <= 80);
    const silver = flags.silver_inquiry === 'army_shortfall_found' || flags.silver_inquiry === 'source_checked' ? ' ' + campaign.transfer_silver : '';
    return { type: 'transfer', key, edge, value: stats[key], calm, text: (calm ? campaign.transfer_order : campaign.transfer_order_strained) + silver };
  }
  return { type: 'edge', key, edge, value: stats[key], text: campaign.demotion_orders[key][edge] };
}

export function chooseAgent(frame, random) {
  const free = frame.agents.filter(agent => !agent.busy);
  return choose(random, free).index;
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

// opts.replay — повторная партия: постановочный ряд сохраняет только Елиазара, остальное перемешано.
export function* play(seed, opts = {}) {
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
  let pendingEdge;
  const f04 = nodes.get('F04');
  const opening = (campaign.opening ?? []).slice();
  if (opts.replay) {
    const rest = opening.slice(1).filter(id => !/^F/.test(id));
    for (let i = rest.length - 1; i > 0; i--) { const j = integer(deckRandom, 0, i); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    opening.splice(0, opening.length, opening[0], ...rest.slice(0, 2));
  }
  const openingSet = new Set(opening);
  let openingStep = 0;
  // Открытые городские дела: завязка показана, эпилог ещё нет.
  const started = new Set();
  const finished = new Set();
  const openLimit = () => outcomes.decisions < 5 ? 3 : outcomes.decisions < 12 ? 5 : month === 1 ? 6 : 7;
  const openCount = () => [...started].filter(id => !finished.has(id)).length;
  const agents = campaign.agents.map((agent, index) => ({ ...agent, index, rank: 1, busy: null }));
  const missionsDone = [];
  const reports = [];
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
    const handed = [...new Set(outcomes.paused.map(item => nodes.get(item.id).story_id))].map(id => campaign.stories.find(story => story.id === id).title);
    yield event({ kind: 'demotion', ...outcomes.demotion, lucius: flags.lucius_gate_section, handed });
  }

  function getNext() {
    const eligible = [];
    let mustOpen = false;
    if (role === deputy && month < gatesAt && unseen.size) {
      const left = month === 1 ? deputyScreens[0] - monthCards + deputyScreens[1] : deputyScreens[1] - monthCards;
      mustOpen = left <= unseen.size + MUST_OPEN_SLACK;
    }
    const full = openCount() >= openLimit();
    const held = [];
    for (const ticket of queue.values()) {
      const { node } = ticket;
      if (node.id === 'F05') continue;
      if (node.required_role !== 'any' && node.required_role !== role) continue;
      if (node.requires?.some(flag => !flags[flag])) continue;
      const presentCount = ticket.ordinary ? ordinaryCards : cards;
      if (presentCount < (ticket.available ?? 0) || day < (ticket.day ?? day)) continue;

      if (node.start && /^P/.test(node.id) && full && !mustOpen) { held.push({ ticket, remaining: Infinity }); continue; }
      eligible.push({ ticket, remaining: (ticket.deadline ?? Infinity) - presentCount });
    }
    // Лимит открытых дел не должен оставлять стол пустым: сначала ускоряем ответ по уже открытому делу,
    // и только если ждать нечего — открываем новое.
    if (!eligible.length && held.length) {
      const waiting = [...queue.values()].filter(({ node }) => node.required_role === role && !node.start && /^P/.test(node.id)
        && !node.requires?.some(flag => !flags[flag]));
      if (waiting.length) {
        const soonest = Math.min(...waiting.map(ticket => ticket.available ?? 0));
        return waiting.find(ticket => (ticket.available ?? 0) === soonest);
      }
      eligible.push(...held);
    }
    const familyDue = eligible.filter(({ ticket, remaining }) => remaining <= 1 && /^[FR]/.test(ticket.node.id));
    const timed = familyDue.length ? familyDue : eligible.filter(({ ticket, remaining }) => remaining <= 0 && ticket.urgent);
    if (timed.length) {
      const nearest = Math.min(...timed.map(item => item.remaining));
      return choose(deckRandom, timed.filter(item => item.remaining === nearest)).ticket;
    }
    // Партия начинается с выстроенного ряда историй; через раз — последствие уже принятого решения.
    while (opening.length && seen.has(opening[0])) opening.shift();
    if (opening.length && !mustOpen) {
      openingStep++;
      const follow = eligible.filter(({ ticket }) => !ticket.node.start && /^P/.test(ticket.node.id));
      if (openingStep >= 3 && openingStep % 2 === 1 && follow.length) {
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
    if (node.start && /^P/.test(node.id)) started.add(node.story_id);
    if (node.terminal && /^[PG]/.test(node.id)) finished.add(node.story_id);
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
        // Пока не открыты все 15 историй, префект терпит: шкала останавливается у самого края, но не за ним.
        const guard = role === deputy && unseen.size > 0 ? 1 : 0;
        const result = Math.min(100 - guard, Math.max(guard, stats[effect.key] + effect.delta));
        stats[effect.key] = result;
        if ((result === 0 || result === 100) && firstAxis === undefined) firstAxis = effect.key;
        // Край, задержанный до открытия всех дел, запоминаем: если шкала так и не отошла от края, перевод случится позже.
        if (guard && (result === 1 || result === 99) && pendingEdge === undefined) pendingEdge = effect.key;
      }
      if (effect.type === 'money') {
        wallet += effect.delta;
        if (wallet < 0) throw new Error(`Недостаточно средств для возврата в ${node.id}`);
        moneyEntries.push({ label: effect.label, delta: effect.delta });
      }
    }
    if (choice.next) {
      // Истории первого ряда отвечают быстро: игрок сразу видит, что мир помнит его решения.
      const epilogue = /_E\d+$/.test(choice.next);
      // Первая история (Елиазар) проходит быстро целиком: игрок видит законченное дело в первые минуты.
      const range = choice.other_cards ?? (node.story_id === nodes.get(campaign.opening[0]).story_id ? [1, 1]
        : node.start && /^P/.test(node.id) && openingSet.has(node.id) ? [2, 4]
        : epilogue && node.required_role === deputy ? [1, 3]
        : node.required_role === deputy ? [Math.min(node.min_other_cards_before_next, 2), Math.min(node.max_other_cards_before_next, 6)]
        : [node.min_other_cards_before_next, node.max_other_cards_before_next]);
      enqueue(choice.next, range, {
        daysAfter: choice.other_cards && node.urgent ? 0 : node.min_days_before_next,
        sameWatch: node.same_watch,
        urgent: node.urgent && range[1] <= 3,
      });
    }
    addF04();
    advanceDay();
    if (role === deputy && firstAxis === undefined && pendingEdge !== undefined && unseen.size === 0) {
      const value = stats[pendingEdge];
      const key = pendingEdge;
      pendingEdge = undefined;
      if (value <= EDGE_MEMORY || value >= 100 - EDGE_MEMORY) {
        const edge = value < 50 ? 0 : 100;
        yield* switchRole({ type: 'edge', key, edge, value, text: campaign.demotion_orders[key][edge] });
        return;
      }
    }
    if (role === deputy && firstAxis !== undefined) {
      yield* switchRole(chooseDemotion(stats, firstAxis, deckRandom, false, flags));
      return;
    }
    if (branching) yield* missions();
  }

  // Поручения агентам: успех = сила + умение + бросок 0..2 ≥ сложность. Исход меняет шкалы и запоминается для финала.
  function* missions() {
    for (const report of reports.filter(item => item.due <= outcomes.decisions)) {
      reports.splice(reports.indexOf(report), 1);
      const agent = agents[report.agent], mission = report.mission;
      let bonus = mission.fit[agent.skill] ?? 0;
      // Помощники — люди из прежних историй, которых герой когда-то пощадил.
      const helpers = (mission.helpers ?? []).filter(item => flags[item.flag] !== undefined && item.values.includes(flags[item.flag]));
      for (const item of helpers) bonus += item.bonus;
      const helper = helpers.map(item => item.id);
      const ok = agent.pts + bonus + integer(deckRandom, 0, 2) >= mission.need;
      agent.busy = null;
      const wasRank = agent.rank;
      agent.rank = Math.max(0, Math.min(campaign.agent_ranks.length - 1, agent.rank + (ok ? 1 : -1)));
      if (ok) agent.pts++;
      flags['mission_' + mission.id] = ok ? 'ok' : 'fail';
      const applied = [];
      for (const effect of ok ? mission.ok_effects : mission.fail_effects) {
        const result = Math.min(99, Math.max(1, stats[effect.key] + effect.delta));
        if (result !== stats[effect.key]) applied.push({ key: effect.key, delta: result - stats[effect.key] });
        stats[effect.key] = result;
      }
      missionsDone.push({ id: mission.id, ok, agent: agent.name });
      yield event({ kind: 'report', mission: mission.id, ok, agent: agent.name, rank: campaign.agent_ranks[agent.rank], rankChanged: agent.rank !== wasRank, helper, applied });
    }
    for (const mission of campaign.missions) {
      if (flags['mission_' + mission.id] || flags['mission_' + mission.id + '_sent']) continue;
      if (outcomes.decisions !== mission.at || (mission.role && mission.role !== role)) continue;
      const frame = event({ kind: 'order', mission: mission.id, agents: agents.map(agent => ({ index: agent.index, name: agent.name, skill: agent.skill, busy: agent.busy, pts: agent.pts, rank: campaign.agent_ranks[agent.rank] })) });
      let index = yield frame;
      if (!agents[index] || agents[index].busy) index = agents.find(agent => !agent.busy).index;
      frame.selected = index;
      agents[index].busy = mission.id;
      flags['mission_' + mission.id + '_sent'] = true;
      reports.push({ agent: index, mission, due: outcomes.decisions + 5 });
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
      const full = item.required || send.includes(item.key);
      const amount = full ? item.amount : item.amount - item.saving;
      if (wallet < amount) throw new Error(`Не хватает на пересылку ${item.key}`);
      wallet -= amount;
      return { ...item, paid: full, sent: amount };
    });
    frame.payments = payments;
    frame.closingWallet = wallet;
    const lines = [];
    for (const item of payments) {
      if (item.required) continue;
      const counter = 'short_' + item.key;
      if (!item.paid) {
        flags[counter] = (flags[counter] ?? 0) + 1;
        lines.push(item.missed[Math.min(flags[counter], item.missed.length) - 1]);
      }
    }
    if (lines.length) yield event({ kind: 'missed', month, lines });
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
      // Письмо жены об Иисусе — кульминация: оно приходит после последней ведомости, когда вещи уже собраны.
      if (month === monthCount && queue.size === 1 && queue.has('F05')) {
        beforeF05 = true;
        break;
      }
      const ticket = getNext();
      if (ticket) {
        yield* show(ticket);
      } else {
        if (month < gatesAt && role === gates) break;
        yield* idle();
      }
    }
    if (monthCards === 0 && role === gates && month < gatesAt) {
      yield event({ kind: 'service', text: campaign.quiet_month, note: null });
    }
    if (month === gatesAt - 1 && role === deputy) {
      yield* switchRole(chooseDemotion(stats, undefined, deckRandom, true, flags));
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
  yield event({ kind: 'final', wallet, ring: flags.malch_ring === true ? campaign.ring_value : 0, target: campaign.rome.target, paused: outcomes.paused.length, physicianShort: flags.short_physician ?? 0, fuelShort: flags.short_fuel ?? 0, missions: missionsDone.slice(), demotion: outcomes.demotion });
  return { ...outcomes, seen, flags, wallet, missions: missionsDone };
}

export function simulate(style, seed, capture = false) {
  const random = seededRandom(seed ^ 0x730B55A3);
  const game = play(seed);
  const frames = [];
  let result = game.next();
  while (!result.done) {
    const frame = result.value;
    if (capture) frames.push(frame);
    const reply = frame.kind === 'card' ? chooseStyle(style, frame.node, random) : frame.kind === 'order' ? chooseAgent(frame, random) : undefined;
    if (capture && (frame.kind === 'card' || frame.kind === 'order')) frame.selected = reply;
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
      if (result.wallet + (result.flags.malch_ring === true ? campaign.ring_value : 0) >= campaign.rome.target) summary.funded++;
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
  return purse;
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
        const labels = frame.node.labels ?? frame.node.choices.map(choice => choice.label);
        if (labels[0] === labels[1]) {
          await keyboard.question(`${labels[0]} [Enter] `);
          reply = 0;
          if (frame.node.id === 'F03') console.log(`${campaign.rome.label} — ${campaign.rome.target} динариев.`);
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
            continue;
          }
          const less = item.amount - item.saving;
          available -= less;
          if (available >= item.saving && !/^(н|n)/i.test(await keyboard.question(`${item.label}: −${item.amount} полностью или −${less} поменьше. Полностью? [Да/нет] `))) {
            reply.push(item.key);
            available -= item.saving;
          }
        }
        console.log(frame.romeKnown
          ? `Дорога Ливии в Рим: ${available}/${campaign.rome.target}`
          : `Остаток: ${available}`);
      } else if (frame.kind === 'order') {
        console.log(`\nПоручение: ${frame.mission}. Кого послать?`);
        const free = frame.agents.filter(agent => !agent.busy);
        free.forEach((agent, i) => console.log(`${i + 1}. ${agent.name} (${agent.rank}, ${agent.skill})`));
        let answer;
        do { answer = Number(await keyboard.question('Номер: ')); } while (!(answer >= 1 && answer <= free.length));
        reply = free[answer - 1].index;
      } else if (frame.kind === 'report') {
        console.log(`\nОтчёт по поручению ${frame.mission}: ${frame.agent} — ${frame.ok ? 'успех' : 'неудача'}.`, frame.applied);
        await keyboard.question('Далее [Enter] ');
      } else if (frame.kind === 'missed') {
        console.log('\n' + frame.lines.join('\n'));
        await keyboard.question('Далее [Enter] ');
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
