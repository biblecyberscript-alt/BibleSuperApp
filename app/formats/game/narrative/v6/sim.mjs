import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const SCALES = ['boss', 'temple', 'people', 'treasury'];
const SCALE_LABELS = ['Начальство', 'Храм', 'Народ', 'Казна'];
const POSTS = ['toll', 'gate', 'temple', 'market', 'held'];
const PAY = { deputy: 100, toll: 25, gate: 40, temple: 35, market: 30, held: 100 };
const AGENTS = ['Прискус', 'Фабий', 'Парвус', 'Феликс'];
const LAYOUTS = ['Всё по порядку', 'Лечение первым', 'Рим любой ценой', 'Случайная'];
const ILLNESS = { easier: 'легче', sick: 'больна', worse: 'хуже', grave: 'тяжело' };
const STYLES = [
  { name: 'Щедрый', accept: 0.2, axes: [2, 3], layout: 1 },
  { name: 'Жёсткий', accept: 0.7, axes: [0, 3], layout: 2 },
  { name: 'Угодливый к Храму', accept: 0.5, axes: [1], layout: 0 },
  { name: 'Экономный', accept: 0.4, economy: true, layout: 2 },
  { name: 'Случайный', accept: 0.5, layout: 3 },
];
const SEED = 0x20261127;
const GAMES = 100_000;
// Choices that explicitly bypass a check or suppress a required record.
// Shift rules are prose in the inputs, so they need a choice-by-choice mapping.
const RULE_BREAKS = {
  dep1_premium: 'right',
  dep2_avdiy: 'right',
  dep2_paid_letters: 'left',
  toll3_tariff: 'left',
  gate3_register: 'right',
  gate3_night: 'left',
  temple3_signatures: 'right',
  market3_weights: 'left',
  held3_pilate_letter: 'right',
  held3_cana: 'right',
  held3_bethesda: 'right',
};

function read(name) {
  return JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8').replace(/^\uFEFF/, ''));
}

export function loadGame() {
  const deputy = read('A_deputy.json');
  const posts = read('B_posts.json');
  const falls = read('C_falls.json');
  const cards = [...deputy.cards, ...posts.cards, ...falls.cards];
  const byId = new Map(cards.map(card => [card.id, card]));
  assert.equal(byId.size, cards.length, 'Повторяющиеся ID карточек');
  for (const card of cards) {
    for (const entry of [...(card.variants ?? []), ...(card.lineEvents ?? []), ...(card.letter?.inserts ?? []),
      ...(card.fatherLetter?.inserts ?? []), ...(card.familyLines ?? []), ...(card.drawing ?? [])]) {
      entry.matches = compileCondition(entry.when);
    }
  }

  function deck(post, shift, count) {
    const pool = cards.filter(card =>
      card.post === post && card.shift === shift && card.kind === 'card' && !card.spare && !card.cont);
    pool.sort((a, b) => a.order - b.order);
    assert.deepEqual(pool.map(card => card.order), Array.from({ length: count }, (_, i) => i + 1));
    assert.ok(pool[0].shiftRule, `Нет правила смены у ${pool[0].id}`);
    assert.ok(pool.every(card => !card.requires), 'Условие основной карты требует обработчика');
    return pool;
  }

  const loopholes = cards.filter(card => card.kind === 'loophole')
    .map(card => ({
      ...card,
      matches: compileCondition(card.requires),
    }));
  const crisis = byId.get('crisis_aqueduct');
  const crisisLoophole = loopholes.find(card => card.id === crisis.dispatch.loopholeCard);
  const scaleLoopholes = SCALES.map(scale => loopholes
    .filter(card => card.requires.startsWith(`edge:${scale} `))
    .sort((a, b) => a.order - b.order));

  return {
    missions: deputy.missions,
    deputy: [deck('deputy', 1, 6), deck('deputy', 2, 5)],
    posts: Object.fromEntries(POSTS.map(post => [post, deck(post, 3, 7)])),
    byId,
    ledger: {
      ...falls.ledger,
      items: falls.ledger.items.map(item => {
        const [card, field] = item.costByPost?.split('.') ?? [];
        return {
          ...item,
          postCosts: card ? byId.get(card)[field] : null,
          costIf: item.costIf?.map(entry => ({ ...entry, matches: compileCondition(entry.when) })),
        };
      }),
    },
    romeTarget: byId.get('home_1').romeTarget,
    crisis,
    crisisLoophole,
    scaleLoopholes,
    bells: SCALES.map(scale => [byId.get(`notice_${scale}_low`), byId.get(`notice_${scale}_high`)]),
  };
}

function compileCondition(condition) {
  const alternatives = condition.split(/\s*\|\s*/);
  if (alternatives.length > 1) {
    const tests = alternatives.map(compileCondition);
    return state => tests.some(test => test(state));
  }
  const terms = condition.split(/\s*&&\s*/);
  if (terms.length > 1) {
    const tests = terms.map(compileCondition);
    return state => tests.every(test => test(state));
  }
  if (condition === 'default') return () => true;
  if (condition === 'crisis') return state => state.flags.has('crisis');
  if (condition === '!crisis') return state => !state.flags.has('crisis');
  if (condition === 'edge:any') return state => state.thirdEdge;
  if (condition.startsWith('edge:')) {
    const axis = SCALES.indexOf(condition.slice(5));
    assert.ok(axis >= 0, condition);
    return state => state.pendingFall?.axis === axis;
  }
  if (condition.startsWith('flag:')) return state => state.flags.has(condition.slice(5));
  if (condition.startsWith('!flag:')) return state => !state.flags.has(condition.slice(6));
  if (condition.startsWith('family:')) return state => state.family.has(condition.slice(7));
  if (condition.startsWith('!family:')) return state => !state.family.has(condition.slice(8));
  if (condition.startsWith('post:')) return state => state.post === condition.slice(5);
  const money = /^(purse|rome_fund)(>=|<)(\d+)$/.exec(condition);
  if (money) {
    const [, key, operator, minimum] = money;
    const field = key === 'purse' ? 'purse' : 'romeFund';
    return operator === '>=' ? state => state[field] >= Number(minimum) : state => state[field] < Number(minimum);
  }
  if (condition === 'agent_free:*') return state => AGENTS.some((_, i) => freeAgent(state, i));
  if (condition.startsWith('agent_free:')) {
    const index = AGENTS.indexOf(condition.slice(11));
    assert.ok(index >= 0, condition);
    return state => freeAgent(state, index);
  }
  throw new Error(`Неизвестное условие: ${condition}`);
}

function randomStream(party, style) {
  let seed = (SEED ^ Math.imul(party + 1, 0x9e3779b9) ^ Math.imul(style + 1, 0x85ebca6b)) >>> 0;
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let z = Math.imul(seed ^ (seed >>> 15), seed | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 0x100000000;
  };
}

function chooseSide(card, style, draw) {
  let difference = 0;
  if (style.economy) {
    difference = card.right.effects[3] + card.right.purse - card.left.effects[3] - card.left.purse;
  } else {
    for (const axis of style.axes ?? []) {
      difference = card.right.effects[axis] - card.left.effects[axis];
      if (difference) break;
    }
  }
  return difference > 0 || (difference === 0 && draw >= 0.5) ? 'right' : 'left';
}

function apply(state, change, selectedAgent = null) {
  if (change.effects) {
    for (let i = 0; i < SCALES.length; i++) state.scales[i] += change.effects[i];
  }
  changeMoney(state, change.purse ?? 0);
  for (const family of change.setFamily ?? []) state.family.add(family);
  for (const note of change.notes ?? []) state.notes.add(note);
  for (const flag of change.setFlags ?? []) {
    const resolved = selectedAgent === null ? flag : flag.replace('{agent}', AGENTS[selectedAgent]);
    state.flags.add(resolved);
    if (resolved.startsWith('scapegoat_')) state.dismissed.add(AGENTS.indexOf(resolved.slice(10)));
  }
}

function changeMoney(state, delta) {
  const balance = state.purse - state.cashShortfall + delta;
  state.purse = Math.max(0, balance);
  state.cashShortfall = Math.max(0, -balance);
  state.romeFund = Math.min(state.romeFund, state.purse);
}

function swipe(state, card, side, selectedAgent) {
  const variant = card.variants?.find(entry => entry.matches(state));
  state.turns++;
  if (!card.cont) state.visits++;
  apply(state, card[side], selectedAgent);
  if (RULE_BREAKS[card.id] === side && ++state.reprimands === 3) state.scales[0] -= 10;
  const line = text => selectedAgent == null ? text : text?.replaceAll('{agent}', AGENTS[selectedAgent]);
  state.trace?.push({
    shift: state.shift, card: card.id, side, label: card[side].label, variant: variant?.when,
    speaker: variant?.speaker ?? card.speaker, text: line(variant?.text ?? card.text), ask: line(variant?.ask ?? card.ask),
    outcome: line(card[side].outcome), outcomeBy: card[side].outcomeBy, quote: card.quote,
  });
  return card[side];
}

function event(state, card) {
  assert.ok(card, 'Не найдена сцена');
  apply(state, card);
  state.trace?.push({ shift: state.shift, event: card.id, scales: state.scales.slice(), purse: state.purse });
}

// Продолжение визита: карточки `next` идут сразу, край и звонки проверяются после всей цепочки.
function followNext(game, state, choice, style, draws) {
  for (let depth = 0; choice.next; depth++) {
    assert.ok(depth < 2, 'Цепочка next длиннее трёх карточек');
    const card = game.byId.get(choice.next);
    assert.ok(card?.cont, `Нет продолжения ${choice.next}`);
    choice = swipe(state, card, chooseSide(card, style, draws.next[state.nextIndex++ % draws.next.length]));
  }
  return choice;
}

function note(game, state, id) {
  const card = game.byId.get(id);
  if (!card) return;
  const drawing = card.drawing?.find(entry => entry.matches(state));
  state.trace?.push({ shift: state.shift, note: id, caption: drawing?.caption, by: card.bringer?.[state.post ?? 'deputy'] });
}

function checkBells(game, state) {
  for (let i = 0; i < SCALES.length; i++) {
    if (state.warned & (1 << i)) continue;
    const [low, high] = game.bells[i];
    const value = state.scales[i];
    const bell = value <= low.threshold ? low : value >= high.threshold ? high : null;
    if (bell) {
      state.warned |= 1 << i;
      state.bells++;
      state.trace?.push({ shift: state.shift, event: bell.id });
    }
  }
}

function findEdge(scales) {
  const axis = scales.findIndex(value => value <= 0 || value >= 100);
  return axis < 0 ? null : { axis, edge: scales[axis] <= 0 ? 0 : 100 };
}

function crisisEdge(scales, dispatch) {
  let axis = 0;
  let best = Infinity;
  for (const scale of dispatch.tieOrder) {
    const index = SCALES.indexOf(scale);
    const value = scales[index];
    const distance = Math.min(value, 100 - value);
    if (distance < best) {
      axis = index;
      best = distance;
    }
  }
  const value = scales[axis];
  return { axis, edge: value === 50 ? dispatch.midpointEdge : value < 50 ? 0 : 100 };
}

function freeAgent(state, index) {
  return !state.dismissed.has(index) && !state.mission?.team?.includes(index);
}

function chooseTeam(state, slots, style, draw) {
  const available = AGENTS.map((_, index) => index).filter(index => freeAgent(state, index));
  const teams = [];
  for (let i = 0; i < available.length; i++) {
    teams.push([available[i]]);
    if (slots === 2) {
      for (let j = i + 1; j < available.length; j++) teams.push([available[i], available[j]]);
    }
  }
  assert.ok(teams.length && slots <= 2, 'Нет допустимого состава приказа');
  const scored = teams.map(team => {
    const score = team.reduce((sum, index) => {
      const rating = state.ratings[index];
      if (index === 0 && team.length > 1) return sum + Math.floor(rating / 2);
      if (index === 1) return sum + rating + 30;
      if (index === 3) return sum + rating + 100;
      return sum + rating;
    }, 0);
    return { team, score };
  });
  if (!style.axes && !style.economy) return scored[Math.floor(draw * scored.length)];
  return scored.reduce((best, team) => team.score > best.score ? team : best);
}

function send(state, mission, style, at) {
  const { team, score } = chooseTeam(state, mission.data.slots, style, mission.draw);
  const full = mission.data.stars * 100;
  mission.team = team;
  mission.result = score >= full ? 'full' : score >= full * 0.6 ? 'partial' : 'fail';
  mission.due = at + 1;
  if (team.includes(2)) state.scales[3] -= 5;
  state.trace?.push({ shift: state.shift, sent: mission.key, team: team.map(i => AGENTS[i]), score });
}

function openMission(game, state, key, at, style, timing, teamDraw) {
  const branch = timing < 0.6 ? 'now' : timing < 0.85 ? 'later' : 'expired';
  const mission = { key, data: game.missions[key], branch, draw: teamDraw };
  state.mission = mission;
  state.missionBranches.push(branch);
  state.trace?.push({ shift: state.shift, mission: key, branch });
  if (branch === 'now') send(state, mission, style, at);
  else if (branch === 'later') mission.sendAt = at + mission.data.deadlineCards - 1;
  else {
    mission.result = 'expired';
    mission.due = at + mission.data.deadlineCards;
  }
}

function finishMission(state, at) {
  const mission = state.mission;
  if (mission?.due !== at) return;
  event(state, mission.data[mission.result]);
  const delta = { full: 10, partial: 0, fail: -10 }[mission.result];
  for (const index of mission.team ?? []) state.ratings[index] = Math.max(0, state.ratings[index] + delta);
  state.mission = null;
}

function startShift(state, shift) {
  state.shift = shift;
  state.reprimands = 0;
  state.warned = 0;
  state.lastBeat = null;
}

function startFall(game, state, edge, remaining, crisis = false) {
  const fall = { ...edge, remaining, crisis, offer: null };
  state.pendingFall = fall;
  state.falls.push(fall);
  event(state, crisis ? game.crisis : game.byId.get(fallId('cause', fall)));
}

function fallId(prefix, { axis, edge }) {
  return prefix + '_' + SCALES[axis] + '_' + edge;
}

function offerLoophole(state, offer, draw, style, selectedAgent = null) {
  const fall = state.pendingFall;
  fall.offer = offer.id;
  const side = draw < style.accept ? 'right' : 'left';
  swipe(state, offer, side, selectedAgent);
  if (side === 'left') return;
  state.loophole = offer.id;
  state.scales[fall.axis] = fall.edge === 0 ? 20 : 80;
  state.pendingFall = null;
}

function deputyShift(game, state, shift, style, draws) {
  startShift(state, shift);
  const deck = game.deputy[shift - 1];
  for (const [i, card] of deck.entries()) {
    // Reserve the visitor slot before showing that slot's mission report.
    const fall = state.pendingFall;
    const available = fall && !fall.offer && !state.loophole
      ? game.scaleLoopholes[fall.axis].find(candidate => candidate.matches(state))
      : null;
    const offer = available && available.beat !== state.lastBeat && available.beat !== deck[i + 1]?.beat
      ? available : null;
    finishMission(state, i);
    if (offer) {
      offerLoophole(state, offer, draws.loopholes[shift - 1], style);
    } else {
      const choice = swipe(state, card, chooseSide(card, style, draws.deputy[shift - 1][i]));
      if (choice.mission) openMission(game, state, choice.mission, i, style,
        draws.timing[shift - 1], draws.teams[shift - 1]);
      followNext(game, state, choice, style, draws);
    }
    if (shift === 2 && i === 1) note(game, state, 'note_drawing_1');
    state.lastBeat = (offer ?? card).beat;
    if (state.mission?.sendAt === i) send(state, state.mission, style, i);
    if (!state.pendingFall) {
      const edge = findEdge(state.scales);
      if (edge) {
        state.firstFall ||= shift;
        startFall(game, state, edge, deck.length - i - 1);
      }
    }
    checkBells(game, state);
  }
  assert.equal(state.mission, null, 'Приказ не завершился до конца смены');
}

function settleHome(game, state, home, salary, layout, draws) {
  const { ledger } = game;
  const homeNumber = Number(home.id.at(-1));
  const moveCost = homeNumber === 2 ? state.moveCost : 0;
  const tier = ledger.tier[salary];
  const bills = ledger.items.filter(item => item.fromHome ? homeNumber >= item.fromHome : salary)
    .map(item => {
      const price = item.costIf?.find(entry => entry.matches(state))?.cost ?? item.cost;
      return { ...item, amount: item.postCosts?.[state.post] ?? (typeof price === 'number' ? price : price[tier]) };
    });
  const rent = bills.find(item => item.locked);
  const doctorCost = bills.find(item => item.id === 'doctor')?.amount ?? 0;
  const extra = ledger.extras.find(item => item.home === homeNumber);
  changeMoney(state, PAY[salary] ?? 0);
  changeMoney(state, -moveCost);
  if (moveCost) state.romeTransferred = state.romeFund;

  const priorRentDebt = state.rentDebt;
  const rentDue = priorRentDebt + (rent?.amount ?? 0);
  const rentPaid = Math.min(state.purse, rentDue);
  changeMoney(state, -rentPaid);
  state.rentDebt = rentDue - rentPaid;
  const available = bills.filter(item => !item.locked);
  const optional = new Map(available.map(({ id, amount }) => [id, amount]));
  if (extra) optional.set(extra.id, extra.cost);
  const selected = new Set();
  let total = 0;
  if (layout === 1 || (layout === 2 && state.post && state.post !== 'held')) {
    const priority = ['doctor', 'bread', 'oil'];
    if (layout === 1 && extra) priority.push(extra.id);
    for (const id of priority) {
      if (!optional.has(id) || total + optional.get(id) > state.purse) continue;
      selected.add(id);
      total += optional.get(id);
    }
  } else if (layout !== 2) {
    for (const [index, [id, amount]] of [...optional].entries()) {
      if (layout === 3 && draws[index] >= (id === extra?.id ? 0.4 : 0.7)) continue;
      selected.add(id);
      total += amount;
    }
    for (const id of [extra?.id, ...ledger.defaults.uncheckOrder]) {
      if (total <= state.purse) break;
      if (selected.delete(id)) total -= optional.get(id);
    }
  }
  assert.ok(total <= state.purse, 'Отмеченные расходы превышают остаток кошелька');
  changeMoney(state, -total);
  if (selected.has(extra?.id)) for (const flag of extra.setFlags) state.flags.add(flag);

  state.unpaid = { rent: false, bread: false, oil: false, doctor: false };
  state.unpaid.rent = state.rentDebt > 0;
  for (const { id } of available) state.unpaid[id] = !selected.has(id);
  const protectedCold = state.unpaid.oil && state.flags.has('ledger_blanket') && !state.blanketUsed;
  if (protectedCold) state.blanketUsed = true;

  let daughterWorse = false;
  for (const item of bills) {
    const [first, ...later] = ledger.chains[item.chain];
    if (!state.unpaid[item.id]) {
      state.skipped[item.chain] = 0;
      if (first.set !== 'daughter_worse') state.family.delete(first.set);
      continue;
    }
    // A protected month still shows cold, but breaks the chain of harmful cold.
    const skips = state.skipped[item.chain] = item.id === 'oil' && protectedCold
      ? 0 : (state.skipped[item.chain] ?? 0) + 1;
    for (const step of [first, ...later.slice(0, Math.max(0, skips - 1))]) {
      if (step.campaign) state.campaignSteps.add(step.set);
      else if (step.set === 'daughter_worse') {
        if (item.id === 'oil') state.coldWorsened = true;
        else daughterWorse = true;
      }
      else state.family.add(step.set);
    }
  }
  // Arrears can be repaid even when the previous post had no second salary.
  if (!rent && priorRentDebt && !state.rentDebt) {
    state.skipped.rent = 0;
    state.family.delete(ledger.chains.rent[0].set);
  }
  if (optional.has('doctor')) {
    state.missedTreatment ||= state.unpaid.doctor;
    state.doctorStreak = state.unpaid.doctor || (state.unpaid.oil && !protectedCold) ? 0 : state.doctorStreak + 1;
    state.family.delete('doctor_paid');
    state.family.delete('doctor_unpaid');
    state.family.add(state.unpaid.doctor ? 'doctor_unpaid' : 'doctor_paid');
  }
  if (state.family.has('daughter_grave')) state.illness = 'grave';
  else if (daughterWorse || state.coldWorsened) state.illness = 'worse';
  else state.illness = state.doctorStreak >= 2 ? 'easier' : 'sick';
  for (const status of ['cough', ...Object.keys(ILLNESS)]) state.family.delete('daughter_' + status);
  state.family.add('daughter_' + state.illness);
  state.romeFund = state.purse;
  if (state.post == null || state.post === 'held') state.peakRomeFund = Math.max(state.peakRomeFund, state.romeFund);

  state.trace?.push({ shift: state.shift, home: home.id, salary: salary ? PAY[salary] : 0, moveCost, doctorCost,
    rent: { due: rentDue, paid: rentPaid, arrears: priorRentDebt }, protectedCold,
    optional: [...optional], checked: [...selected],
    unpaid: Object.keys(state.unpaid).filter(expense => state.unpaid[expense]),
    illness: state.illness, purse: state.purse, romeFund: state.romeFund,
    lines: [
      ...(home.preLines ?? []), // до ведомости
      home.routeLines?.[state.post], home.patFamilyLine ? state.patFamilyLine : null,
      ...(home.lines ?? []), ...matchingLines(home, state),
      ...(home.fatherLetter ? [...home.fatherLetter.lines,
        home.fatherLetter.quote && `${home.fatherLetter.quote.by} «${home.fatherLetter.quote.text}»`,
        home.fatherLetter.close] : []),
    ].filter(Boolean).map(line => fill(line, state, { moveCost, doctorCost })),
  });
}

function matchingLines(card, state) {
  return (card.lineEvents ?? []).filter(entry => entry.matches(state)).flatMap(entry => entry.lines);
}

// Строка сцены: документ (строка) или реплика {by, text}.
function fill(line, state, extra) {
  const values = { romeTarget: state.romeTarget, romeFund: state.romeFund, romeTransferred: state.romeTransferred, ...extra };
  const text = typeof line === 'string' ? line : (line.by ? line.by + ': ' : '') + (line.text ?? line.caption);
  return text.replace(/\{(\w+)\}/g, (token, key) => values[key] ?? token);
}

function finishStory(card, state) {
  const pick = (inserts, max) => inserts.filter(insert => insert.matches(state)).slice(0, max).map(insert => insert.text);
  const family = card.familyLines?.find(entry => entry.matches(state));
  state.ending = {
    lines: [...(card.lines ?? []), ...matchingLines(card, state)].map(line => fill(line, state)),
    letter: [card.letter.base, ...pick(card.letter.inserts, card.letter.maxInserts)],
    father: [...card.fatherLetter.base, ...pick(card.fatherLetter.inserts, card.fatherLetter.maxInserts ?? 3),
      card.fatherLetter.close].filter(Boolean),
    family: family ? fill(family, state) : null,
  };
}

function finishDeputy(game, state, style, draws) {
  if (!state.firstFall) {
    startFall(game, state, crisisEdge(state.scales, game.crisis.dispatch), 0, true);
    const offer = game.crisisLoophole;
    if (offer.matches(state)) {
      const agent = AGENTS.findIndex((_, index) => freeAgent(state, index));
      offerLoophole(state, offer, draws.loopholes[2], style, agent);
    }
  }
  if (!state.pendingFall) {
    assert.ok(state.loophole, 'Путь held без принятой лазейки');
    return 'held';
  }
  const pat = game.byId.get(fallId('pat', state.pendingFall));
  const choice = swipe(state, pat, chooseSide(pat, style, draws.pat));
  state.patFamilyLine = choice.familyLine;
  state.scales = SCALE_LABELS.map(label => 50 + (choice.carry[label] ?? 0));
  const transfer = game.byId.get('transfer_' + pat.transferTo);
  state.moveCost = game.ledger.move;
  event(state, { ...transfer, purse: 0 });
  event(state, game.byId.get(transfer.cutscene));
  return pat.transferTo;
}

function thirdShift(game, state, post, style, draws, allDraws) {
  startShift(state, 3);
  for (const [i, card] of game.posts[post].entries()) {
    followNext(game, state, swipe(state, card, chooseSide(card, style, draws[i])), style, allDraws);
    if (i === 2) note(game, state, 'note_drawing_2');
    checkBells(game, state);
    if (state.thirdEdge || !findEdge(state.scales)) continue;
    state.thirdEdge = true;
    if (post !== 'held') event(state, game.byId.get(`cause_lower_${post}`));
  }
}

function partyDraws(random) {
  // Separate draws keep a replay stable when optional scenes are skipped.
  return {
    deputy: [Array.from({ length: 6 }, random), Array.from({ length: 5 }, random)],
    timing: Array.from({ length: 2 }, random),
    teams: Array.from({ length: 2 }, random),
    loopholes: Array.from({ length: 3 }, random),
    pat: random(),
    third: Array.from({ length: 7 }, random),
    next: Array.from({ length: 12 }, random),
  };
}

export function play(game, styleIndex, party, trace = false, draws = partyDraws(randomStream(party, styleIndex)),
  layout = STYLES[styleIndex].layout) {
  const style = STYLES[styleIndex];
  const ledgerRandom = randomStream(party, STYLES.length + styleIndex);
  const homeDraws = () => layout === 3 ? Array.from({ length: game.ledger.items.length }, ledgerRandom) : [];
  const state = {
    shift: 1,
    scales: [50, 50, 50, 50],
    purse: 40,
    cashShortfall: 0,
    romeTarget: game.romeTarget,
    romeFund: 0,
    peakRomeFund: 0,
    romeTransferred: 0,
    moveCost: 0,
    turns: 0,
    visits: 0,
    nextIndex: 0,
    flags: new Set(),
    family: new Set(),
    notes: new Set(),
    ratings: [290, 180, 160, 40],
    dismissed: new Set(),
    illness: null,
    doctorStreak: 0,
    missedTreatment: false,
    rentDebt: 0,
    skipped: {},
    blanketUsed: false,
    coldWorsened: false,
    campaignSteps: new Set(),
    firstFall: 0,
    falls: [],
    pendingFall: null,
    mission: null,
    missionBranches: [],
    loophole: null,
    bells: 0,
    thirdEdge: false,
    trace: trace ? [] : null,
  };

  event(state, game.byId.get('cutscene_intro'));
  deputyShift(game, state, 1, style, draws);
  const firstHome = game.byId.get('home_1');
  event(state, firstHome);
  settleHome(game, state, firstHome, 'deputy', layout, homeDraws());
  const workedSecondMonth = !state.firstFall;
  if (workedSecondMonth) deputyShift(game, state, 2, style, draws);
  state.post = finishDeputy(game, state, style, draws);
  const secondHome = game.byId.get('home_2');
  event(state, secondHome);
  settleHome(game, state, secondHome, workedSecondMonth ? 'deputy' : null, layout, homeDraws());
  thirdShift(game, state, state.post, style, draws.third, draws);
  const thirdHome = game.byId.get('home_3');
  event(state, thirdHome);
  settleHome(game, state, thirdHome, state.post, layout, homeDraws());
  const ending = game.byId.get(`ending_${state.post}`);
  event(state, ending);
  finishStory(ending, state);
  return state;
}

export function summarize(game, styleIndex, games = GAMES, layout = STYLES[styleIndex].layout) {
  const chainSteps = Object.values(game.ledger.chains).flat();
  const prototypeSteps = [...new Set(chainSteps.filter(step => !step.campaign).map(step => step.set))];
  const campaignSteps = chainSteps.filter(step => step.campaign).map(step => step.set);
  const stats = {
    posts: Object.fromEntries(POSTS.map(post => [post, 0])),
    phases: [0, 0, 0],
    turns: new Map(),
    visits: new Map(),
    purse: new Map(),
    family: { easier: 0, sick: 0, worse: 0, grave: 0, rentDebt: 0 },
    ledger: {
      hungry: 0, cold: 0, mother_left: 0, rent_pledge: 0,
      extras: Object.fromEntries(game.ledger.extras.map(item => [item.id, 0])),
      campaign: Object.fromEntries(campaignSteps.map(flag => [flag, 0])),
      campaignApplied: 0, noHardship: 0, chainActive: 0, motherOrGrave: 0,
    },
    missedTreatment: 0,
    heldFund: new Map(),
    maxRomeFund: 0, peakParty: 0, romeTargetReached: 0,
    search: Object.fromEntries(POSTS.map(post => [post, 0])),
    unpaid: { any: 0, rent: 0, bread: 0, oil: 0, doctor: 0 },
    falls: { total: 0, numeric: 0, remaining: 0, offered: 0, numericOffered: 0 },
    offered: new Map(),
    missionBranches: { now: 0, later: 0, expired: 0 },
    rescuedThenTransferred: 0,
    thirdEdges: 0,
    accepted: new Map(),
    bells: 0,
    outside: 0,
  };
  function increment(histogram, key) {
    histogram.set(key, (histogram.get(key) ?? 0) + 1);
  }
  for (let party = 0; party < games; party++) {
    const state = play(game, styleIndex, party, false, undefined, layout);
    stats.posts[state.post]++;
    stats.phases[state.firstFall]++;
    increment(stats.turns, state.turns);
    increment(stats.visits, state.visits);
    increment(stats.purse, state.purse);
    stats.family[state.illness]++;
    const { family } = state;
    const ledger = stats.ledger;
    for (const flag of ['hungry', 'cold', 'mother_left', 'rent_pledge']) ledger[flag] += Number(family.has(flag));
    ledger.noHardship += Number(state.illness === 'easier'
      && !family.has('hungry') && !family.has('cold') && !family.has('mother_left'));
    ledger.chainActive += Number(prototypeSteps.some(flag => family.has(flag)));
    ledger.motherOrGrave += Number(family.has('mother_left') || family.has('daughter_grave'));
    for (const item of game.ledger.extras) ledger.extras[item.id] += Number(item.setFlags.every(flag => state.flags.has(flag)));
    for (const flag of campaignSteps) ledger.campaign[flag] += Number(state.campaignSteps.has(flag));
    ledger.campaignApplied += Number(campaignSteps.some(flag => family.has(flag)));
    stats.unpaid.any += Number(Object.values(state.unpaid).some(Boolean));
    for (const expense of Object.keys(state.unpaid)) stats.unpaid[expense] += Number(state.unpaid[expense]);
    stats.missedTreatment += Number(state.missedTreatment);
    if (state.post === 'held') increment(stats.heldFund, state.romeFund);
    if (state.peakRomeFund > stats.maxRomeFund) {
      stats.maxRomeFund = state.peakRomeFund;
      stats.peakParty = party;
    }
    stats.romeTargetReached += Number(state.peakRomeFund >= game.romeTarget);
    stats.search[state.post] += Number(state.flags.has('search_' + state.post));
    for (const fall of state.falls) {
      stats.falls.total++;
      stats.falls.numeric += Number(!fall.crisis);
      stats.falls.remaining += Number(fall.remaining > 0);
      if (fall.offer) {
        stats.falls.offered++;
        stats.falls.numericOffered += Number(!fall.crisis);
        increment(stats.offered, fall.offer);
      }
    }
    stats.thirdEdges += Number(state.thirdEdge);
    for (const branch of state.missionBranches) stats.missionBranches[branch]++;
    stats.family.rentDebt += Number(state.rentDebt > 0);
    if (state.loophole) {
      increment(stats.accepted, state.loophole);
      stats.rescuedThenTransferred += Number(state.post !== 'held');
    }
    stats.bells += state.bells;
    const allowed = state.firstFall === 1
      ? state.visits >= 13 && state.visits <= 14
      : state.visits >= 15 && state.visits <= 20;
    stats.outside += Number(!allowed);
    assert.ok(state.post !== 'held' || state.loophole, 'Путь held без принятой лазейки');
  }
  return stats;
}

function number(value, digits = 2) {
  return value.toFixed(digits).replace('.', ',');
}

function percent(count) {
  return `${number(100 * count / GAMES)}%`;
}

function rate(part, total) {
  return total ? `${number(100 * part / total)}%` : '—';
}

function distribution(histogram, total = GAMES) {
  const values = [...histogram.keys()];
  const weighted = [...histogram].reduce((sum, [n, count]) => sum + n * count, 0);
  return [number(weighted / total), Math.min(...values), Math.max(...values)];
}

function table(headers, rows) {
  const line = cells => `| ${cells.join(' | ')} |`;
  return [line(headers), line(headers.map(() => '---')), ...rows.map(line)].join('\n');
}

function statsTables(stats) {
  const byStyle = columns => stats.map((row, i) => [STYLES[i].name, ...columns(row)]);
  return [
    '### Концовки и первый край',
    table(['Стиль', ...POSTS, 'Смена 1', 'Смена 2', 'Кризис'], byStyle(row => [
      ...POSTS.map(post => percent(row.posts[post])),
      ...[1, 2, 0].map(phase => percent(row.phases[phase])),
    ])),
    '### Падения и предложения лазеек',
    table([
      'Стиль', 'Падений, включая кризис', 'Остался ход', 'Предложена лазейка',
      'Числовых падений', 'Остался ход без кризиса', 'Предложена лазейка без кризиса',
      'Спасся, затем переведён',
    ], [
      ...byStyle(fallColumns),
      ['Все стили', ...fallColumns(totals(stats))],
    ]),
    '### Длина партии, кошелёк и приказы',
    table([
      'Стиль', 'Ходы: среднее / мин. / макс.', 'Вне диапазона', '20 ходов',
      'Денарии: среднее / мин. / макс.', 'Звонков за партию', 'Край в смене 3',
      'Приказы сразу / позже / просрочены',
    ], byStyle(row => [
      distribution(row.turns).join(' / '), percent(row.outside), percent(row.turns.get(20) ?? 0),
      distribution(row.purse).join(' / '), number(row.bells / GAMES), percent(row.thirdEdges),
      Object.values(row.missionBranches).map(count =>
        rate(count, Object.values(row.missionBranches).reduce((sum, value) => sum + value, 0))).join(' / '),
    ])),
    '### Расходы и статусы в доме 3',
    table([
      'Стиль', 'Не оплачено ≥1', 'Жильё', 'Хлеб / голодны', 'Масло / холодно', 'Лекарь',
      'Легче', 'Больна', 'Хуже', 'Тяжело', 'Долг хозяину',
    ], byStyle(row => [
      ...Object.values(row.unpaid).map(percent), ...Object.values(row.family).map(percent),
    ])),
  ].join('\n\n');
}

function fallColumns({ falls, rescuedThenTransferred, accepted }) {
  return [
    falls.total, rate(falls.remaining, falls.total), rate(falls.offered, falls.total),
    falls.numeric, rate(falls.remaining, falls.numeric), rate(falls.numericOffered, falls.numeric),
    rate(rescuedThenTransferred, [...accepted.values()].reduce((sum, count) => sum + count, 0)),
  ];
}

function totals(stats) {
  const combined = {
    falls: Object.fromEntries(Object.keys(stats[0].falls).map(key =>
      [key, stats.reduce((sum, row) => sum + row.falls[key], 0)])),
    rescuedThenTransferred: stats.reduce((sum, row) => sum + row.rescuedThenTransferred, 0),
    accepted: new Map(),
  };
  for (const row of stats) {
    for (const [id, count] of row.accepted) {
      combined.accepted.set(id, (combined.accepted.get(id) ?? 0) + count);
    }
  }
  return combined;
}

function loopholeTable(game, stats) {
  const all = [...game.scaleLoopholes.flat(), game.crisisLoophole];
  return table(['Лазейка', ...STYLES.map(style => style.name)],
    all.map(({ id }) => [`\`${id}\``, ...stats.map(row =>
      [row.offered, row.accepted].map(counts => percent(counts.get(id) ?? 0)).join(' / '))]));
}

function pickRoutes(game) {
  const routes = new Map();
  const keys = [...POSTS, 'loophole', 'expiry', 'secondFall'];
  for (let party = 0; routes.size < keys.length && party < GAMES; party++) {
    const state = play(game, 4, party, true);
    const crisis = state.trace.some(item => item.event === game.crisis.id);
    const expired = state.flags.has('expired_A') || state.flags.has('expired_B');
    const routeKeys = [];
    if (state.flags.has('search_' + state.post)
        && (state.post === 'held' ? crisis : !state.loophole && !expired && state.firstFall !== 1)) {
      routeKeys.push(state.post);
    }
    if (state.loophole && !crisis && state.post === 'held' && !expired) routeKeys.push('loophole');
    if (expired && state.post !== 'held' && state.firstFall !== 1) routeKeys.push('expiry');
    if (state.loophole?.endsWith('_dirt') && state.post !== 'held') routeKeys.push('secondFall');
    for (const key of routeKeys) {
      if (routes.has(key) || [...routes.values()].some(route => route.party === party)) continue;
      routes.set(key, { party, state });
    }
  }
  assert.deepEqual(keys.filter(key => !routes.has(key)), []);
  return keys.map(key => ({ key, ...routes.get(key) }));
}

const BRANCHES = { now: 'сразу', later: 'отложить и отправить после одной карточки', expired: 'просрочить' };
const ROUTE_LABELS = {
  toll: 'Мытарь', gate: 'Начальник караула', temple: 'Посредник при Храме',
  market: 'Надзиратель рынка', held: 'Удержался через кризис',
  loophole: 'Лазейка после числового края', expiry: 'Просрочка приказа',
  secondFall: 'Шантаж и повторный край',
};

function routeLines(game, state) {
  const lines = [];
  for (const shift of [1, 2, 3]) {
    const moments = state.trace.filter(item => item.shift === shift);
    if (!moments.length) continue;
    const steps = [];
    for (const item of moments) {
      if (item.card) steps.push(`\`${item.card}\` ${item.side === 'right' ? '→' : '←'}`);
      if (item.mission) steps.push(`[приказ ${item.mission} — ${BRANCHES[item.branch]}]`);
      if (item.sent) steps.push(`[назначить ${item.team.join(' + ')}]`);
      if (/^(cause_|crisis_|dep_mission_)/.test(item.event ?? '')) steps.push(`[\`${item.event}\`]`);
    }
    if (steps.length) lines.push(`- Смена ${shift} · ${steps.join(' · ')}.`);
  }
  const homes = state.trace.filter(item => item.home).map(item => {
    const status = ILLNESS[item.illness];
    const names = { rent: 'жильё', bread: 'хлеб', oil: 'масло', doctor: 'лекарь' };
    return `дом ${item.home.at(-1)} · запас ${item.romeFund} ден. · ${status}${item.unpaid.length
      ? ' · неоплачено ' + item.unpaid.map(expense => names[expense]).join(', ') : ''}`;
  });
  lines.push(`- Ведомости · ${homes.join(' → ')}.`);
  const search = state.trace.find(item => item.card
    && game.byId.get(item.card)[item.side].setFlags.includes('search_' + state.post));
  if (search) {
    const ending = game.byId.get(`ending_${state.post}`).fatherLetter.inserts.find(entry => entry.when.includes('search_' + state.post));
    lines.push(`- Поиск · «${search.outcome}» В письме отца · «${ending?.text ?? '—'}»`);
  }
  const price = [...state.flags].find(flag => /^(scapegoat|called_debt|bribe|blackmail)_/.test(flag));
  if (price) {
    const when = `flag:${price}`;
    const home = game.byId.get('home_3').lineEvents.find(entry => entry.when === when);
    const letter = game.byId.get(`ending_${state.post}`).letter.inserts.find(entry => entry.when === when);
    if (home) lines.push(`- Цена лазейки в доме 3 · «${home.lines.map(line => fill(line, state)).join(' ')}»`);
    if (letter) lines.push(`- В письме · «${letter.text}»`);
  }
  return lines.join('\n');
}

function routesReport(game) {
  return pickRoutes(game).map(({ key, party, state }, i) => [
    `### ${i + 1}. ${ROUTE_LABELS[key]}`,
    `Партия \`${party + 1}\`. Итог \`${state.post}\`, ${state.turns} свайпов.`,
    routeLines(game, state),
  ].join('\n\n')).join('\n\n');
}

const MODEL = `## Как считалась партия

- Все шкалы начинают с 50, кошелёк с 40 денариев. Основные карты идут по порядку. Запасные остаются в резерве. В таблице концовок указан первый край.
- Ветки приказа имеют веса 60/25/15%: отправить сразу, отложить и отправить после одной карточки, просрочить. Рейтинги и черты агентов взяты из v4. У случайного стиля все свободные составы равновероятны, остальные берут состав с наибольшим рейтингом. Отчёт складывается с эффектами следующего свайпа.
- Третье замечание за смену даёт −10 Начальству. При числовом крае порядок шкал: Начальство, Храм, Народ, Казна. Звонок приходит один раз на шкалу за смену.
- Приоритет лазеек: долг, шантаж, подкуп за 60, подстава. Если приоритетная лазейка повторит соседний тип карточки, её проверяют снова в следующем слоте. Агента проверяют до завершения приказа. Согласие возвращает шкалу к 20 или 80. После второго края следует перевод. Первый край в смене 1 пропускает месяц службы в смене 2. При переводе шкалы сбрасываются к 50 с поправкой пата. Край на нижней должности учитывается отдельно.
- Если числового края не было, кризис использует ближайшую к краю шкалу. Сюжетная лазейка идёт после основной колоды. Симулятор предлагает первого свободного агента. Отказ с последующим патом даёт 20 свайпов. Кризис включён в общие колонки падений, рядом показаны числовые края.
- Жалованье за месяц службы: заместитель 100, караул 40, Храм 35, рынок 30, застава 25. Цены ведомости идут из JSON. В доме 2 быт оплачивается по уровню прожитого месяца, лечение по новой должности. При раннем переводе выставляются переезд, первый счёт лекаря и возможный долг за жильё. Жильё и его долг обязательны. При нехватке денег семья вносит доступную часть, остаток переходит в следующий расчёт.
- В доме 1 появляется диагноз и цель «Рим» (600). Свободный остаток после ведомости попадает в копилку. В течение смены сначала расходуется свежая выручка, затем отложенное. При переводе запас идёт на лечение. Концовка показывает остаток и сумму, перенесённую из копилки «Рим». Если служебные расходы или обязательный переезд превышают доступную наличность, следующие поступления покрывают недостающую сумму. Наличность остаётся неотрицательной.
- Первый счёт за лечение выставляется в доме 2. Два оплаченных месяца без незащищённого холода дают «легче». Один пропуск лечения даёт «хуже», два подряд дают «тяжело». Если быт за месяц не начислялся, счётчики пропусков хлеба и масла сохраняются. При покупке одеяла первый пропуск масла сохраняет статус «холодно», но прерывает цепочку вреда от холода и позволяет засчитать оплаченное лечение. В графе неоплаченных статей учитывается дом 3. Отдельная цель щедрого стиля учитывает оба счёта за лечение.
- В пяти колодах поиск стоит шкалы. Установленный флаг поиска добавляет в концовку известие о Галилее. Мысли дома 2 и 3 не меняют шкалы, кошелёк и результат лечения.
`;

function ledgerReport(game, stats, layouts) {
  const extras = game.ledger.extras;
  const names = new Map([...game.ledger.items, ...extras].map(item => [item.id, item.label]));
  const campaign = Object.values(game.ledger.chains).flat().filter(step => step.campaign);
  const fund = row => row.heldFund.size ? distribution(row.heldFund, row.posts.held) : ['—', 0, '—'];
  const columns = ['Легче', 'Больна', 'Хуже', 'Тяжело', 'Голодны', 'Холодно', 'Мать уехала',
    'Долг', 'Залог', ...extras.map(item => `Дом ${item.home} · ${item.label}`), 'Рим · среднее / максимум'];
  const ledgerRow = row => {
    const { family, ledger } = row;
    const [mean, , max] = fund(row);
    const counts = [family.easier, family.sick, family.worse, family.grave, ledger.hungry, ledger.cold,
      ledger.mother_left, family.rentDebt, ledger.rent_pledge, ...extras.map(item => ledger.extras[item.id])];
    return [...counts.map(percent), row.heldFund.size ? `${mean} / ${max}` : '—'];
  };
  const combined = totals(stats).falls;
  const baseline = [22, 20, 17, 26, 15, 89, 78];
  const paths = [...POSTS.map(post => 100 * stats[4].posts[post] / GAMES),
    100 * combined.remaining / combined.total, 100 * combined.offered / combined.total];
  const deltas = paths.map((value, i) => value - baseline[i]);
  const status = yes => yes ? 'Выполнено' : 'Не выполнено';
  const each = counts => counts.map(percent).join(' / ');
  const healthy = layouts.map(row => row.ledger.noHardship);
  const chain = layouts.map(row => row.ledger.chainActive);
  const serious = layouts.map(row => row.ledger.motherOrGrave);
  const runs = new Set([...stats, ...layouts]);
  const campaignApplied = [...runs].reduce((count, row) => count + row.ledger.campaignApplied, 0);
  const [originalMean, , originalMax] = fund(layouts[0]);
  const [romeMean, , romeMax] = fund(layouts[2]);
  const compareFund = row => [...row.heldFund].reduce((sum, [value, count]) => sum + value * count, 0) / row.posts.held;
  const romeReached = layouts[2].romeTargetReached;
  const choices = [
    [1, state => state.trace.some(home => home.home === 'home_3' && home.checked.includes('doctor')
      && (home.unpaid.includes('bread') || home.unpaid.includes('oil')))],
    [2, null],
    [3, state => state.trace.some(home => home.protectedCold && home.checked.includes('doctor'))],
  ];
  const traces = choices.map(([layout, matches]) => {
    let party = matches ? 0 : layouts[layout].peakParty;
    let state = play(game, 4, party, true, undefined, layout);
    while (matches && !matches(state) && party + 1 < GAMES) state = play(game, 4, ++party, true, undefined, layout);
    assert.ok(!matches || matches(state), `Нет трассы для раскладки «${LAYOUTS[layout]}»`);
    return [
      `#### ${LAYOUTS[layout]}`,
      `Партия \`${party + 1}\`, путь \`${state.post}\`, ${state.turns} свайпов.`,
      routeLines(game, state),
      ...state.trace.filter(item => item.home).map(home => {
        const toggles = home.optional.map(([id, amount]) => `${home.checked.includes(id) ? '☑' : '☐'} ${names.get(id)} — ${amount}`);
        const rent = home.rent.due ? `жильё ${home.rent.paid} из ${home.rent.due}${home.rent.arrears ? ` (долг с прошлого расчёта ${home.rent.arrears})` : ''}` : 'жильё не выставлено';
        const lines = home.lines.filter(line => !line.startsWith('Ведомость.')).map(line => `  - «${line}»`).join('\n');
        return `- Дом ${home.home.at(-1)} · жалованье ${home.salary} · ${rent}${home.moveCost ? ` · обязательный переезд ${home.moveCost}` : ''} · ${toggles.join(' · ')} · остаток ${home.romeFund}${home.protectedCold ? ' · одеяло сработало' : ''}.\n${lines}`;
      }),
    ].join('\n\n');
  });
  return [
    '## Ведомость',
    'В каждой группе 100 000 партий. В строках стилей использованы их раскладки по умолчанию. Для сравнения четырёх раскладок повторены те же случайные свайпы, решения по приказам и броски лазеек. Состав предложений может измениться, когда остаток кошелька влияет на доступность подкупа.',
    '«Всё по порядку» отмечает все доступные строки, включая разовую. При нехватке денег разовая снимается первой. «Лечение первым» по очереди проверяет лекаря, хлеб, масло и разовую. «Рим любой ценой» пропускает необязательные траты у заместителя, а после перевода оплачивает лекаря, хлеб и масло в этом порядке. «Случайная» отмечает обычные статьи с вероятностью 70%, разовую с вероятностью 40%, затем снимает лишнее по порядку ведомости.',
    '### Стили и их раскладки',
    table(['Стиль', 'Раскладка', ...columns], stats.map((row, i) =>
      [STYLES[i].name, LAYOUTS[STYLES[i].layout], ...ledgerRow(row)])),
    '### Случайные свайпы × четыре раскладки',
    table(['Раскладка', ...columns], layouts.map((row, i) => [LAYOUTS[i], ...ledgerRow(row)])),
    'Семейные статусы сняты после дома 3. Разовые покупки учтены за всю партию. Суммы в денариях приведены по кошельку после дома 3 среди партий «Удержался».',
    '### Цели ведомости из §3.10',
    'Доли в строках 2–4 и 6 идут в порядке таблицы четырёх раскладок. Для шагов 1–2 учитываются статусы, действующие после дома 3. В цели 1 пути сравниваются по случайному стилю с его раскладкой, показатели падений считаются по всем пяти стилям, как в старой сводке.',
    table(['Цель', 'Проверка', 'Итог'], [
      [1, 'Застава / ворота / Храм / рынок / «Удержался» / после падения остался ход / предложена лазейка. '
        + `Итог v5: ${baseline.join(' / ')}%. Прогон: ${paths.map(value => number(value) + '%').join(' / ')}. `
        + `Сдвиг в п. п.: ${deltas.map(value => (value > 0 ? '+' : '') + number(value)).join(' / ')} при допуске 3 п. п.`,
      status(deltas.every(value => Math.abs(value) <= 3))],
      [2, `Легче, сыты, в тепле и мать жены дома одновременно: ${each(healthy)} при потолке 35%.`,
        status(Math.max(...healthy) <= 0.35 * GAMES)],
      [3, `Хотя бы один действующий шаг 1 или 2: ${each(chain)} при пороге 30% у каждой раскладки.`,
        status(Math.min(...chain) >= 0.30 * GAMES)],
      [4, `Мать уехала или дочери тяжело: ${each(serious)} при пороге 5% хотя бы у одной. Шаг 3 применён в ${campaignApplied} партиях (${rate(campaignApplied, GAMES * runs.size)}).`,
        status(Math.max(...serious) >= 0.05 * GAMES && campaignApplied === 0)],
      [5, `У «Удержался» среднее / максимум «Рим любой ценой» — ${romeMean} / ${romeMax} ден., «Всё по порядку» — ${originalMean} / ${originalMax} ден. Цель ${game.romeTarget} достигнута в ${romeReached} из ${GAMES} партий с «Рим любой ценой».`,
        status(compareFund(layouts[2]) > compareFund(layouts[0]) && romeMax > originalMax && romeReached === 0)],
      [6, extras.map(item => `Дом ${item.home}: ${each(layouts.map(row => row.ledger.extras[item.id]))}`).join('. ') + '.',
        status(layouts.every((row, i) => i === 2 || extras.every(item => row.ledger.extras[item.id] > 0)))],
    ]),
    'Счётчики шага 3 показывают, в скольких партиях серия дошла до порога кампании. Эти последствия в прототипе не применяются.',
    table(['Раскладка', ...campaign.map(step => `\`${step.set}\``)], layouts.map((row, i) =>
      [LAYOUTS[i], ...campaign.map(step => percent(row.ledger.campaign[step.set]))])),
    '### Три партии с ведомостью',
    '☑ означает оплаченный выбор, ☐ снятую или пустую галочку. В трассах приведены строки героя после расчёта. Для воспроизведения через модуль вызовите `play(loadGame(), 4, номерПартии - 1, true, undefined, раскладка)`, где раскладка 1 — «Лечение первым», 2 — «Рим любой ценой», 3 — «Случайная».',
    ...traces,
  ].join('\n\n');
}

function makeReport(game, stats, layouts) {
  const random = stats[4];
  const combined = totals(stats);
  const maxEarly = Math.max(...stats.map(row => row.phases[1]));
  const represented = POSTS.slice(0, 4).every(post => stats.slice(0, 4).some(row => row.posts[post] > 0));
  const outside = stats.reduce((sum, row) => sum + row.outside, 0);
  const heldValues = [...stats[1].heldFund.keys()];
  const fundRate = value => number(100 * value / game.romeTarget) + '%';
  const hardFundSpan = [...new Set([Math.min(...heldValues), Math.max(...heldValues)])].map(fundRate).join(' – ');
  const maxFund = Math.max(...stats.map(row => row.maxRomeFund));
  return [
    '# Баланс прототипа v6',
    `800 000 партий, по ${GAMES.toLocaleString('ru-RU')} на каждый из пяти стилей и ещё три раскладки со случайными свайпами. Seed \`0x${SEED.toString(16)}\`. Команда \`node sim.mjs\` читает три текущих файла JSON и выводит этот расчёт.`,
    '## Цели баланса',
    table(['Критерий', 'Итог', 'Цель'], [
      ['Четыре должности среди целевых стилей', represented ? 'Все четыре' : 'Есть пропуски', 'Все четыре'],
      ['Случайный игрок, мытарь / караул / Храм / рынок', POSTS.slice(0, 4)
        .map(post => percent(random.posts[post])).join(' / '), '15–35% каждая'],
      ['Случайный игрок, «Удержался»', percent(random.posts.held), '5–15%'],
      ['Жёсткий стиль, «Удержался»', percent(stats[1].posts.held), 'Заметная доля'],
      ['После падения остался ход, с кризисом', rate(combined.falls.remaining, combined.falls.total), '≥50%'],
      ['После падения предложена лазейка, с кризисом', rate(combined.falls.offered, combined.falls.total), '≥40%'],
      ['Щедрый / случайный с неоплаченным расходом в доме 3', [stats[0], random]
        .map(row => percent(row.unpaid.any)).join(' / '), '≥40% каждый'],
      ['Щедрый, хотя бы одна пропущенная оплата лечения к дому 3', percent(stats[0].missedTreatment), '100%'],
      ['Случайный, лечение в доме 3 оплачено', percent(GAMES - random.unpaid.doctor), '40–70%'],
      ['Жёсткий, Рим в доме 3 у «Удержался»', hardFundSpan, '50–90%'],
      ['Наибольшая копилка по всем стилям и домам до перевода', `${maxFund} ден. · ${fundRate(maxFund)}`, '<100%'],
      ['Пути с доступным поиском', POSTS.filter(post => game.posts[post].some(card =>
        [card.left, card.right].some(option => option.setFlags.includes('search_' + post)))).length, '5'],
      ['Первое падение в смене 1, максимум среди стилей', percent(maxEarly), '≤30%'],
      ['Партий вне диапазона свайпов', outside, '0'],
    ]),
    '## Итоговые таблицы',
    statsTables(stats),
    '### Поиск у случайного игрока',
    table(['Путь', 'Партий', 'Выбран поиск', 'Доля по пути'], POSTS.map(post =>
      [post, random.posts[post], random.search[post], rate(random.search[post], random.posts[post])])),
    '### Лазейки по карточкам',
    'В каждой ячейке показаны доли от всех партий стиля. Слева предложение, справа согласие.',
    loopholeTable(game, stats),
    MODEL.trimEnd(),
    '## Ручная проверка',
    'Стрелки обозначают свайп. В квадратных скобках показаны действия и события вне счётчика ходов. Для воспроизведения из папки \`v5\` выполните \`node sim.mjs --replay НОМЕР\`. В кризисной лазейке выбирайте Прискуса.',
    routesReport(game),
    ledgerReport(game, stats, layouts),
  ].join('\n\n') + '\n';
}

function main() {
  const game = loadGame();
  const args = process.argv.slice(2);
  if (args[0] === '--replay') {
    const party = Number(args[1]);
    assert.ok(args.length === 2 && Number.isInteger(party) && party >= 1 && party <= GAMES,
      `Нужен номер партии от 1 до ${GAMES}`);
    const state = play(game, 4, party - 1, true);
    console.log(`Партия ${party} · ${state.post} · ${state.turns} свайпов`);
    console.log(routeLines(game, state));
    console.log('\nДело с именем');
    for (const line of [...state.ending.lines, ...state.ending.letter, ...state.ending.father, state.ending.family]) console.log(line);
    return;
  }
  assert.equal(args.length, 0, 'Запуск: node sim.mjs [--replay НОМЕР]');
  const stats = STYLES.map((_, index) => summarize(game, index));
  const layouts = LAYOUTS.map((_, layout) => layout === STYLES[4].layout ? stats[4] : summarize(game, 4, GAMES, layout));
  console.log(makeReport(game, stats, layouts).trimEnd());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
