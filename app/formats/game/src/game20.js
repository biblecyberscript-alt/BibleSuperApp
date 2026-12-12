// «Заместитель Пилата» — кампания «20 историй», формат «Игровой режим» (bsa.game).
// Сборка: node formats/game/build20.mjs. Логика партии — дословно play() из narrative/pilate20/sim.mjs (вставляется на место @SIM).
// Здесь только переходник: кадры симулятора → экраны sections[0] (контракт экрана v7, см. ENGINE.md).
// Ход хранится журналом: [{t:'seed',seed}, действия…]; состояние — повтором журнала.
(function (BSA) {
  'use strict';
  const DATA = /*@DATA*/null;
  /*@SIM*/
  const id = 'bsa.game', open = 'page:game';
  const A = 'formats/game/assets/';
  const SC = axes;
  const LABEL = { pilate: 'Пилат', treasury: 'Казна', order: 'Порядок', communities: 'Общины' };
  const HELP = {
    pilate: 'Доверие префекта Пилата. Без него — отставка. А если он доверит вам слишком много, в претории решат, что вы метите на его место.',
    treasury: 'Казна Кесарии: зерно, стройки, жалованье гарнизону. Пустая — беда. Переполненная — тоже: значит, серебро лежит в сундуках, пока город чинит дороги своими руками.',
    order: 'Порядок в городе: гавань, улицы, ворота. Ни бунта, ни солдат на каждом углу.',
    communities: 'Как к вам относятся общины: иудеи, самаряне, горожане-язычники, купцы.'
  };
  const POST = { deputy_prefect: { key: 'deputy', label: 'Заместитель префекта', desk: 'praetorium' }, gate_chief: { key: 'gate', label: 'Начальник городских ворот', desk: 'gate' } };
  // Каждый персонаж — своё лицо и имя (вымысел). [имя или null — как в пакете, файл в formats/game/assets]
  const CAST = {
    demetrios_grain_merchant: [null, 'sabinus'],
    jacob_grain_merchant: [null, 'zebedee'],
    garrison_supply_keeper: ['Гай', 'p20/gaius_supply'],
    treasurer: ['Нумерий', 'numeriy'],
    harbour_master: ['Феодот', 'p20/theodotus_harbour'],
    shipwright: ['Евтихий', 'p20/eutychus_shipwright'],
    berenice_shipowner: [null, 'p20/berenice'],
    harbour_fisherman: ['Иоахим', 'ammon'],
    antigonus_dyer: [null, 'p20/antigonus_dyer'],
    dina_fisher: [null, 'p20/dina_fisher'],
    fishermen_representative: ['Хананий', 'p20/hananiah_fishermen'],
    dye_quarter_artisan: ['Мелитон', 'p20/meliton_artisan'],
    philon_actor: [null, 'p20/philon_actor'],
    jewish_elder: ['Ионафан', 'avdiy'],
    road_foreman: ['Тит', 'p20/titus_foreman'],
    surveyor: ['Гермоген', 'p20/hermogenes_surveyor'],
    matthias_grove_owner: [null, 'p20/matthias_grove'],
    landowners_representative: ['Аристон', 'p20/ariston_landowners'],
    crispus_money_changer: [null, 'simeon'],
    levy_supervisor: ['Публий', 'p20/publius_levy'],
    aulus_aristocrat: [null, 'quintus'],
    lucius_chief: [null, 'lucius'],
    lucius_civilian: [null, 'lucius'],
    lucius_junior_guard: [null, 'lucius'],
    lucius_guard: [null, 'lucius'],
    gate_centurion: ['Валерий', 'bravus'],
    incumbent_gate_chief: ['Марцелл', 'p20/marcellus_gate'],
    cornelius_aristocrat: [null, 'p20/cornelius_aristocrat'],
    sculptor: ['Аполлодор', 'p20/apollodorus_sculptor'],
    prefect_adviser: ['Север', 'severus'],
    city_supervisor: ['Фест', 'p20/festus_city'],
    eleazar_dor_elder: [null, 'p20/eleazar_dor'],
    simon_landowner: [null, 'p20/simon_landowner'],
    rufus_architect: [null, 'p20/rufus_architect'],
    timon_well_owner: [null, 'p20/timon_wells'],
    salome_resident: [null, 'p20/salome_resident'],
    antipas_envoy: ['Менахем', 'p20/menahem_envoy'],
    nathan_scribe: [null, 'malchus'],
    malchus_jeweller: [null, 'p20/malchus_jeweller'],
    scribe_p14: ['Агафон', 'pisec'],
    artisans_representative: ['Онисим', 'p20/onesimus_artisans'],
    works_supervisor: ['Кассий', 'p20/cassius_works'],
    workshop_road_artisan: ['Варух', 'p20/baruch_artisan'],
    donkey_owner: ['Тобия', 'p20/tobiah_donkeys'],
    rachel_midwife: [null, 'p20/rachel_midwife'],
    guard_g01: ['Децим', 'ag_guard'],
    pottery_neighbour: ['Хилкия', 'p20/hilkiah_neighbour'],
    sextus_courier: [null, 'p20/sextus_courier'],
    guard_g02: ['Требий', 'p20/trebius_guard'],
    scribe_g02: ['Дидим', 'p20/didymus_scribe'],
    cleon_traveller: [null, 'p20/cleon_traveller'],
    lysias_steward: ['Евмен', 'p20/eumenes_steward'],
    guard_g03: ['Гавий', 'p20/gavius_guard'],
    lysias_merchant: [null, 'p20/lysias_merchant'],
    judah_mourner: [null, 'p20/judah_mourner'],
    pilgrim: ['Аггей', 'jonah'],
    guard_g04: ['Ретик', 'p20/raeticus_guard'],
    martha_poulterer: [null, 'p20/martha_poulterer'],
    guard_g05: ['Атилий', 'p20/atilius_guard'],
    felix_courier: [null, 'p20/felix_courier'],
    mark_centurion: [null, 'p20/mark_centurion']
  };
  const dot = t => /[.!?…»"]$/.test(String(t).trim()) ? t : String(t).trim() + '.';
  const PILATE = { key: 'Понтий Пилат', who: { key: 'Понтий Пилат', name: 'Понтий Пилат', role: 'префект Иудеи', label: 'Понтий Пилат, префект Иудеи', portrait: 'assets/chars/pontius-pilate.webp', tone: 'boss' }, first: 1, times: 0,
    facts: ['В 1961 году в Кесарии нашли камень с надписью. Она сохранилась не целиком, но в ней Пилат назван префектом Иудеи.',
      'Внёс в Иерусалим штандарты с изображением кесаря; иудеи пять дней стояли у его дома в Кесарии (Иосиф Флавий, Иудейские древности 18.3.1; Иудейская война 2.9.2–3).',
      'Филон Александрийский называет его упрямым и жестоким (О посольстве к Гаю 38).',
      'Правил Иудеей в пятнадцатый год правления Тиберия (Лк 3:1).'] };
  const TONE = k => /guard|centurion|gate_chief|lucius/.test(k) ? 'army' : /treasurer|money|levy/.test(k) ? 'treasury' : /prefect|adviser|supervisor|envoy/.test(k) ? 'boss' : /elder|mourner|pilgrim/.test(k) ? 'temple' : 'people';
  const isLetter = n => n.story_id === 'F';
  const SEVERUS = { key: 'Север', name: 'Север', role: 'советник префекта', label: 'Север, советник префекта', portrait: A + 'severus.webp', tone: 'boss' };
  // Итог службы: три заметных последствия решений игрока, без оценок.
  function consequences(F) {
    const out = [];
    const add = t => { if (t && out.length < 3) out.push(t); };
    add(F.dor_land === 'ceded' ? 'Селение у Дора отдало землю Симону за долги.' : F.dor_tax === 'relief' ? 'Селение у Дора посеяло своё последнее зерно, и оно взошло.' : F.dor_land === 'protected' || F.dor_tax === 'deferred' ? 'Земля селения у Дора осталась за его жителями.' : null);
    add(F.grove_road === 'approved' ? (F.grove_compensation === 'paid' || F.grove_compensation === 'policy' ? 'Дорога прошла через оливы Матфия. Ему заплатили, но отцовских деревьев не вернуть.' : 'Оливы Матфия срубили, и он не получил ни монеты.') : F.grove_road ? 'Роща Матфия уцелела.' : null);
    add(F.water_source === 'private_paid' ? 'Воду в южном квартале продаёт Тимон, по монете за кувшин.' : F.water_source === 'public_purchase' ? 'Город выкупил источник, и вода в южном квартале снова бесплатна.' : F.water_source === 'none' ? 'Дети южного квартала всё так же носят воду через весь город.' : F.water_source ? 'В южном квартале теперь своя вода.' : null);
    add(F.nathan === 'extradited' ? 'Писца Нафана увели к Антипе.' : F.nathan === 'safe' ? 'Писец Нафан остался в Кесарии: его вину не доказали.' : null);
    add(F.kleon === 'protected' ? 'Клеон ждёт решения под защитой стражи.' : F.kleon === 'allowed_out' ? 'Клеон ушёл из города к дяде.' : null);
    add(F.lucius_post === 'watch_leader' ? 'Луций командует сменой у ворот, и не по просьбе отца.' : null);
    add(F.malch_ring === true ? 'Перстень Зенона всё ещё у вас.' : null);
    return out;
  }
  const same = n => n.choices[0].label === n.choices[1].label;
  function who(n) {
    if (!n || !n.speaker || isLetter(n)) return null;
    const c = CAST[n.portrait_key] || [null, 'narod'], name = c[0] || n.speaker, role = n.speaker_role || '';
    const dup = !role || role.toLowerCase().startsWith(name.toLowerCase());
    return { key: name, name: dup ? '' : name, role: dup ? (role || name) : role, label: dup ? name : name + ', ' + role, portrait: A + c[1] + '.webp', tone: TONE(n.portrait_key || '') };
  }
  const NEXT = { label: 'Далее', hint: [], money: 0 };
  function side(ch, label) {
    const hint = ch.effects.filter(e => e.type === 'stat' && e.delta).map(e => ({ id: e.key, size: Math.abs(e.delta) >= 10 ? 2 : 1 }));
    const m = moneyChange(ch);
    return { label: label || ch.label, hint, money: m > 0 ? 1 : m < 0 ? -1 : 0 };
  }
  const tap = (o) => Object.assign({ input: 'tap', left: NEXT, right: NEXT }, o);
  // кадр симулятора → экран
  function screenOf(f) {
    if (f.kind === 'intro') return tap({ kind: 'doc', id: 'intro', who: SEVERUS, lines: [{ by: null, text: f.text }, { by: null, text: 'Три месяца службы. Город ждёт ваших решений. Дома ждут вас.' }], first: true });
    if (f.kind === 'service') return tap({ kind: 'doc', id: 'service' + f.screen, tone: 'wait', title: 'Дежурство', lines: [{ by: null, text: f.text }] });
    if (f.kind === 'missed') return tap({ kind: 'home', id: 'missed' + f.month, home: f.month, lines: f.lines.map((t, i) => ({ by: i ? null : 'Из письма жены', text: t })) });
    if (f.kind === 'demotion' && f.type === 'transfer') return tap({ kind: 'letter', id: 'demotion', hand: 'boss', who: PILATE.who, from: 'Письмо префекта', lines: [f.text].concat(f.lucius ? ['Луций остаётся начальником другого участка ворот.'] : []) });
    if (f.kind === 'demotion') return tap({ kind: 'doc', id: 'demotion', tone: 'fall', title: 'Гневный приказ префекта', caseTitle: 'Назначение', lines: [{ by: null, text: f.text }].concat(f.lucius ? [{ by: null, text: 'Луций остаётся начальником другого участка ворот.' }] : []) });
    if (f.kind === 'card') {
      const n = f.node;
      if (isLetter(n)) return tap({ kind: 'letter', id: n.id, hand: 'family', from: 'Письмо от жены', lines: [dot(f.text)] });
      if (same(n)) return tap({ kind: 'doc', id: n.id, who: who(n), lines: [{ by: null, text: dot(f.text) }], left: { label: n.choices[0].label, hint: [], money: 0 }, right: { label: n.choices[1].label, hint: [], money: 0 } });
      return { kind: 'card', input: 'swipe', id: n.id, cont: false, who: who(n), text: dot(f.text), ask: null, quote: null, left: side(n.choices[0], n.labels && n.labels[0]), right: side(n.choices[1], n.labels && n.labels[1]), tone: null, prop: null };
    }
    if (f.kind === 'ledger') {
      const req = f.remittances.filter(r => r.required), opt = f.remittances.filter(r => !r.required);
      const rent = req[0];
      return { kind: 'ledger', input: 'ledger', id: 'ledger' + f.month, home: f.month, family: true, start: f.openingWallet, salary: f.salary,
        shiftMoney: f.moneyEntries.map(m => ({ label: m.label, amount: m.delta })), short: 0,
        rent: rent ? { label: rent.label, due: rent.amount, paid: rent.amount, debt: 0 } : null,
        items: opt.map(r => ({ id: r.key, label: r.label, amount: r.amount, missed: r.missed })), budget: f.extraBudget, purse: f.wallet,
        rome: f.romeKnown ? { label: campaign.rome.label, target: campaign.rome.target } : null };
    }
    if (f.kind === 'final') return { kind: 'finale', input: 'finale', id: 'final', title: 'Конец первой части', lines: ['Три месяца службы позади.'].concat(consequences(f.live ? f.live.flags : {}), (f.missions || []).slice(0, 1), [finalText(f),
      'Последнее письмо жены всё ещё лежит на столе: «Как ты думаешь, мы могли бы узнать, где Его найти?»',
      'О слуге сотника рассказывают Матфей и Лука. У Иоанна есть похожая история: другой отец тоже пошёл искать Иисуса, потому что его сын был при смерти.']),
      deck: { tag: 'Ч. II', plate: 'Часть II — в полной версии' }, ending: 'gate',
      gestures: { left: { label: 'Заново', action: 'restart' }, right: { label: 'Прочитать историю отца · Ин 4:46–54', action: 'read', ref: 'JHN.4.46' }, tap: { label: 'Досье', action: 'open_case' } } };
    return tap({ kind: 'doc', id: f.kind, lines: [] });
  }
  // ---------- слой поверх симулятора (не меняет шкалы и деньги): агенты-бенефициарии, предупреждения у края, второе понижение ----------
  const AGENTS = [
    { key: 'priscus', name: 'Прискус', pts: 2, skill: 'harbour', head: 'ag_priscus_head', facts: ['Знает гавань. Помнит всех контрабандистов по именам.', 'Ходит медленно, но не ошибается.'] },
    { key: 'fabius', name: 'Фабий', pts: 2, skill: 'seals', head: 'ag_fabius_head', facts: ['Разбирается в печатях: был писцом в канцелярии.', 'Боится моря.'] },
    { key: 'parvus', name: 'Парвус', pts: 2, skill: 'escort', head: 'ag_parvus_head', facts: ['Силач, сопровождал обозы вспомогательной когорты.', 'Ест за двоих, молчит за троих.'] },
    { key: 'flaccus', name: 'Флакк', pts: 1, skill: 'road', head: 'ag_felix_head', facts: ['Новичок, рвётся отличиться.', 'Вырос у дороги на Дор и знает там каждый брод.'] }];
  // Бенефициарий — солдат, которого начальник взял к себе для особых поручений.
  const RANKS = ['рядовой', 'бенефициарий', 'старший бенефициарий', 'декурион', 'опцион'];
  // Успех: сила + бонус за подходящее умение + случайность 0..2 ≥ сложность. Внимательный к досье игрок выбирает верного человека.
  const MISSIONS = [
    { at: 4, id: 'm_harbour', title: 'Пурпур в гавани', need: 4, fit: { harbour: 3 }, text: 'Днём купцы показывают сборщикам пустые трюмы. А ночью от причалов уходят повозки с дорогим пурпуром. Нужен человек, который знает гавань. Кого пошлёте?',
      ok: ['Днём они клялись, что трюмы пусты. Ночью мы застали их за разгрузкой. Вот имена обоих кормчих.', 'Пошлину с пурпура взыскали. Купцы в гавани теперь платят исправнее.'],
      fail: ['Всю ночь я просидел у западного причала. На рассвете узнал, что корабль разгрузили у восточного.', 'Кормчие ушли в море. В гавани смеются над стражей.'], done: 'В гавани взяли контрабанду пурпура.' },
    { at: 12, id: 'm_road', title: 'Повозки на дороге к Дору', need: 5, fit: { road: 3, escort: 2 }, text: 'Из Кесарии вышли десять повозок с зерном. До Дора добрались восемь. Завтра выходит новый обоз. Нужен тот, кто знает эту дорогу. Кого отправить с ним?',
      ok: ['Возницы сбывали мешки у брода, а потом жаловались на разбойников. Больше не будут.', 'Зерно у Дора теперь доходит целиком.'],
      fail: ['Обоз ограбили у брода. Сам я цел, а мешков нет.', 'На дороге к Дору снова пропадает зерно.'], done: 'На дороге к Дору больше не пропадает зерно.' }];
  const WARN = {
    pilate: ['Префект перестал звать вас к столу. Говорят, он уже ищет другого заместителя.', 'Префект поручает вам всё больше. В претории шепчутся, что вы метите на его место.'],
    treasury: ['Казначей показывает пустые сундуки. Гарнизону нечем платить к новолунию.', 'Сундуки ломятся, а город нищает. Из Рима могут спросить, откуда столько.'],
    order: ['На рынке драки, у ворот толпа. Стража не успевает.', 'Солдаты на каждом углу. Город молчит, но смотрит исподлобья.'],
    communities: ['Народ недоволен. В синагоге и на рынке ваше имя произносят со злостью.', 'Общины несут вам дары наперебой. Префект спрашивает, чей вы человек.'] };
  const ORDER2 = 'Префект в гневе: «Я поставил его у ворот, а он и там всё портит. Ещё одна такая неделя, и он будет стоять в карауле с копьём»';
  const WARN_SEVERUS = ['Купцы захотят купить ваше расположение. Старейшины попросят справедливости. Пилат потребует порядка. Угодить всем ещё никому не удавалось.',
    'Наверху четыре шкалы: Пилат, казна, порядок, общины. Если любая дойдёт до края, префект отзовёт ваши полномочия.'];
  // Пилат сам напоминает о себе в начале второго месяца — голос зависит от его доверия.
  function pilateNote(v) {
    return v >= 70 ? 'Вы служите усердно, и мне об этом докладывают. Но помните: в Кесарии один голос, и он мой.'
      : v <= 30 ? 'Мне доносят о вашей службе. Я жду от вас порядка, а не жалоб. Не заставляйте меня искать другого.'
      : 'Кесария спокойна, и я этим доволен. Продолжайте. И помните: из Рима смотрят на нас обоих.';
  }
  const hash = t => [...String(t)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const dice = (seed, k) => hash(seed + ':' + k) % 3; // 0..2
  function agentsInit(st) { st.agents = AGENTS.map((a, i) => Object.assign({ index: i, rank: 1, busy: null, log: [] }, a)); st.extra = []; st.reports = []; st.warned = {}; st.decisions = 0; st.post2 = false; st.missions = []; st.edgeAtGate = null; st.notes = {}; st.letter = null; }
  function orderScreen(m) { return { kind: 'order', input: 'order', id: m.id, title: m.title, stars: m.need >= 4 ? 2 : 1, slots: 1, noDefer: true, text: m.text, mission: m.id }; }
  function queueExtras(st) {
    const f = st.frame, L = f.live; if (!L || f.kind === 'final') return;
    for (const m of MISSIONS) if (st.decisions === m.at && !st.agents.some(a => a.log.includes(m.id)) && !st.extra.some(x => x.id === m.id) && L.role === 'deputy_prefect') st.extra.push(orderScreen(m));
    for (const r of st.reports.filter(r => r.due <= st.decisions)) {
      st.reports.splice(st.reports.indexOf(r), 1);
      const a = st.agents[r.agent], m = MISSIONS.find(x => x.id === r.mission), ok = a.pts + (m.fit[a.skill] || 0) + dice(st.seed, m.id) >= m.need;
      a.busy = null; a.rank = Math.max(0, Math.min(RANKS.length - 1, a.rank + (ok ? 1 : -1))); if (ok) { a.pts++; st.missions.push(m.done); }
      const say = ok ? m.ok : m.fail;
      st.extra.push({ kind: 'doc', input: 'tap', left: NEXT, right: NEXT, id: 'report_' + m.id, tone: 'report', result: ok ? 'full' : 'fail', team: [a.name],
        lines: [{ by: a.name, text: say[0] }, { by: null, text: say[1] }, { by: null, text: a.name + (ok ? ' повышен в звании.' : ' понижен в звании.') }] });
    }
    for (const k of SC) {
      const v = L.stats[k], side = v <= 10 ? 0 : v >= 90 ? 1 : -1, key = k + side + L.role;
      if (side < 0 || st.warned[key]) continue;
      st.warned[key] = true;
      st.extra.push({ kind: 'doc', input: 'tap', left: NEXT, right: NEXT, id: 'warn_' + key, tone: 'bell', scale: k, lines: [{ by: null, text: WARN[k][side] }] });
    }
    // У ворот наказывают только за новый край, достигнутый уже на воротах, и только предупреждением.
    const atEdge = SC.filter(k => L.stats[k] <= 0 || L.stats[k] >= 100);
    if (f.kind === 'demotion') st.edgeAtGate = atEdge;
    if (L.role === 'gate_chief' && f.kind !== 'demotion' && !st.post2 && st.edgeAtGate && atEdge.some(k => st.edgeAtGate.indexOf(k) < 0)) {
      st.post2 = true;
      st.extra.push({ kind: 'doc', input: 'tap', left: NEXT, right: NEXT, id: 'demotion2', tone: 'fall', title: 'Последнее предупреждение', caseTitle: 'Ворота', lines: [{ by: null, text: ORDER2 }] });
    }
    if (f.kind === 'card' && f.month === 2 && L.role === 'deputy_prefect' && !st.notes.pilate) {
      st.notes.pilate = true;
      st.extra.push({ kind: 'letter', input: 'tap', left: NEXT, right: NEXT, id: 'pilate_note', hand: 'boss', who: PILATE.who, from: 'Записка префекта', lines: [pilateNote(L.stats.pilate)] });
    }
  }
  const scr = st => st.extra.length ? st.extra[0] : screenOf(st.frame);
  function accepts(scr, a) {
    if (scr.input === 'order') return !!a && a.t === 'send' && Array.isArray(a.team) && a.team.length === 1;
    if (!a || typeof a !== 'object') return false;
    if (scr.input === 'swipe') return a.t === 'swipe' && (a.side === 'left' || a.side === 'right');
    if (scr.input === 'tap') return a.t === 'tap' || a.t === 'swipe';
    if (scr.input === 'ledger') return a.t === 'ledger' && Array.isArray(a.checked);
    return false;
  }
  // действие игрока → ответ генератору play()
  function reply(f, scr, a) {
    if (f.kind === 'card') return scr.input === 'swipe' ? (a.side === 'right' ? 1 : 0) : 0;
    if (f.kind === 'ledger') {
      // как в симуляторе: пересылки по порядку, пока хватает «на руках»
      let left = f.extraBudget; const send = [];
      for (const r of f.remittances) if (!r.required && a.checked.includes(r.key) && left >= r.amount) { send.push(r.key); left -= r.amount; }
      return send;
    }
    return undefined;
  }
  function start(seed) {
    const gen = play(seed >>> 0), st = { gen, seed: seed >>> 0, frame: null, done: false, met: new Map(), last: null, prev: null };
    agentsInit(st);
    st.frame = gen.next().value;
    return st;
  }
  function step(st, a) {
    if (st.extra.length) {
      const x = st.extra[0]; if (!accepts(x, a)) return false;
      if (x.input === 'order') { const ag = st.agents[a.team[0]]; if (!ag || ag.busy) return false; ag.busy = x.mission; ag.log.push(x.mission); st.reports.push({ agent: ag.index, mission: x.mission, due: st.decisions + 5 }); }
      st.prev = st.frame.live; st.extra.shift(); return true;
    }
    const f = st.frame, scr = screenOf(f);
    if (f.kind === 'final' || !accepts(scr, a)) return false;
    if (scr.input === 'swipe') st.decisions++;
    if (f.kind === 'card' && !isLetter(f.node)) { const w = who(f.node); if (w) { const m = st.met.get(w.key) || { who: w, first: f.month, times: 0, facts: [] }; m.times++;
      if (scr.input === 'swipe') m.facts.push('Месяц ' + f.month + ': ' + f.text.split(/(?<=[.!?])\s/).pop() + ' Вы: «' + (a.side === 'right' ? scr.right.label : scr.left.label) + '».');
      st.met.set(w.key, m); } }
    if (f.kind === 'card' && isLetter(f.node)) st.letter = dot(f.text);
    st.prev = f.live;
    const r = st.gen.next(reply(f, scr, a));
    if (r.value && r.value.kind === 'final') r.value.missions = st.missions.slice();
    st.frame = r.done ? Object.assign({}, f, { kind: 'final', wallet: r.value.wallet, target: campaign.rome.target }) : r.value;
    if (f.kind === 'intro') st.extra.push({ kind: 'doc', input: 'tap', left: NEXT, right: NEXT, id: 'intro2', who: SEVERUS, lines: WARN_SEVERUS.map(t => ({ by: null, text: t })), first: true });
    queueExtras(st);
    return true;
  }
  function replay(log) {
    log = log || [];
    if (log.length && log[0].t !== 'seed') log = []; // журнал прежних версий игры (без зерна) — начать заново
    const head = log[0] && log[0].t === 'seed' ? log[0] : { t: 'seed', seed: 1 };
    const st = start(head.seed), kept = log[0] && log[0].t === 'seed' ? [head] : [];
    for (const a of log.slice(kept.length)) if (step(st, a)) kept.push(a);
    return { st, screen: scr(st), log: kept };
  }
  let memo = { key: null, r: null };
  function current(log) { const k = JSON.stringify(log || []); if (memo.key !== k) memo = { key: k, r: replay(log) }; return memo.r; }

  function view(r, chapterId) {
    const { st, screen } = r, f = st.frame, L = f.live, prev = st.prev || L, post = POST[L.role] || POST.deputy_prefect;
    const limit = f.month < campaign.months.gates_at ? campaign.months.deputy_screens[f.month - 1] : 0;
    const scales = SC.map(k => ({ id: k, label: LABEL[k] || k, value: L.stats[k], edge: L.stats[k] <= 0 || L.stats[k] >= 100 }));
    const finished = f.kind === 'final';
    const legacy = screen.kind === 'card' ? { id: screen.id, question: screen.text, person: null }
      : { id: screen.kind, question: ((screen.lines || [])[0] || {}).text || (screen.lines || [])[0] || screen.title || 'Итог месяца', person: null };
    const keep = (st.letter ? [{ id: 'letter', kind: 'scroll', title: 'Письмо жены', lines: [st.letter] }] : [])
      .concat(L.flags.malch_ring === true ? [{ id: 'ring', kind: 'scroll', title: 'Перстень Зенона', lines: ['Золотой перстень с орлом. Подарок ювелира Зенона. «Только знак уважения, не более».'] }] : []);
    const rome = L.flags.family_rome_plan_known ? [{ id: 'rome', kind: 'scroll', title: 'Дорога Ливии в Рим', lines: ['Нужно ' + campaign.rome.target + ' динариев. В кошельке ' + L.wallet + '.', 'Всё, что остаётся после пересылок семье, копится на дорогу.'] }] : [];
    return {
      title: 'Заместитель Пилата', chapterId, v: 20, command: 'choose', act: 'act',
      scales, items: [legacy], index: 0, finished, screen,
      hud: { name: post.label, post: post.key, postLabel: 'Кесария · месяц ' + f.month, purse: L.wallet, scales, shift: f.month,
        turn: Math.min(limit, L.monthCards + 1), turns: limit, rule: '', orders: null },
      table: { desk: post.desk, drawing: null, prop: null },
      agents: st.agents.map(a => ({ index: a.index, key: a.key, name: a.name, portrait: A + a.head + '.webp', full: A + a.head + '.webp', free: !a.busy, dismissed: false, onMission: !!a.busy,
        facts: [RANKS[a.rank][0].toUpperCase() + RANKS[a.rank].slice(1) + ' · сила ' + a.pts].concat(a.facts) })),
      desk: [{ id: 'purse', kind: 'purse', title: 'Кошель', amount: L.wallet, entries: L.money.map(m => ({ label: m.label, amount: m.delta })) }].concat(rome, keep),
      dossier: [PILATE].concat([...st.met.values()].map(m => ({ key: m.who.label, who: m.who, first: m.first, times: m.times, facts: m.facts.slice(-4) }))),
      case: [], scaleHelp: HELP,
      delta: { scales: SC.map(k => ({ id: k, d: L.stats[k] - prev.stats[k] })), purse: L.wallet - prev.wallet },
      ending: finished ? 'gate' : null, turnsMade: r.log.length, log: r.log.length
    };
  }

  const getLog = ch => BSA.storage.get(id, ch, []);
  const setLog = (ch, l) => BSA.storage.set(id, ch, l);
  // Игра открыта сразу. Прочитать все 21 главу Иоанна — только рекомендация (её показывает экран игры).
  const unlocked = () => true;
  const seeded = log => log.length && log[0].t === 'seed' ? log : [{ t: 'seed', seed: ((Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0) || 1 }];
  function push(ch, action) {
    const log = seeded(getLog(ch)), r = current(log);
    if (!accepts(r.screen, action) || r.screen.kind === 'finale') return false;
    return setLog(ch, r.log.concat([action]));
  }
  function legacyAction(s, choice) {
    if (s.input === 'swipe') return { t: 'swipe', side: choice === 'yes' ? 'right' : 'left' };
    if (s.input === 'ledger') return { t: 'ledger', checked: s.items.map(i => i.id) };
    if (s.input === 'tap') return { t: 'tap' };
    if (s.input === 'order') return { t: 'send', team: [0] };
    return null;
  }
  const banner = { id: 'game', title: 'Заместитель Пилата', subtitle: 'Игра 16+: Кесария Приморская, служба при Пилате' };
  BSA.register({
    id, name: 'Игровой режим', version: '8.0.0', kind: 'tool', levels: [3],
    requires: ['bsa.dossier'], optionalDependencies: [],
    activation: ['onPage:game'], permissions: ['storage', 'progress'],
    contributes: { 'home.banners': { lockedBanner: Object.assign({ cta: 'Включить', open: 'format:' + id }, banner) }, 'home.tiles': {}, pages: {} },
    extensionPoints: [], contentKinds: ['game'], ageRating: '16+', size: 'Средний', author: 'BSA', trust: 'Прототип', stub: false
  }, {
    'home.banners'() { return Object.assign({ cta: 'Играть', open }, banner); },
    'home.tiles'() { const { read, total } = BSA.progress.summary('JHN').chapters; return { id: 'game', title: banner.title, subtitle: banner.subtitle, icon: 'cards', progress: { value: read / total, label: read + '/' + total }, open }; },
    pages({ chapterId = 'JHN.18' }) { if (!unlocked(chapterId)) return; return { id: 'game', title: banner.title, icon: 'cards', kind: 'game', sections: [view(current(getLog(chapterId)), chapterId)] }; },
    commands: {
      act({ chapterId = 'JHN.18', action }) { if (!unlocked(chapterId)) return false; return push(chapterId, action); },
      restart({ chapterId = 'JHN.18' }) { return setLog(chapterId, []); },
      choose({ chapterId = 'JHN.18', choice }) { if (!unlocked(chapterId) || !['yes', 'no'].includes(choice)) return false; const a = legacyAction(current(seeded(getLog(chapterId))).screen, choice); return !!a && push(chapterId, a); }
    }
  });
  if (typeof window !== 'undefined') window.BSA_GAME = { replay, campaign, play, screenOf, session(seed) { const st = start(seed == null ? 1 : seed); return { st, get screen() { return scr(st); }, get extra() { return st.extra.length > 0; }, get frame() { return st.frame; }, act(a) { return step(st, a); } }; } };
})(window.BSA);
