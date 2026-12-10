// «Слон в претории» v6 — формат «Игровой режим» (bsa.game).
// Собирается командой `node formats/game/build.mjs` из этого файла и narrative/v6/*.json.
// Движок — пошаговый перенос play() из narrative/v6/sim.mjs: решения бросков заменены действиями игрока.
// Контракт экрана — formats/game/ENGINE.md.
(function (BSA) {
  'use strict';
  const DATA = /*@DATA*/null;
  const id = 'bsa.game', open = 'page:game';

  const SCALES = ['boss', 'temple', 'people', 'treasury'];
  const SCALE_LABELS = ['Начальство', 'Храм', 'Народ', 'Казна'];
  const POSTS = ['toll', 'gate', 'temple', 'market', 'held'];
  const PAY = { deputy: 100, toll: 25, gate: 40, temple: 35, market: 30, held: 100 };
  const AGENTS = ['Прискус', 'Фабий', 'Парвус', 'Феликс'];
  const RATINGS = [290, 180, 160, 40];
  const POST_LABEL = { deputy: 'Заместитель префекта', held: 'Заместитель префекта', toll: 'Мытарь',
    gate: 'Начальник караула', temple: 'Посредник при Храме', market: 'Надзиратель рынка' };
  const DESK = { deputy: 'praetorium', held: 'praetorium', gate: 'gate', toll: 'toll', temple: 'temple', market: 'market' };
  const RULE_BREAKS = { dep1_premium: 'right', dep2_avdiy: 'right', dep2_paid_letters: 'left', toll3_tariff: 'left',
    gate3_register: 'right', gate3_night: 'left', temple3_signatures: 'right', market3_weights: 'left',
    held3_pilate_letter: 'right', held3_cana: 'right', held3_bethesda: 'right' };
  const HERO = 'Агафон';
  // Подсказки к шкалам (нажатие на шкалу); данные v7 могут заменить
  const SCALE_HELP = {
    boss: 'Начальство — Пилат и Рим. Пусто — снимут с должности. Через край — станешь чужой цепной собакой.',
    temple: 'Храм — священники и их люди. Пусто — проклянут и поднимут толпу. Через край — Храм станет твоим хозяином.',
    people: 'Народ — улица, рынок, просители. Пусто — бунт. Через край — Рим решит, что ты мутишь толпу.',
    treasury: 'Казна — деньги провинции. Пусто — нечем платить страже. Через край — грабишь людей, и это заметят.' };

  // Портреты и цвет стороны говорящего (как на холсте ui/canvas, mk_v5/mk_v6/mk_desks).
  const A = 'formats/game/assets/';
  const PORTRAIT = { 'Нумерий': 'numeriy', 'Бравус': 'bravus', 'Авдий': 'avdiy', 'Луций': 'lucius', 'Квинт': 'quintus',
    'Север': 'severus', 'Сабин': 'sabinus', 'Аммон': 'ammon', 'Иона': 'jonah', 'Малх': 'malchus', 'Симеон': 'simeon',
    'Завдей': 'zebedee', 'Фабий': 'ag_fabius', 'Писец': 'pisec', 'Архивный писарь': 'pisec', 'Дежурный караула': 'ag_guard',
    'Гонец Пилата': 'roman', 'Канцелярия префекта': 'roman' };
  const PILATE = 'assets/chars/pontius-pilate.webp';
  const TONE = { 'Казначей': 'treasury', 'Меновщик': 'treasury', 'Весовщик': 'treasury',
    'Центурион': 'army', 'Гонец Бравуса': 'army', 'Стражник Овечьих ворот': 'army', 'Стражник': 'army',
    'Дежурный караула': 'army', 'Начальник соседнего караула': 'army',
    'Посланник Храма': 'temple', 'Посланник': 'temple',
    'Префект': 'boss', 'Письмо префекта': 'boss', 'Трибун': 'boss', 'Откупщик': 'boss', 'Заместитель префекта': 'boss',
    'Канцелярия префекта': 'boss', 'Гонец Пилата': 'boss',
    'Писец': 'own', 'Свой человек': 'own', 'Архивный писарь': 'own', 'Агент': 'own', 'Помощник-счётчик': 'own' };
  function who(sp) {
    if (!sp) return null;
    const key = PORTRAIT[sp.name] || PORTRAIT[sp.role];
    const portrait = sp.name === 'Пилат' ? PILATE : A + (key || 'narod') + '.webp';
    return { role: sp.role, name: sp.name || null, label: sp.name ? sp.role + ' ' + sp.name : sp.role,
      portrait, tone: TONE[sp.role] || 'people' };
  }
  const AGENT_FACE = ['ag_priscus', 'ag_fabius', 'ag_parvus', 'ag_felix'];

  // ---------- данные ----------
  function compile(condition) {
    const alt = condition.split(/\s*\|\s*/);
    if (alt.length > 1) { const t = alt.map(compile); return s => t.some(f => f(s)); }
    const all = condition.split(/\s*&&\s*/);
    if (all.length > 1) { const t = all.map(compile); return s => t.every(f => f(s)); }
    const c = condition;
    if (c === 'default') return () => true;
    if (c === 'crisis') return s => s.flags.has('crisis');
    if (c === '!crisis') return s => !s.flags.has('crisis');
    if (c === 'edge:any') return s => s.thirdEdge;
    if (c.startsWith('edge:')) { const ax = SCALES.indexOf(c.slice(5)); return s => s.pendingFall && s.pendingFall.axis === ax; }
    if (c.startsWith('flag:')) return s => s.flags.has(c.slice(5));
    if (c.startsWith('!flag:')) return s => !s.flags.has(c.slice(6));
    if (c.startsWith('family:')) return s => s.family.has(c.slice(7));
    if (c.startsWith('!family:')) return s => !s.family.has(c.slice(8));
    if (c.startsWith('post:')) return s => s.post === c.slice(5);
    const m = /^(purse|rome_fund)(>=|<)(\d+)$/.exec(c);
    if (m) { const f = m[1] === 'purse' ? 'purse' : 'romeFund', n = +m[3];
      return m[2] === '>=' ? s => s[f] >= n : s => s[f] < n; }
    if (c === 'agent_free:*') return s => AGENTS.some((_, i) => freeAgent(s, i));
    if (c.startsWith('agent_free:')) { const i = AGENTS.indexOf(c.slice(11)); return s => freeAgent(s, i); }
    throw new Error('Неизвестное условие: ' + c);
  }
  let GAME = null;
  function load() {
    if (GAME) return GAME;
    const cards = [...DATA.A.cards, ...DATA.B.cards, ...DATA.C.cards];
    const byId = new Map(cards.map(c => [c.id, c]));
    for (const c of cards) for (const e of [...(c.variants || []), ...(c.lineEvents || []), ...((c.letter || {}).inserts || []),
      ...((c.fatherLetter || {}).inserts || []), ...(c.familyLines || []), ...(c.drawing || [])]) e.matches = compile(e.when);
    const deck = (post, shift) => cards.filter(c => c.post === post && c.shift === shift && c.kind === 'card' && !c.spare && !c.cont)
      .sort((a, b) => a.order - b.order);
    const loopholes = cards.filter(c => c.kind === 'loophole');
    for (const c of loopholes) c.matches = compile(c.requires);
    const crisis = byId.get('crisis_aqueduct');
    const ledger = DATA.C.ledger;
    ledger.items.forEach(item => {
      const [card, field] = item.costByPost ? item.costByPost.split('.') : [];
      item.postCosts = card ? byId.get(card)[field] : null;
      (item.costIf || []).forEach(e => { e.matches = compile(e.when); });
    });
    const records = new Map([...DATA.A.records, ...DATA.B.records, ...DATA.C.records].map(r => [r.id, r]));
    GAME = {
      missions: DATA.A.missions, byId, ledger, records, finale: DATA.C.finale,
      deputy: [deck('deputy', 1), deck('deputy', 2)],
      posts: Object.fromEntries(POSTS.map(p => [p, deck(p, 3)])),
      romeTarget: byId.get('home_1').romeTarget, crisis,
      crisisLoophole: loopholes.find(c => c.id === crisis.dispatch.loopholeCard),
      scaleLoopholes: SCALES.map(sc => loopholes.filter(c => c.requires.startsWith('edge:' + sc + ' ')).sort((a, b) => a.order - b.order)),
      bells: SCALES.map(sc => [byId.get('notice_' + sc + '_low'), byId.get('notice_' + sc + '_high')])
    };
    return GAME;
  }

  // ---------- состояние ----------
  function freeAgent(s, i) { return !s.dismissed.has(i) && !(s.mission && s.mission.team && s.mission.team.includes(i)); }
  function newState(G) {
    return { shift: 1, scales: [50, 50, 50, 50], purse: 40, cashShortfall: 0, romeTarget: G.romeTarget, romeFund: 0,
      peakRomeFund: 0, romeTransferred: 0, moveCost: 0, turns: 0, visits: 0, flags: new Set(), family: new Set(),
      notes: new Set(), ratings: RATINGS.slice(), dismissed: new Set(), illness: null, doctorStreak: 0, missedTreatment: false,
      rentDebt: 0, skipped: {}, blanketUsed: false, coldWorsened: false, campaignSteps: new Set(), firstFall: 0, falls: [],
      pendingFall: null, mission: null, loophole: null, bells: 0, thirdEdge: false, post: null, warned: 0, reprimands: 0,
      lastBeat: null, at: 0, deckLen: 0, rule: '', drawing: null, aside: null, money: [], startPurse: 40, met: new Map(), drawings: [], letters: [], lastDelta: [0, 0, 0, 0], patFamilyLine: null, ending: null, unpaid: null };
  }
  function changeMoney(s, d) {
    const b = s.purse - s.cashShortfall + d;
    s.purse = Math.max(0, b); s.cashShortfall = Math.max(0, -b); s.romeFund = Math.min(s.romeFund, s.purse);
  }
  function apply(s, ch, agent) {
    if (ch.effects) for (let i = 0; i < 4; i++) s.scales[i] += ch.effects[i];
    changeMoney(s, ch.purse || 0);
    (ch.setFamily || []).forEach(f => s.family.add(f));
    (ch.notes || []).forEach(n => s.notes.add(n));
    (ch.setFlags || []).forEach(f => {
      const r = agent == null ? f : f.replace('{agent}', AGENTS[agent]);
      s.flags.add(r);
      if (r.startsWith('scapegoat_')) s.dismissed.add(AGENTS.indexOf(r.slice(10)));
    });
  }
  function findEdge(sc) { const ax = sc.findIndex(v => v <= 0 || v >= 100); return ax < 0 ? null : { axis: ax, edge: sc[ax] <= 0 ? 0 : 100 }; }
  function crisisEdge(sc, d) {
    let ax = 0, best = Infinity;
    for (const k of d.tieOrder) { const i = SCALES.indexOf(k), dist = Math.min(sc[i], 100 - sc[i]); if (dist < best) { ax = i; best = dist; } }
    const v = sc[ax]; return { axis: ax, edge: v === 50 ? d.midpointEdge : v < 50 ? 0 : 100 };
  }
  function teamScore(s, team) {
    return team.reduce((sum, i) => {
      const r = s.ratings[i];
      if (i === 0 && team.length > 1) return sum + Math.floor(r / 2);
      if (i === 1) return sum + r + 30;
      if (i === 3) return sum + r + 100;
      return sum + r;
    }, 0);
  }
  function fill(line, values) {
    const sub = t => String(t).replace(/\{(\w+)\}/g, (tok, k) => values[k] != null ? values[k] : tok);
    if (line == null) return null;
    if (typeof line === 'string') return { by: null, text: sub(line) };
    return { by: line.by ? sub(line.by) : null, text: sub(line.text != null ? line.text : line.caption) };
  }
  const vals = (s, extra) => Object.assign({ romeTarget: s.romeTarget, romeFund: s.romeFund, romeTransferred: s.romeTransferred }, extra || {});
  const withAgent = (t, agent) => agent == null || t == null ? t : String(t).split('{agent}').join(AGENTS[agent]);

  // ---------- партия (генератор: yield экран → действие игрока) ----------
  function* play(G, S) {
    function* ask(screen) {
      if (S.aside) { screen.aside = S.aside; S.aside = null; }
      for (;;) {
        const a = yield screen;
        if ((a.t === 'send' || a.t === 'expire') && screen.input !== 'order') {
          if (a.t === 'send') send(a.team, S.at); else expire();
          continue;
        }
        return a;
      }
    }
    function cardScreen(card, agent, extra) {
      const v = (card.variants || []).find(e => e.matches(S));
      const sp = (v && v.speaker) || card.speaker;
      return Object.assign({
        whoRaw: sp, kind: 'card', input: 'swipe', id: card.id, cardKind: card.kind, cont: !!card.cont, beat: card.beat || null,
        prop: card.prop || null, who: who(sp),
        text: withAgent((v && v.text) || card.text, agent), ask: withAgent((v && v.ask) || card.ask, agent),
        quote: card.quote || null,
        left: side(card.left), right: side(card.right),
        tone: card.kind === 'pat' ? 'pat' : card.kind === 'loophole' ? 'loophole' : null
      }, extra || {});
    }
    function side(ch) {
      const hint = SCALES.map((sc, i) => ({ id: sc, size: Math.abs((ch.effects || [])[i] || 0) }))
        .filter(h => h.size).map(h => ({ id: h.id, size: h.size > 5 ? 2 : 1 }));
      return { label: ch.label, hint, money: ch.purse ? (ch.purse > 0 ? 1 : -1) : 0 };
    }
    function money(amount, label, kind) { if (amount) S.money.push({ label, amount, kind: kind || (amount > 0 ? 'in' : 'out'), shift: S.shift }); }
    function meet(sp, at) {
      if (!sp) return; const w = who(sp), key = w.label;
      const m = S.met.get(key) || { who: w, first: S.shift, times: 0, cards: [] };
      m.times++; if (at) m.cards.push(at); S.met.set(key, m);
    }
    function* swipeCard(card, agent) {
      const sc = cardScreen(card, agent);
      let a; do { a = yield* ask(sc); } while (a.t !== 'swipe' || (a.side !== 'left' && a.side !== 'right'));
      const side = a.side, ch = card[side];
      S.turns++;
      if (!card.cont) S.visits++;
      apply(S, ch, agent);
      if (RULE_BREAKS[card.id] === side && ++S.reprimands === 3) S.scales[0] -= 10;
      const sp = sc.who;
      money(ch.purse || 0, (ch.money && ch.money.label) || (sp ? sp.label : 'Решение') + (ch.label ? ' · ' + ch.label : ''));
      if (!card.cont) meet(sc.whoRaw, card.id);
      S.log.push({ card: card.id, side });
      return ch;
    }
    function* followNext(ch) {
      while (ch.next) ch = yield* swipeCard(G.byId.get(ch.next));
      return ch;
    }
    function* tap(screen) {
      screen.input = 'tap'; const nx = { label: screen.next || 'Дальше', hint: [], money: 0 };
      screen.left = screen.left || nx; screen.right = screen.right || nx;
      let a; do { a = yield* ask(screen); } while (a.t !== 'tap' && a.t !== 'swipe');
    }
    function* doc(card, extra) {
      apply(S, card);
      money(card.purse || 0, (card.money && card.money.label) || (card.speaker ? who(card.speaker).label : 'Событие'));
      const lines = (card.lines || []).map(l => fill(l, vals(S)));
      yield* tap(Object.assign({ kind: 'doc', id: card.id, cardKind: card.kind, who: who(card.speaker), lines }, extra || {}));
    }
    function* note(nid) {
      const card = G.byId.get(nid); if (!card) return;
      const post = S.post || 'deputy';
      const d = (card.drawing || []).find(e => e.matches(S)) || {};
      const bringer = (card.bringer || {})[post] || (card.bringer || {}).deputy || null;
      yield* tap({ kind: 'note', id: nid, drawing: { caption: d.caption || '', shows: d.shows || '' },
        by: bringer ? (bringer.name ? bringer.role + ' ' + bringer.name : bringer.role) : null,
        line: (card.line || {})[post] || (card.line || {}).deputy || null });
      S.drawing = { caption: d.caption || '', shows: d.shows || '' };
      S.drawings.push(Object.assign({ shift: S.shift }, S.drawing));
    }
    function* checkBells() {
      for (let i = 0; i < 4; i++) {
        if (S.warned & (1 << i)) continue;
        const [lo, hi] = G.bells[i], v = S.scales[i];
        const bell = v <= lo.threshold ? lo : v >= hi.threshold ? hi : null;
        if (bell) { S.warned |= 1 << i; S.bells++; yield* doc(bell, { tone: 'bell', scale: SCALES[i] }); }
      }
    }
    function send(team, at) {
      const m = S.mission;
      if (!m || m.team || m.result) return;
      m.team = team; m.score = teamScore(S, team);
      const full = m.data.stars * 100;
      m.result = m.score >= full ? 'full' : m.score >= full * 0.6 ? 'partial' : 'fail';
      m.due = at + 1; m.deferred = false;
      if (team.includes(2)) S.scales[3] -= 5;
    }
    function expire() {
      const m = S.mission;
      if (!m || m.team || m.result) return;
      m.result = 'expired'; m.due = m.deadline; m.deferred = false;
    }
    function* openMission(key, at) {
      const data = G.missions[key];
      S.mission = { key, data, opened: at, deadline: at + data.deadlineCards, team: null, result: null, deferred: false };
      let a;
      for (;;) {
        a = yield* ask({ kind: 'order', input: 'order', key, title: data.title, stars: data.stars, slots: data.slots,
          deadlineSec: data.deadlineSec, deadlineCards: data.deadlineCards });
        if (a.t === 'defer') { S.mission.deferred = true; return; }
        if (a.t === 'send' && validTeam(S, a.team)) { send(a.team, at); return; }
        if (a.t === 'expire') { expire(); return; }
      }
    }
    function* finishMission(at) {
      const m = S.mission;
      if (!m || m.due !== at) return;
      const rep = m.data[m.result];
      const d = { full: 10, partial: 0, fail: -10 }[m.result];
      yield* doc(rep, { tone: m.result === 'expired' ? 'expired' : 'report', result: m.result,
        team: (m.team || []).map(i => AGENTS[i]) });
      for (const i of m.team || []) S.ratings[i] = Math.max(0, S.ratings[i] + d);
      S.mission = null;
    }
    function startShift(n, deck, rule) {
      S.shift = n; S.reprimands = 0; S.warned = 0; S.lastBeat = null; S.drawing = null;
      S.deckLen = deck.length; S.rule = rule || ''; S.at = 0;
    }
    const fallId = (p, f) => p + '_' + SCALES[f.axis] + '_' + f.edge;
    function* startFall(edge, remaining, crisis) {
      const fall = Object.assign({}, edge, { remaining, crisis: !!crisis, offer: null });
      S.pendingFall = fall; S.falls.push(fall);
      yield* doc(crisis ? G.crisis : G.byId.get(fallId('cause', fall)), { tone: 'fall', scale: SCALES[fall.axis], edge: fall.edge });
    }
    function* offerLoophole(offer, agent) {
      const fall = S.pendingFall;
      fall.offer = offer.id;
      const ch = yield* swipeCard(offer, agent);
      if (ch !== offer.right) return;
      S.loophole = offer.id;
      S.scales[fall.axis] = fall.edge === 0 ? 20 : 80;
      S.pendingFall = null;
    }
    function* deputyShift(n) {
      const deck = G.deputy[n - 1];
      startShift(n, deck, deck[0].shiftRule);
      for (let i = 0; i < deck.length; i++) {
        const card = deck[i];
        S.at = i;
        const fall = S.pendingFall;
        const avail = fall && !fall.offer && !S.loophole ? G.scaleLoopholes[fall.axis].find(c => c.matches(S)) : null;
        const offer = avail && avail.beat !== S.lastBeat && avail.beat !== (deck[i + 1] || {}).beat ? avail : null;
        yield* finishMission(i);
        if (offer) yield* offerLoophole(offer);
        else {
          const ch = yield* swipeCard(card);
          if (ch.mission) yield* openMission(ch.mission, i);
          yield* followNext(ch);
        }
        if (n === 2 && i === 1) yield* note('note_drawing_1');
        S.lastBeat = (offer || card).beat;
        if (S.mission && S.mission.deferred && S.mission.deadline - 1 === i) expire();
        if (!S.pendingFall) {
          const edge = findEdge(S.scales);
          if (edge) { S.firstFall = S.firstFall || n; yield* startFall(edge, deck.length - i - 1); }
        }
        yield* checkBells();
      }
    }
    function* home(card, salary) {
      const L = G.ledger, n = Number(card.id.slice(-1));
      apply(S, card);
      const moveCost = n === 2 ? S.moveCost : 0;
      if (card.preLines) yield* tap({ kind: 'home', home: n, pre: true, lines: card.preLines.map(l => fill(l, vals(S, { moveCost }))) });
      const tier = L.tier[salary];
      const bills = L.items.filter(it => it.fromHome ? n >= it.fromHome : salary).map(it => {
        const ci = (it.costIf || []).find(e => e.matches(S));
        const price = ci ? ci.cost : it.cost;
        const amount = it.postCosts && it.postCosts[S.post] != null ? it.postCosts[S.post] : (typeof price === 'number' ? price : price[tier]);
        return Object.assign({}, it, { amount });
      });
      const rent = bills.find(it => it.locked);
      const doctor = bills.find(it => it.id === 'doctor');
      const doctorCost = doctor ? doctor.amount : 0;
      const extra = L.extras.find(it => it.home === n);
      const purseBefore = S.purse;
      const shiftMoney = S.money.slice();
      changeMoney(S, PAY[salary] || 0);
      changeMoney(S, -moveCost);
      if (moveCost) S.romeTransferred = S.romeFund;
      const prior = S.rentDebt, rentDue = prior + (rent ? rent.amount : 0), rentPaid = Math.min(S.purse, rentDue);
      changeMoney(S, -rentPaid);
      S.rentDebt = rentDue - rentPaid;
      const available = bills.filter(it => !it.locked);
      const optional = new Map(available.map(it => [it.id, it.amount]));
      if (extra) optional.set(extra.id, extra.cost);
      const budget = S.purse;
      const items = [...optional].map(([iid, amount]) => {
        const it = available.find(x => x.id === iid) || extra;
        return { id: iid, label: it.label, amount, extra: !!(extra && iid === extra.id) };
      });
      let a;
      do {
        a = yield* ask({ kind: 'ledger', input: 'ledger', home: n, rows: L.rows, purse: purseBefore,
          salary: PAY[salary] || 0, move: moveCost,
          rent: rent || prior ? { label: rent ? rent.label : L.items.find(x => x.locked).label, due: rentDue, paid: rentPaid, debt: prior } : null,
          items, budget, shiftMoney, start: S.startPurse, short: S.cashShortfall, uncheckOrder: [extra && extra.id, ...L.defaults.uncheckOrder].filter(Boolean) });
      } while (a.t !== 'ledger' || !Array.isArray(a.checked));
      const selected = new Set(a.checked.filter(x => optional.has(x)));
      let total = [...selected].reduce((t, x) => t + optional.get(x), 0);
      for (const x of [extra && extra.id, ...L.defaults.uncheckOrder]) {
        if (total <= S.purse) break;
        if (x && selected.delete(x)) total -= optional.get(x);
      }
      changeMoney(S, -total);
      S.money = []; S.startPurse = S.purse;
      if (extra && selected.has(extra.id)) extra.setFlags.forEach(f => S.flags.add(f));
      S.unpaid = { rent: S.rentDebt > 0, bread: false, oil: false, doctor: false };
      for (const it of available) S.unpaid[it.id] = !selected.has(it.id);
      const protectedCold = S.unpaid.oil && S.flags.has('ledger_blanket') && !S.blanketUsed;
      if (protectedCold) S.blanketUsed = true;
      let worse = false;
      for (const it of bills) {
        const [first, ...later] = L.chains[it.chain];
        if (!S.unpaid[it.id]) { S.skipped[it.chain] = 0; if (first.set !== 'daughter_worse') S.family.delete(first.set); continue; }
        const skips = S.skipped[it.chain] = it.id === 'oil' && protectedCold ? 0 : (S.skipped[it.chain] || 0) + 1;
        for (const step of [first, ...later.slice(0, Math.max(0, skips - 1))]) {
          if (step.campaign) S.campaignSteps.add(step.set);
          else if (step.set === 'daughter_worse') { if (it.id === 'oil') S.coldWorsened = true; else worse = true; }
          else S.family.add(step.set);
        }
      }
      if (!rent && prior && !S.rentDebt) { S.skipped.rent = 0; S.family.delete(L.chains.rent[0].set); }
      if (optional.has('doctor')) {
        S.missedTreatment = S.missedTreatment || S.unpaid.doctor;
        S.doctorStreak = S.unpaid.doctor || (S.unpaid.oil && !protectedCold) ? 0 : S.doctorStreak + 1;
        S.family.delete('doctor_paid'); S.family.delete('doctor_unpaid');
        S.family.add(S.unpaid.doctor ? 'doctor_unpaid' : 'doctor_paid');
      }
      if (S.family.has('daughter_grave')) S.illness = 'grave';
      else if (worse || S.coldWorsened) S.illness = 'worse';
      else S.illness = S.doctorStreak >= 2 ? 'easier' : 'sick';
      ['cough', 'easier', 'sick', 'worse', 'grave'].forEach(st => S.family.delete('daughter_' + st));
      S.family.add('daughter_' + S.illness);
      S.romeFund = S.purse;
      if (S.post == null || S.post === 'held') S.peakRomeFund = Math.max(S.peakRomeFund, S.romeFund);
      S.log.push({ home: card.id, checked: [...selected] });
      // После печати «Выдано»: слова семьи и документы.
      const v = vals(S, { moveCost, doctorCost });
      const lines = [(card.routeLines || {})[S.post], card.patFamilyLine ? S.patFamilyLine : null, ...(card.lines || []),
        ...(card.lineEvents || []).filter(e => e.matches(S)).flatMap(e => e.lines)].filter(Boolean).map(l => fill(l, v));
      yield* tap({ kind: 'home', home: n, stamped: true, paid: [...selected], left: S.purse, illness: S.illness, lines });
      if (card.fatherLetter) {
        const f = card.fatherLetter;
        const lt = { kind: 'letter', hand: 'father', from: f.from || 'Отец Досифей', lines: (f.lines || []).map(l => fill(l, v).text),
          quote: f.quote || null, close: f.close || null };
        S.letters.push(Object.assign({ shift: S.shift }, lt));
        yield* tap(lt);
      }
    }
    function* finishDeputy() {
      if (!S.firstFall) {
        yield* startFall(crisisEdge(S.scales, G.crisis.dispatch), 0, true);
        const offer = G.crisisLoophole;
        if (offer.matches(S)) yield* offerLoophole(offer, AGENTS.findIndex((_, i) => freeAgent(S, i)));
      }
      if (!S.pendingFall) return 'held';
      const pat = G.byId.get(fallId('pat', S.pendingFall));
      const ch = yield* swipeCard(pat);
      S.patFamilyLine = ch.familyLine || null;
      S.scales = SCALE_LABELS.map(l => 50 + ((ch.carry || {})[l] || 0));
      const transfer = G.byId.get('transfer_' + pat.transferTo);
      S.moveCost = G.ledger.move;
      yield* doc(Object.assign({}, transfer, { purse: 0 }), { tone: 'transfer', to: pat.transferTo });
      const cut = G.byId.get(transfer.cutscene);
      apply(S, cut);
      const b = transfer.bindings;
      yield* tap({ kind: 'cutscene', id: cut.id, panels: cut.panels.map(p => ({ by: p.by ? fill(p.by, b).text : null,
        text: fill(p.caption, b).text, shows: fill(p.shows, b).text })) });
      return pat.transferTo;
    }
    function* thirdShift(post) {
      const deck = G.posts[post];
      startShift(3, deck, deck[0].shiftRule);
      for (let i = 0; i < deck.length; i++) {
        S.at = i;
        yield* followNext(yield* swipeCard(deck[i]));
        if (i === 2) yield* note('note_drawing_2');
        yield* checkBells();
        if (S.thirdEdge || !findEdge(S.scales)) continue;
        S.thirdEdge = true;
        if (post !== 'held') yield* doc(G.byId.get('cause_lower_' + post), { tone: 'fall' });
      }
    }
    function* ending(card) {
      apply(S, card);
      const pick = (ins, max) => ins.filter(x => x.matches(S)).slice(0, max).map(x => x.text);
      const fam = (card.familyLines || []).find(e => e.matches(S));
      const v = vals(S);
      S.ending = {
        lines: [...(card.lines || []), ...(card.lineEvents || []).filter(e => e.matches(S)).flatMap(e => e.lines)].map(l => fill(l, v)),
        letter: [card.letter.base, ...pick(card.letter.inserts, card.letter.maxInserts)],
        father: [...card.fatherLetter.base, ...pick(card.fatherLetter.inserts, card.fatherLetter.maxInserts || 3), card.fatherLetter.close].filter(Boolean),
        family: fam ? fill(fam, v) : null
      };
      yield* tap({ kind: 'doc', id: card.id, cardKind: 'ending', tone: 'name', title: card.title, caseTitle: card.caseTitle,
        ref: card.ref, lines: S.ending.lines });
      const from = card.letter.from || {};
      yield* tap({ kind: 'letter', hand: S.post === 'held' ? 'pilate' : 'boss',
        from: from.name ? from.role + ' ' + from.name : from.role, who: who(from), lines: S.ending.letter });
      yield* tap({ kind: 'letter', hand: 'father', from: card.fatherLetter.from || 'Отец Досифей', lines: S.ending.father.slice(0, -1),
        close: S.ending.father[S.ending.father.length - 1] });
      if (S.ending.family) yield* tap({ kind: 'home', final: true, lines: [S.ending.family] });
      const F = G.finale, fv = { decisions: S.turns, records: S.notes.size };
      const gesture = {};
      card.buttons.forEach(b => { gesture[b.gesture] = { label: b.label, action: b.action, ref: b.ref || null }; });
      S.finished = true;
      for (;;) yield { kind: 'finale', input: 'finale', title: F.title, lines: F.lines.map(l => fill(l, fv).text), deck: F.deck,
        gestures: gesture, ending: S.post, caseTitle: card.caseTitle, ref: card.ref };
    }

    // ход партии — как play() в sim.mjs
    S.log = [];
    const intro = G.byId.get('cutscene_intro');
    apply(S, intro);
    yield* tap({ kind: 'cutscene', id: intro.id, hand: 'hero', panels: intro.panels.map(p => ({ by: p.by, text: p.caption, shows: p.shows })) });
    yield* deputyShift(1);
    yield* home(G.byId.get('home_1'), 'deputy');
    const worked2 = !S.firstFall;
    if (worked2) yield* deputyShift(2);
    S.post = yield* finishDeputy();
    yield* home(G.byId.get('home_2'), worked2 ? 'deputy' : null);
    yield* thirdShift(S.post);
    yield* home(G.byId.get('home_3'), S.post);
    yield* ending(G.byId.get('ending_' + S.post));
  }
  function validTeam(s, team) {
    const m = s.mission;
    return m && Array.isArray(team) && team.length >= 1 && team.length <= m.data.slots && new Set(team).size === team.length &&
      team.every(i => Number.isInteger(i) && i >= 0 && i < 4 && freeAgent(s, i));
  }
  function accepts(s, scr, a) {
    if (!a || typeof a !== 'object') return false;
    const deferred = s.mission && s.mission.deferred && !s.mission.result;
    if (scr.input === 'order') return a.t === 'defer' || (a.t === 'send' && validTeam(s, a.team)) || a.t === 'expire';
    if (a.t === 'send') return deferred && validTeam(s, a.team);
    if (a.t === 'expire') return !!deferred;
    if (scr.input === 'swipe') return a.t === 'swipe' && (a.side === 'left' || a.side === 'right');
    if (scr.input === 'tap') return a.t === 'tap' || a.t === 'swipe';
    if (scr.input === 'ledger') return a.t === 'ledger' && Array.isArray(a.checked);
    return false;
  }

  // ---------- повтор журнала действий ----------
  function replay(log) {
    const G = load(), S = newState(G), gen = play(G, S), kept = [];
    let scr = gen.next().value;
    for (const a of log || []) {
      if (!accepts(S, scr, a)) continue;
      kept.push(a);
      const before = S.scales.slice(), purse = S.purse;
      scr = gen.next(a).value;
      S.lastDelta = S.scales.map((v, i) => v - before[i]); S.lastPurse = S.purse - purse;
    }
    return { G, S, screen: scr, log: kept };
  }
  let memo = { key: null, r: null };
  function current(log) {
    const key = JSON.stringify(log || []);
    if (memo.key !== key) memo = { key, r: replay(log) };
    return memo.r;
  }

  function view(r, chapterId) {
    const { S, G, screen } = r;
    const post = S.post || 'deputy';
    const m = S.mission;
    const scales = SCALES.map((sc, i) => ({ id: sc, label: SCALE_LABELS[i], value: S.scales[i],
      edge: S.scales[i] <= 0 || S.scales[i] >= 100 }));
    const caseFile = [...S.notes].map(n => G.records.get(n)).filter(Boolean).map(rec => ({ id: rec.id, text: rec.text, ref: rec.ref || null }));
    // совместимость со старым pageGame: вопрос + «Да/Нет»
    const legacy = screen.kind === 'card' ? { id: screen.id, question: [screen.text, screen.ask].filter(Boolean).join(' '), person: null }
      : { id: screen.kind, question: screen.kind === 'ledger' ? 'Ведомость за месяц.' : ((screen.lines || screen.panels || []).map(l => typeof l === 'string' ? l : l.text)[0] || screen.title || ''), person: null };
    return {
      title: 'Слон в претории', chapterId, v: 6, command: 'choose', act: 'act',
      scales, items: [legacy], index: 0, finished: !!S.finished,
      screen,
      hud: { name: HERO, post, postLabel: POST_LABEL[post], purse: S.purse, scales, shift: S.shift,
        turn: Math.min(S.at + 1, S.deckLen || 1), turns: S.deckLen, rule: S.rule, records: S.notes.size,
        orders: post === 'deputy' && !S.post ? { active: !!m, deferred: !!(m && m.deferred && !m.result),
          title: m ? m.data.title : null, deadlineSec: m ? m.data.deadlineSec : null,
          cardsLeft: m && m.deferred && !m.result ? m.deadline - S.at : null } : null },
      table: { desk: DESK[post], drawing: S.drawing, prop: screen.prop || null, ledgerStamp: screen.kind === 'home' && !!screen.stamped },
      agents: AGENTS.map((name, i) => ({ index: i, name, portrait: A + AGENT_FACE[i] + '_head.webp', full: A + AGENT_FACE[i] + '.webp',
        free: freeAgent(S, i), dismissed: S.dismissed.has(i), onMission: !!(m && m.team && m.team.includes(i)) })),
      family: { illness: S.illness, flags: [...S.family] },
      case: caseFile, ending: S.finished ? S.post : null,
      turnsMade: S.turns, log: r.log.length,
      delta: { scales: SCALES.map((id, i) => ({ id, d: S.lastDelta[i] || 0 })), purse: S.lastPurse || 0 },
      scaleHelp: SCALE_HELP,
      dossier: [...S.met.values()].map(m => ({ key: m.who.label, who: m.who, first: m.first, times: m.times,
        facts: ((G.characters || {})[m.who.name || m.who.role] || []).filter(f => !f.when || compile(f.when)(S)).map(f => f.text) })),
      desk: [
        { id: 'rule', kind: 'scroll', title: 'Слово начальника', lines: S.rule ? [S.rule] : [] },
        { id: 'purse', kind: 'purse', title: 'Кошель', amount: S.purse, entries: S.money.slice() },
        { id: 'case', kind: 'case', title: 'Дело', count: caseFile.length },
        ...S.drawings.map((d, i) => ({ id: 'drawing' + i, kind: 'drawing', title: d.caption, shows: d.shows })),
        ...S.letters.map((l, i) => ({ id: 'letter' + i, kind: 'letter', title: 'Письмо отца', letter: l }))
      ]
    };
  }

  function getLog(chapterId) { return BSA.storage.get(id, chapterId, []); }
  function setLog(chapterId, log) { return BSA.storage.set(id, chapterId, log); }
  const unlocked = chapterId => BSA.progress.summary('JHN').journey.some(step => step.chapterId === chapterId);
  // Действие по умолчанию для старого экрана (кнопки «Да/Нет» без новых экранов).
  function legacyAction(r, choice) {
    const s = r.screen, S = r.S;
    if (s.kind === 'card') return { t: 'swipe', side: choice === 'yes' ? 'right' : 'left' };
    if (s.input === 'order') {
      const free = AGENTS.map((_, i) => i).filter(i => freeAgent(S, i));
      const teams = []; free.forEach((a, i) => { teams.push([a]); if (s.slots === 2) free.slice(i + 1).forEach(b => teams.push([a, b])); });
      return { t: 'send', team: teams.reduce((b, t) => teamScore(S, t) > teamScore(S, b) ? t : b) };
    }
    if (s.input === 'ledger') return { t: 'ledger', checked: s.items.map(i => i.id) };
    if (s.input === 'tap') return { t: 'tap' };
    return null;
  }

  const banner = { id: 'game', title: 'Слон в претории', subtitle: 'Игра: служба при Пилате, Кесария, 29 г.' };
  BSA.register({
    id, name: 'Игровой режим', version: '6.0.0', kind: 'tool', levels: [3],
    requires: ['bsa.dossier'], requiresProgress: 'JHN', optionalDependencies: [],
    activation: ['onPage:game'], permissions: ['storage', 'progress'],
    contributes: { 'home.banners': { lockedBanner: Object.assign({ cta: 'Условия открытия', open: 'format:' + id }, banner) },
      'home.tiles': {}, pages: {} }, extensionPoints: [], contentKinds: ['game'],
    ageRating: '16+', size: 'Средний', author: 'BSA', trust: 'Прототип', stub: false
  }, {
    'home.banners'() { return Object.assign({ cta: 'Играть', open }, banner); },
    'home.tiles'() {
      const { read, total } = BSA.progress.summary('JHN').chapters;
      return { id: 'game', title: banner.title, subtitle: banner.subtitle, icon: 'cards',
        progress: { value: read / total, label: read + '/' + total }, open };
    },
    pages({ chapterId = 'JHN.18' }) {
      if (!unlocked(chapterId)) return;
      return { id: 'game', title: banner.title, icon: 'cards', kind: 'game', sections: [view(current(getLog(chapterId)), chapterId)] };
    },
    commands: {
      // Новый экран: { chapterId, action: {t:'swipe',side} | {t:'tap'} | {t:'ledger',checked:[]} | {t:'send',team:[i]} | {t:'defer'} | {t:'expire'} }
      act({ chapterId = 'JHN.18', action }) {
        if (!unlocked(chapterId)) return false;
        const log = getLog(chapterId), r = current(log);
        if (!accepts(r.S, r.screen, action)) return false;
        return setLog(chapterId, r.log.concat([action]));
      },
      restart({ chapterId = 'JHN.18' }) { return setLog(chapterId, []); },
      // Старый экран: «Да» = вправо, «Нет» = влево; экраны без выбора проходят с действием по умолчанию.
      choose({ chapterId = 'JHN.18', choice }) {
        if (!unlocked(chapterId) || !['yes', 'no'].includes(choice)) return false;
        const log = getLog(chapterId), r = current(log), a = legacyAction(r, choice);
        if (!a || !accepts(r.S, r.screen, a)) return false;
        return setLog(chapterId, r.log.concat([a]));
      }
    }
  });
  if (typeof window !== 'undefined') window.BSA_GAME = { replay, load, AGENTS, SCALES, session() {
    const G = load(), S = newState(G), gen = play(G, S); let screen = gen.next().value;
    return { S, get screen() { return screen; }, act(a) { if (!accepts(S, screen, a)) return false; screen = gen.next(a).value; return true; } };
  } };
})(window.BSA);
