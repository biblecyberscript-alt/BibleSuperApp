// «Заместитель Пилата» — кампания «20 историй», формат «Заместитель Пилата» (bsa.game).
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
    treasury: 'Казна: зерно, стройки, жалованье гарнизону. Пустая — беда. Переполненная — тоже: значит, серебро лежит в сундуках, пока город чинит дороги своими руками.',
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
      'Ночью внёс в Иерусалим знамёна с изображениями кесаря. Толпа пришла в Кесарию и пять дней и ночей лежала ниц у его дома; он приказал знамёна вернуть (Иосиф Флавий, Иудейская война 2.9.2–3).',
      'Филон Александрийский называет его упрямым и жестоким (О посольстве к Гаю 38).',
      'Лука называет его правителем Иудеи в пятнадцатый год Тиберия (Лк 3:1).'] };
  const TONE = k => /guard|centurion|gate_chief|lucius/.test(k) ? 'army' : /treasurer|money|levy/.test(k) ? 'treasury' : /prefect|adviser|supervisor|envoy/.test(k) ? 'boss' : /elder|mourner|pilgrim/.test(k) ? 'temple' : 'people';
  const isLetter = n => n.story_id === 'F';
  const SEVERUS = { key: 'Север', name: 'Север', role: 'советник префекта', label: 'Север, советник префекта', portrait: A + 'severus.webp', tone: 'boss' };
  const STORY = Object.fromEntries(campaign.stories.map(s => [s.id, s.title]));
  const VERSION = 5; // версия сценария: старый журнал ходов к новой очереди карточек не подходит
  // Итог службы: по одному последствию из трёх разных областей — человек, город, личный выбор.
  function consequences(F, seed) {
    const person = [], city = [], self = [];
    if (F.lucius_post === 'watch_leader') person.push('Луций командует сменой у ворот, и не по просьбе отца.');
    if (F.kleon === 'protected') person.push('Клеон остаётся под защитой стражи. Его жалобу взялись разбирать.');
    else if (F.kleon === 'allowed_out') person.push('Клеон ушёл из города к дяде.');
    if (F.nathan === 'extradited') person.push('Писца Нафана увели люди Антипы. Что с ним в Галилее, неизвестно.');
    else if (F.nathan === 'safe') person.push('Писец Нафан остался в Кесарии: вину его никто не доказал.');
    if (F.grove_road === 'approved') person.push(F.grove_compensation === 'paid' ? 'Матфию заплатили за оливы. Он сажает новые деревья на другом участке.'
      : F.grove_compensation === 'policy' ? 'Матфий добился переговоров о возмещении. Оливы его отца уже срублены.'
      : F.grove_compensation === 'denied' ? 'Оливы Матфия срубили, и он не получил ни монеты.'
      : 'Вы разрешили провести дорогу через рощу Матфия. Вопрос о возмещении остался вашему преемнику.');
    else if (F.grove_road) person.push('Роща Матфия уцелела. Его отец сажал эти оливы.');
    if (F.dor_land === 'ceded') person.push('Несколько семей у Дора пашут теперь свою бывшую землю на Симона.');
    else if (F.dor_land === 'abandoned') person.push('Две семьи из селения у Дора пришли в Кесарию искать работу. В этом году им нечего было сеять.');
    else if (F.dor_tax === 'relief') person.push('Семена селения Елиазара дожидаются весны. Его сын уже размечает поле.');
    else if (F.dor_tax === 'deferred') person.push('Селение Елиазара сохранило землю и отдаст сбор после жатвы.');
    if (F.water_source === 'private_paid') city.push('Воду в южном квартале продаёт Тимон. Он берёт плату за каждый кувшин.');
    else if (F.water_source === 'public_purchase') city.push('Город выкупил источник, и вода в южном квартале снова бесплатна.');
    else if (F.water_source === 'none') city.push('Дети южного квартала всё так же носят воду через весь город.');
    else if (F.water_source === 'cistern') city.push('Старую цистерну восстановили. Дети южного квартала ходят за водой к ней, а не через весь город.');
    else if (F.water_source) city.push('В южный квартал провели воду. Дети больше не ходят с кувшинами через весь город.');
    if (F.west_pier === 'reinforced') city.push('Западный причал укрепили, и большие корабли вернулись в гавань.');
    else if (F.west_pier === 'closed') city.push('Западный причал всё ещё закрыт.');
    if (F.statue_rivals === 'public_works') city.push('Богатые семьи Кесарии соревнуются теперь не в статуях, а в колодцах.');
    if (F.statue_square === 'crowded') city.push('На площади пять статуй Тиберия. Горожане назначают встречи у самой высокой.');
    if (F.mission_m_road === 'ok') city.push('Зерно на дороге к Дору больше не пропадает.');
    if (F.mission_m_harbour === 'ok') city.push('В гавани больше не разгружают пурпур по ночам.');
    if (F.mission_m_seals === 'ok') city.push('Фабий узнал руку резчика, который подделывал печати на складских приказах.');
    if (F.malch_ring === true) self.push('Перстень Зенона всё ещё у вас. Зенон рассказывает купцам, что вы его приняли.');
    else if (F.malch_case === 'records_restored') self.push('Вы не взяли перстень Зенона и вскрыли подкуп в собственной канцелярии.');
    else if (F.malch_expects_favor) self.push('Перстень Зенона вы вернули при свидетелях.');
    if (F.silver_inquiry === 'army_shortfall_found' || F.silver_inquiry === 'source_checked') self.push('Дело о лёгком серебре вы довели до конца.');
    if (F.courier_forgiven === true) self.push('Вы простили Феликса, и он по-прежнему возит ваши письма домой.');
    else if (F.courier_forgiven === false) self.push('Дело Феликса вы передали старшему. Письма домой теперь возит другой гонец.');
    const pick = (list, k) => list.length ? list[(seed + k) % list.length] : null;
    return [['Люди', pick(person, 0)], ['Город', pick(city, 1)], ['Ваш выбор', self[0] && /^Перстень/.test(self[0]) ? self[0] : pick(self, 2)]].filter(x => x[1]);
  }
  const same = n => n.choices[0].label === n.choices[1].label;
  function who(n) {
    if (!n || !n.speaker || isLetter(n)) return null;
    const c = CAST[n.portrait_key] || [null, 'narod'], name = c[0] || n.speaker, role = n.speaker_role || '';
    const dup = !role || role.toLowerCase().startsWith(name.toLowerCase());
    return { key: name, name: dup ? '' : name, role: dup ? (role || name) : role, label: dup ? name : name + ', ' + role, portrait: A + c[1] + '.webp', tone: TONE(n.portrait_key || '') };
  }
  const person = (name, role, pic, tone) => ({ key: name, name, role, label: name + ', ' + role, portrait: A + pic + '.webp', tone: tone || 'people' });
  const FELIX = person('Феликс', 'личный гонец', 'p20/felix_courier');
  const LUCIUS = person('Луций', 'стража ворот', 'lucius', 'army');
  const NEXT = { label: 'Далее', hint: [], money: 0 };
  // Подпись ответа — направление («Да», «Нет», «Наказать»), а не описание действия: берётся из choices.
  function side(ch) {
    const hint = ch.effects.filter(e => e.type === 'stat' && e.delta).map(e => ({ id: e.key, size: Math.abs(e.delta) >= 10 ? 2 : 1, dir: e.delta > 0 ? 1 : -1 }));
    const m = moneyChange(ch);
    return { label: ch.label, hint, money: m > 0 ? 1 : m < 0 ? -1 : 0 };
  }
  const tap = (o) => Object.assign({ input: 'tap', left: NEXT, right: NEXT }, o);
  const fold = (o, label) => Object.assign(tap(o), { left: { label, hint: [], money: 0 }, right: { label, hint: [], money: 0 } });
  // Переклички между историями: прежние решения слышны в новых сценах.
  function echo(n, text, F) {
    if (n.id === 'G04_B' && F.order_languages === 'multilingual_policy') return text + ' Объявим по-гречески и по-арамейски, как вы завели в претории?';
    if ((n.id === 'P11_A' || n.id === 'P11_B' || n.id === 'P11_C') && F.statue_rivals === 'public_works') return text + ' Семьи, что строят колодцы вместо статуй, обещали прислать камень.';
    if (n.id === 'P07_A' && F.play === 'staff_performance') return 'Помните комедию про чиновника, который берёт деньги за воздух? Я после неё кое-что проверил. ' + text;
    if (n.id === 'G02_C' && F.mission_m_seals === 'ok') return text + ' Фабий просил показать ему этот оттиск: такую же зарубку он видел на складском приказе в прошлом месяце.';
    else if (n.id === 'G02_C' && F.nathan === 'safe') return text + ' Писец Нафан, которого вы не выдали Антипе, вызвался помочь сверить почерк.';
    return text;
  }
  // Что досье помнит о решении: человеческой фразой, а не подписью кнопки.
  const MEMORY = {
    P10_A: ['Вы потребовали с селения у Дора сбор сразу.', 'Вы простили селению у Дора сбор за этот год.'],
    P10_C: ['Вы не отдали землю селения Симону.', 'Вы позволили Симону забрать землю селения за долги.'],
    P10_G: ['Вы не дали селению отсрочки.', 'Вы позволили селению заплатить после жатвы.'],
    P01_A: ['Вы не отдали Деметрию все поставки зерна.', 'Вы отдали Деметрию все поставки зерна гарнизону.'],
    P03_A: ['Вы не отдали красильщику участок у берега.', 'Вы отдали красильщику участок у берега.'],
    P04_A: ['Вы запретили комедию Филона.', 'Вы разрешили комедию Филона.'],
    P05_A: ['Вы не освободили работников от работы в субботу.', 'Вы освободили работников от работы в субботу.'],
    P06_A: ['Вы велели искать другую дорогу, роща Матфия уцелела.', 'Вы велели рубить рощу Матфия ради дороги.'],
    P06_B: ['Вы отказались заплатить Матфию за срубленные оливы.', 'Вы заплатили Матфию за его оливы.'],
    P08_A: ['Вы не назначили Луция начальником ворот по просьбе отца.', 'Вы назначили Луция начальником ворот по просьбе отца.'],
    P08_C: ['Вы не взяли Луция в стражу.', 'Вы приняли Луция простым стражником.'],
    P09_A: ['Вы не дали серебра на новую статую Тиберия.', 'Вы доплатили за новую статую Тиберия.'],
    P11_A: ['Вы не дали серебра на воду для южного квартала.', 'Вы дали серебро на воду для южного квартала.'],
    P11_C: ['Вы не позволили Тимону продавать воду.', 'Вы позволили Тимону продавать воду за плату.'],
    P12_A: ['Вы не выдали писца Нафана людям Антипы.', 'Вы согласились выдать писца Нафана Антипе.'],
    P12_B: ['Вы выдали Нафана, не читая его записей.', 'Вы прочли записи Нафана.'],
    P13_A: ['Вы отказались от перстня Зенона.', 'Вы приняли золотой перстень Зенона.'],
    P13_D: ['Вы оставили перстень Зенона себе.', 'Вы вернули перстень Зенону при свидетелях.'],
    P15_A: ['Вы оставили купцам их ослов.', 'Вы велели забрать ослов за долги.'],
    G01_A: ['Вы не выпустили повитуху Рахиль ночью.', 'Вы выпустили повитуху Рахиль к роженице.'],
    G03_A: ['Вы задержали Клеона у ворот.', 'Вы выпустили Клеона из города.'],
    G03_C: ['Вы передали дело Клеона старшему.', 'Вы оставили Клеона под защитой стражи.'],
    G04_A: ['Похоронная процессия ждала в общей очереди.', 'Вы пропустили похоронную процессию первой.'],
    G05_A: ['Вы не остановили проход ради гуся Марты.', 'Вы остановили проход, чтобы спасти гуся Марты.'] };
  const REPLY = {
    wife: { letter: 'Я расспрошу лекарей и купцов, которые ходят в Рим. Ты только пиши мне правду о том, как она себя чувствует. Даже если тебе страшно писать.', answer: 'Спасибо, что позволил мне не притворяться храброй. Сегодня я впервые за долгое время хорошо спала.' },
    daughter: { letter: 'Ливия, я помню. Ты просила привезти тебе раковину, в которой слышно море. Я уже нашёл одну. Она лежит на моём столе.', answer: 'Ливия просила прочитать твоё письмо ещё раз. Потом ещё раз. Теперь она уверена, что в Кесарии море помещается в ладони.' } };
  // кадр симулятора → экран
  function screenOf(f, st) {
    const F = (f.live && f.live.flags) || {};
    if (f.kind === 'intro') return tap({ kind: 'doc', id: 'intro', who: SEVERUS, lines: [{ by: null, text: f.text }, { by: null, text: 'Три месяца службы. Город ждёт ваших решений. Дома ждут вас.' }], first: true });
    if (f.kind === 'service') return tap({ kind: 'doc', id: 'service' + f.screen, tone: 'wait', title: 'Дежурство', lines: [{ by: null, text: f.text }] });
    if (f.kind === 'missed') return tap({ kind: 'home', id: 'missed' + f.month, home: f.month, lines: f.lines.map((t, i) => ({ by: i ? null : 'Из письма жены', text: t })) });
    if (f.kind === 'demotion' && f.type === 'transfer') return tap({ kind: 'letter', id: 'demotion', hand: 'boss', who: PILATE.who, from: 'Письмо префекта', lines: [f.text].concat(f.lucius ? ['Луций остаётся начальником другого участка ворот.'] : [], handed(f)) });
    if (f.kind === 'demotion') return tap({ kind: 'doc', id: 'demotion', tone: 'fall', title: 'Приказ префекта', caseTitle: 'Назначение', lines: [{ by: null, text: f.text }].concat(f.lucius ? [{ by: null, text: 'Луций остаётся начальником другого участка ворот.' }] : [], handed(f).map(t => ({ by: null, text: t }))) });
    if (f.kind === 'order') { const m = MTEXT[f.mission]; return { kind: 'order', input: 'order', id: f.mission, title: m.title, stars: m.stars, slots: 1, noDefer: true, text: m.text, mission: f.mission }; }
    if (f.kind === 'report') { const m = MTEXT[f.mission], say = f.ok ? m.ok : m.fail;
      return tap({ kind: 'doc', id: 'report_' + f.mission, tone: 'report', result: f.ok ? 'full' : 'fail', team: [f.agent],
        lines: [{ by: f.agent, text: say[0] }].concat((f.helper || []).filter(h => m.helpers && m.helpers[h]).map(h => ({ by: null, text: m.helpers[h] })), [{ by: null, text: say[1] }, { by: null, text: f.agent + (f.ok ? (f.rankChanged ? ' повышен в звании.' : ' получил награду.') : (f.rankChanged ? ' понижен в звании.' : ' получил взыскание.')) }]) }); }
    if (f.kind === 'card') {
      const n = f.node;
      if (isLetter(n)) return letterScreen(f, st);
      if (same(n)) return tap({ kind: 'doc', id: n.id, who: who(n), lines: [{ by: null, text: dot(f.text) }], left: { label: n.choices[0].label, hint: [], money: 0 }, right: { label: n.choices[1].label, hint: [], money: 0 } });
      return { kind: 'card', input: 'swipe', id: n.id, cont: false, who: who(n), text: dot(echo(n, f.text, F)), ask: null, quote: null, left: side(n.choices[0]), right: side(n.choices[1]), tone: null, prop: null };
    }
    if (f.kind === 'ledger') {
      const req = f.remittances.filter(r => r.required), opt = f.remittances.filter(r => !r.required);
      return { kind: 'ledger', input: 'ledger', id: 'ledger' + f.month, home: f.month, family: true, start: f.openingWallet, salary: f.salary,
        shiftMoney: f.moneyEntries.map(m => ({ label: m.label, amount: m.delta })), short: 0,
        rent: req.length ? { label: 'Семье на жильё и хлеб', due: req.reduce((a, r) => a + r.amount, 0), paid: 0, debt: 0 } : null,
        items: opt.map(r => { const prev = (f.live && f.live.flags['short_' + r.key]) || 0; return { id: r.key, label: r.label, amount: r.amount, min: r.amount - (r.saving || 0), prev, missed: r.missed[Math.min(prev, r.missed.length - 1)] }; }), budget: f.extraBudget, purse: f.wallet,
        rome: f.romeKnown ? { label: campaign.rome.label, target: campaign.rome.target, left: Math.max(0, campaign.months.count - f.month) } : null };
    }
    if (f.kind === 'final') return { kind: 'finale', input: 'finale', id: 'final', title: 'Конец первой части', lines: ['Заместитель Пилата',
      'У Иоанна есть рассказ об отце, который пришёл к Иисусу просить за своего умирающего сына.',
      'О слуге сотника рассказывают Матфей (8:5–13) и Лука (7:1–10). Пилат и Иисус встретятся в главах 18 и 19 Евангелия от Иоанна.'],
      deck: { tag: 'Ч. II', plate: 'Часть II — в полной версии' }, ending: 'gate',
      gestures: { left: { label: 'Заново', action: 'restart' }, right: { label: 'Прочитать историю отца · Ин 4:46–54', action: 'read', ref: 'JHN.4.46' }, alt: { label: 'Пилат и Иисус · Ин 18:28–19:22', action: 'read', ref: 'JHN.18.28' }, tap: { label: 'Досье', action: 'open_case' } } };
    return tap({ kind: 'doc', id: f.kind, lines: [] });
  }
  function letterLines(f, st) {
    const n = f.node, pre = n.id === 'F03' && st && st.reply ? [REPLY[st.reply].answer] : [];
    return pre.concat([dot(f.text)]);
  }
  function letterScreen(f, st) {
    const lines = letterLines(f, st);
    // Последнее письмо — кульминация: оно приходит, когда вещи уже собраны.
    if (f.node.id === 'F05' && st && st.notes && st.notes.finale) return fold({ kind: 'letter', id: 'F05', hand: 'family', from: 'Письмо от жены', lines: ['Вы уже собрали вещи, когда у ворот остановился последний гонец.'].concat(lines) }, 'Сложить');
    return tap({ kind: 'letter', id: f.node.id, hand: 'family', from: 'Письмо от жены', lines });
  }
  function handed(f) {
    const h = f.handed || []; if (!h.length) return [];
    return ['Незаконченные дела переходят вашему преемнику: ' + h.slice(0, 2).map(t => '«' + t + '»').join(', ') + (h.length > 2 ? ' и ещё ' + (h.length - 2) + '.' : '.')];
  }
  const coins = n => { const a = Math.abs(n) % 100, b = a % 10; return n + ' ' + (a >= 11 && a <= 14 ? 'динариев' : b === 1 ? 'динарий' : b >= 2 && b <= 4 ? 'динария' : 'динариев'); };
  // ---------- слой поверх симулятора (шкалы и деньги не трогает): предупреждения, вступление, ответ домой, финал ----------
  const AGENT_INFO = {
    priscus: { head: 'ag_priscus_head', skill: 'знает гавань', facts: ['Знает гавань. Помнит всех контрабандистов по именам.', 'Ходит медленно, но не ошибается.'] },
    fabius: { head: 'ag_fabius_head', skill: 'читает печати', facts: ['Разбирается в печатях: был писцом в канцелярии.', 'Боится моря.'] },
    parvus: { head: 'ag_parvus_head', skill: 'водит обозы', facts: ['Силач, сопровождал обозы вспомогательной когорты.', 'Ест за двоих, молчит за троих.'] },
    flaccus: { head: 'ag_felix_head', skill: 'знает дорогу на Дор', facts: ['Новичок, рвётся отличиться.', 'Вырос у дороги на Дор и знает там каждый брод.'] } };
  // Бенефициарий — солдат, которого начальник взял к себе для особых поручений.
  const MTEXT = {
    m_harbour: { title: 'Пурпур в гавани', stars: 1, text: 'Днём купцы показывают сборщикам пустые трюмы. А ночью от причалов уходят повозки с дорогим пурпуром. Нужен человек, который знает гавань. Кого пошлёте?',
      ok: ['Днём они клялись, что трюмы пусты. Ночью мы застали их за разгрузкой. Вот имена обоих кормчих.', 'Пошлину с пурпура взыскали. Казна пополнилась.'],
      fail: ['Всю ночь я просидел у западного причала. На рассвете узнал, что корабль разгрузили у восточного.', 'Кормчие ушли в море. В гавани смеются над стражей.'] },
    m_road: { title: 'Повозки на дороге к Дору', stars: 2, text: 'Из Кесарии вышли десять повозок с зерном. До Дора добрались восемь. Завтра выходит новый обоз. Нужен тот, кто знает эту дорогу или умеет водить обозы. Кого отправить?',
      ok: ['Возницы сбывали мешки у брода, а потом жаловались на разбойников. Больше не будут.', 'Зерно у Дора теперь доходит целиком. На дорогах спокойнее.'],
      fail: ['Обоз ограбили у брода. Сам я цел, а мешков нет.', 'В селениях у Дора ворчат: зерно опять не дошло.'],
      helpers: { dor: 'Сын Елиазара из селения у Дора сам вызвался показать нам, где прячут мешки. Он помнит, кто оставил им семенное зерно.',
        donkey: 'Тобия, тот самый хозяин осла, которому вы позволили платить частями, дал обозу своих ослов. Сказал, что долг платежом красен.' } },
    m_seals: { title: 'Две одинаковые печати', stars: 2, text: 'Со склада принесли два приказа на выдачу зерна. Подписи разные, а печати одинаковы до последней царапины. Кто из ваших людей разберётся в печатях?',
      ok: ['Одну печать вырезали с другой, господин. Вот здесь, у края, резчик ошибся. Я знаю, чья это рука.', 'Префекту доложили, что подделку раскрыли ваши люди.'],
      fail: ['Печати одинаковые, господин, хоть убейте. Я не вижу разницы.', 'Зерно по поддельному приказу уже вывезли. Казна в убытке.'] } };
  const WARN = {
    pilate: ['Префект перестал звать вас к столу. Говорят, он уже ищет другого заместителя.', 'Префект поручает вам всё больше. В претории шепчутся, что вы метите на его место.'],
    treasury: ['Казначей показывает пустые сундуки. Гарнизону нечем платить к новолунию.', 'Сундуки ломятся, а город нищает. Из Рима могут спросить, откуда столько.'],
    order: ['На рынке драки, у ворот толпа. Стража не успевает.', 'Солдаты на каждом углу. Город молчит, но смотрит исподлобья.'],
    communities: ['Народ недоволен. На рынке, в синагоге и у языческих храмов ваше имя произносят со злостью.', 'Общины несут вам дары наперебой. Префект спрашивает, чей вы человек.'] };
  const WARN_GATE = {
    pilate: ['Префект требует ежедневных донесений от вашей стражи. Похоже, он больше не доверяет вашим словам.', 'Префект хвалит ваши ворота при всех. Его советники смотрят на вас настороженно.'],
    treasury: ['Казначей урезал довольствие страже ворот. Говорит, взять больше негде.', 'Пошлины у ворот текут рекой. Купцы жалуются, что с них дерут втридорога.'],
    order: ['У ворот давка и драки. Стражники не успевают досматривать повозки.', 'Ваши стражники досматривают каждого. Очередь тянется до рынка, люди ропщут.'],
    communities: ['У ворот на вас смотрят исподлобья. Старейшины больше не здороваются.', 'Старейшины хвалят вас при каждом случае. Префект спрашивает, чей вы человек.'] };
  const SEVERUS_M2 = 'В первый месяц к вам приходили с просьбами. Теперь приходят с подарками. Они уже знают, чего вы стоите. Или думают, что знают.';
  const ORDER2 = 'Префект в гневе: «Я поставил его у ворот, а он и там всё портит». В претории о вас больше не вспоминают добрым словом.';
  const WARN_SEVERUS = [{ by: null, text: 'Купцы понесут вам подарки, старейшины — жалобы, а Пилат потребует порядка.' },
    { by: null, text: 'Если город начнёт хвалить вас больше, чем его, я бы насторожился.' },
    { by: null, text: 'Держите шкалы наверху подальше от краёв.' }];
  const GOAL = 'Проживите три месяца на службе у Пилата. Пока от вашего слова зависит судьба других людей, найдите способ помочь собственной дочери.';
  // Пилат сам напоминает о себе в начале второго месяца — голос зависит от его доверия.
  function pilateNote(v) {
    return v >= 70 ? 'Вы служите усердно, и мне об этом докладывают. Но помните: в Кесарии один голос, и он мой.'
      : v <= 30 ? 'Мне доносят о вашей службе. Я жду от вас порядка, а не жалоб. Не заставляйте меня искать другого.'
      : 'Кесария спокойна, и я этим доволен. Продолжайте. И помните: из Рима смотрят на нас обоих.';
  }
  const doc = o => tap(Object.assign({ kind: 'doc' }, o));
  function layerInit(st) { st.extra = []; st.warned = {}; st.decisions = 0; st.post2 = false; st.notes = {}; st.letters = {}; st.reply = null; st.ledgers = 0; st.ringSold = false; st.demoKey = null; }
  // Финал: последние вести, письмо Пилата, (перстень), дом, последнее письмо жены, конец части.
  const CARGO = {
    left: 'Приказы на складе повторяются. Вы позволили гонцу уйти, прежде чем мы успели разобраться.',
    unchecked: 'Я поручил вам разобраться с грузами. Вы так и не выяснили, чья печать открывает мои склады.',
    delayed: 'Поддельные приказы вы нашли. Но почему человек с настоящим приказом так и не доставил зерно?',
    completed: 'Два поддельных приказа переданы мне. Настоящий груз доставлен. Теперь я знаю, с чего начать поиски виновных.' };
  function pilateLetter(F, post2) {
    const key = F.sextus_task || F.sextus_case, found = F.sextus_task === 'delayed' || F.sextus_task === 'completed';
    let cargo = CARGO[key] || 'Кто снимал печати со складских приказов, так и не ясно.';
    if (found && F.mission_m_seals === 'ok') cargo += ' Ваш Фабий узнал руку резчика. Его уже ищут.';
    if (post2) return 'Ваш отчёт я прочёл. ' + (found ? 'Поддельные распоряжения вы отыскали. Это я учту. Но службой у ворот я недоволен.' : cargo) + ' Я доверил вам ворота, потому что вы удержали город. Последние донесения заставили меня усомниться в своём решении. На этом ваша служба окончена.';
    return 'Ваш отчёт я прочёл. ' + cargo + ' Кесария прожила эти месяцы спокойнее, чем я ожидал. Можете ехать домой.';
  }
  const times = n => n === 1 ? 'один месяц' : n === 2 ? 'два месяца' : 'три месяца';
  function homeScreen(st) {
    const L = st.finL, F = L.flags, target = campaign.rome.target, money = L.wallet + (st.ringSold ? campaign.ring_value : 0);
    const home = money >= target
      ? ['Вы пересчитали серебро ещё раз. ' + coins(money) + '.', 'На дорогу, жильё и лекаря в Риме хватит. Поможет ли он Ливии, вы по-прежнему не знаете.']
      : ['В кошельке ' + coins(money) + '. До поездки в Рим не хватает ещё ' + (target - money) + '.', 'Три месяца вы находили серебро для чужих дорог, зерна и воды. Остаётся накопить на дорогу для своей дочери.'];
    const ps = F.short_physician || 0, fs = F.short_fuel || 0;
    const care = ps ? (ps === 1 ? 'Один месяц' : ps === 2 ? 'Два месяца' : 'Три месяца') + ' вы посылали лекарю меньше, чем он просил. Он приходил реже.' : 'Лекарю за все визиты заплачено сполна. Жена знает, чего вам это стоило.';
    const warm = fs ? 'Дома ' + times(fs) + ' топили одну комнату, и Ливия спала рядом с матерью.' : null;
    const extra = [];
    if (st.ringSold) extra.push('Перстень Зенона остался у ювелира в Кесарии.');
    if (st.reply === 'daughter') extra.push('Раковина для Ливии лежит в дорожной сумке.');
    if (st.reply === 'wife') extra.push('Последнее письмо жены вы положили поверх остальных. Теперь она пишет вам, как проходит каждый день, даже когда день тяжёлый.');
    return tap({ kind: 'home', id: 'fin_home', home: 3, final: true, lines: home.concat([care], warm ? [warm] : [], extra).map(t => ({ by: null, text: t })) });
  }
  function queueFinale(st, f) {
    const L = f.live, F = L.flags, target = campaign.rome.target;
    st.finL = L;
    const news = consequences(F, st.seed);
    st.news = news;
    st.extra.push(doc({ id: 'fin_news', who: SEVERUS, lines: [{ by: null, text: 'Сегодня вас сменят. Я собрал последние вести о людях, которых вы принимали. Думал, вы захотите узнать.' }].concat(news.map(x => ({ by: x[0], text: x[1] }))) }));
    if (F.transferred) st.extra.push(tap({ kind: 'letter', id: 'fin_pilate', hand: 'boss', who: PILATE.who, from: 'Письмо префекта', lines: [pilateLetter(F, st.post2)] }));
    else st.extra.push(doc({ id: 'fin_pilate', who: SEVERUS, lines: [{ by: null, text: 'Приказ префекта о вашем отстранении остаётся в силе. Сегодня кончается и служба у ворот. Завтра можете отправляться домой.' }].concat(F.lucius_post === 'watch_leader' ? [{ by: null, text: 'Луций просил передать: он запомнит, кто дал ему начать с простой службы.' }] : []) }));
    // Перстень — не серебро: продать его или нет, решает сам игрок, когда денег на Рим не хватает.
    if (F.malch_ring === true && L.wallet < target) st.extra.push({ kind: 'card', input: 'swipe', id: 'ring_sale', cont: false, who: person('Ювелир', 'рынок Кесарии', 'narod'),
      text: 'За этого орла дам двадцать динариев. Хорошая работа. Кажется, я даже знаю, кто его делал.' + (L.wallet + campaign.ring_value >= target ? ' С ними вам хватит на дорогу.' : '') + ' Продадите?', ask: null, quote: null,
      left: { label: 'Нет', hint: [], money: 0 }, right: { label: 'Да', hint: [], money: 1 }, tone: null, prop: null });
    st.extra.push(homeScreen(st));
  }
  function queueExtras(st) {
    const f = st.frame, L = f.live; if (!L) return;
    // Финал собирается перед последним письмом жены (или перед итогом, если письма нет).
    if ((f.kind === 'final' || (f.kind === 'card' && f.node.id === 'F05' && f.month === campaign.months.count && st.ledgers >= campaign.months.count)) && !st.notes.finale) { st.notes.finale = true; queueFinale(st, f); return; }
    if (f.kind === 'final') return;
    if (f.kind === 'demotion') { st.demoKey = f.key; for (const s of [0, 1]) st.warned[f.key + s + 'gate_chief'] = true; }
    // Предупреждения не опережают приказ о переводе.
    if (f.kind !== 'demotion') for (const k of SC) {
      const v = L.stats[k], side = v <= 10 ? 0 : v >= 90 ? 1 : -1, key = k + side + L.role;
      if (side < 0 || st.warned[key]) continue;
      st.warned[key] = true;
      st.extra.push(doc({ id: 'warn_' + key, tone: 'bell', scale: k, lines: [{ by: null, text: (L.role === 'gate_chief' ? WARN_GATE : WARN)[k][side] }] }));
    }
    // У ворот второй раз не понижают: за новый край — только гнев префекта.
    const prev = st.prev || L;
    if (L.role === 'gate_chief' && f.kind !== 'demotion' && !st.post2 && prev.role === 'gate_chief' && SC.some(k => (L.stats[k] <= 0 || L.stats[k] >= 100) && prev.stats[k] > 0 && prev.stats[k] < 100)) {
      st.post2 = true;
      st.extra.push(doc({ id: 'demotion2', tone: 'fall', title: 'Гнев префекта', caseTitle: 'Ворота', lines: [{ by: null, text: ORDER2 }] }));
    }
    // Луций встречает героя уже у ворот: после приказа и ведомости, перед первой воротной историей.
    if (f.kind === 'card' && /^G/.test(f.node.id) && !st.notes.lucius) {
      st.notes.lucius = true;
      const lp = L.flags.lucius_post;
      const say = lp === 'watch_leader' ? 'Господин, ваша смена заступает с рассветом. Помните, я просил взять меня простым стражником? Тогда я даже не знал, как закрывают эти ворота. Теперь я научу вас.'
        : lp === 'guard' || lp === 'junior' ? 'Господин, теперь мы служим у одних ворот. Я всё ещё простой стражник, как вы решили. Покажу вам, где тут дует сильнее всего.' : null;
      if (say) st.extra.push(doc({ id: 'lucius_gate', who: LUCIUS, lines: [{ by: null, text: say }] }));
    }
    if (f.kind === 'card' && f.node.id === 'G02_A' && L.flags.transferred && !st.notes.cargo) {
      st.notes.cargo = true;
      st.extra.push(doc({ id: 'cargo', who: person('Децим', 'стражник ворот', 'ag_guard', 'army'), lines: [{ by: null, text: 'Со склада у ворот дважды выдали зерно по одному приказу. Сегодня явился третий гонец с такой же печатью. Он ждёт у ворот. Вы ведь искали, куда пропадают казённые грузы?' }] }));
    }
    if (f.kind === 'card' && /^G04/.test(f.node.id) && !st.notes.rumor) {
      st.notes.rumor = true;
      st.extra.push(doc({ id: 'rumor_gate', who: person('Децим', 'стражник ворот', 'ag_guard', 'army'), lines: [{ by: null, text: 'Паломники в очереди спорят о человеке из Галилеи по имени Иисус. Один говорит: лекарь. Другой: пророк. Третий машет рукой: мало ли кто сейчас ходит по дорогам и собирает народ.' }] }));
    }
    if (f.kind === 'card' && f.month === 2 && L.role === 'deputy_prefect' && !st.notes.pilate) {
      st.notes.pilate = true;
      st.extra.push(doc({ id: 'severus_m2', who: SEVERUS, lines: [{ by: null, text: SEVERUS_M2 }] }));
      st.extra.push(tap({ kind: 'letter', id: 'pilate_note', hand: 'boss', who: PILATE.who, from: 'Записка префекта', lines: [pilateNote(L.stats.pilate)] }));
    }
  }
  // Вопросы себе в конце: из своих решений, без оценок и без верного ответа.
  const QUESTIONS = {
    person: [
      ['nathan', 'extradited', 'Писца Нафана увели люди Антипы. Что вы взвешивали, когда решали о нём?'],
      ['nathan', 'safe', 'Нафана вы людям Антипы не отдали. Что в его истории показалось вам правдой?'],
      ['kleon', 'protected', 'Клеон ждал решения под защитой стражи. Что вам было бы труднее всего на месте того, кто это решает?'],
      ['kleon', 'allowed_out', 'Клеон ушёл из города к дяде. Как вы думаете, что ждёт его дальше?'],
      ['courier_forgiven', true, 'Феликс сам признался, что прочёл письмо, и вы его простили. Что для вас значит такое признание?'],
      ['courier_forgiven', false, 'Феликс сам признался, и вы передали дело старшему. Что для вас значит чужое письмо?'],
      ['lucius_post', 'watch_leader', 'Луций дорос до смены у ворот. Когда вы сами брались за дело, к которому не были готовы?']],
    city: [
      ['dor_tax', 'relief', 'Вы простили селению у Дора сбор. Давали ли вы кому-то отсрочку в своей жизни? Что из этого вышло?'],
      ['dor_land', 'ceded', 'Семьи у Дора пашут свою бывшую землю уже на Симона. Что они потеряли, кроме земли?'],
      ['water_source', 'private_paid', 'Воду в южном квартале продают за плату. Как это решение выглядит из окна того квартала?'],
      ['water_source', 'public_purchase', 'Город выкупил источник. Что в этом решении далось легко, а что нет?'],
      ['grove_road', 'approved', 'Дорога прошла через оливы Матфия. Есть ли у вас место, которое вы не отдали бы ни за какую пользу?'],
      ['grove_road', null, 'Роща Матфия уцелела, а повозки идут в обход. Что вы цените выше скорости?']]
  };
  function reflect(st) {
    const F = st.finL.flags, seed = st.seed, out = [];
    const pick = (list, k) => list.length ? list[(seed + k) % list.length] : null;
    const match = q => q[1] === null ? F[q[0]] && F[q[0]] !== 'approved' : F[q[0]] === q[1];
    const self = [];
    if (F.malch_ring === true) self.push(['ring', 'Перстень Зенона всё ещё у вас. Что он для вас: золото на дорогу или обязательство?']);
    else if (F.malch_case || F.malch_expects_favor || F.malch_ring === false) self.push(['noring', 'Перстень Зенона вы у себя не оставили. Что вы тогда взвешивали?']);
    if (st.reply === 'wife') self.push(['wife', 'Вы просили жену писать правду, даже когда страшно. Кому вы сами могли бы написать такие слова?']);
    if (st.reply === 'daughter') self.push(['daughter', 'Вы написали Ливии о раковине. Что из детства вы помните так же ясно?']);
    const p = pick(QUESTIONS.person.filter(match), 0), c = pick(QUESTIONS.city.filter(match), 1), own = pick(self, 2);
    for (const q of [p, c]) if (q) out.push({ id: q[0] + '_' + q[1], text: q[2] });
    if (out.length < 2 && own) out.push({ id: own[0], text: own[1] });
    out.splice(2);
    out.push({ id: 'f05', text: 'Жена спрашивает, где найти Человека, о котором услышала. Что бы вы ей ответили?' });
    return out;
  }
  // «Что здесь правда»: коротко, с источниками; спорное названо спорным.
  const TRUTH = {
    real: [
      ['Понтий Пилат управлял Иудеей около десяти лет при Тиберии. Его должность — префект: так написано на камне с его именем, найденном в Кесарии в 1961 году (камень теперь в Музее Израиля).', 'Иосиф Флавий, Иудейские древности 18.4.2; надпись из Кесарии. Тацит позже называет его прокуратором (Анналы 15.44).'],
      ['Кесарию на берегу моря построил Ирод Великий: гавань, храм в честь кесаря, театр. Здесь жил префект.', 'Иосиф Флавий, Иудейская война 1.21.5–8; Иудейские древности 15.9.6.'],
      ['Легиона в Иудее тогда не было: службу несли вспомогательные отряды, набранные большей частью из местных язычников — из Кесарии и Себастии.', 'Иосиф Флавий, Иудейские древности 19.9.2.'],
      ['Бенефициарий — солдат, которого начальник освобождал от обычной службы для особых поручений.', 'Римская военная должность, известна по надписям.'],
      ['Пилат внёс в Иерусалим знамёна с изображениями кесаря и отступил, когда народ пять дней и ночей не уходил от его дома; он же взял деньги храма на водопровод, и это вызвало волнения.', 'Иосиф Флавий, Иудейская война 2.9.2–4; Иудейские древности 18.3.1–2.'],
      ['Ирод Антипа правил Галилеей и Переей как тетрарх, отдельно от префекта.', 'Лк 3:1; Иосиф Флавий, Иудейские древности 18.'],
      ['Об исцелении слуги сотника из Капернаума пишут Матфей и Лука, о сыне царедворца — Иоанн.', 'Мф 8:5–13; Лк 7:1–10; Ин 4:46–54.']],
    made: [
      ['Должности «заместитель префекта» не было. Герой, его семья, все просители и их истории придуманы.', ''],
      ['Жалованье, цены, пошлины и стоимость дороги в Рим — условные числа для игры.', ''],
      ['Раб в Риме считался имуществом хозяина. Правила, по которым раб мог искать защиты от жестокости у статуи императора, известны только со II века. История Клеона упрощена.', 'Гай, Институции 1.52–53.'],
      ['Слухи и письма о Иисусе придуманы как голоса современников. Слов от Его лица в игре нет.', '']],
    note: 'Обложка и портреты — художественные образы, не реконструкция одежды и оружия.' };
  // Карта без выбора с говорящим человеком отвечает короткой нейтральной репликой вместо «Далее».
  const nod = x => x.kind === 'doc' && x.who && x.id !== 'fin_news' && x.left && x.left.label === 'Далее'
    ? fold(x, x.id === 'intro' || x.id === 'lucius_gate' ? 'Хорошо' : 'Понятно') : x;
  const scr = st => nod(st.extra.length ? st.extra[0] : screenOf(st.frame, st));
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
    if (f.kind === 'ledger') return f.remittances.filter(r => !r.required && a.checked.includes(r.key)).map(r => r.key);
    if (f.kind === 'order') return a.team[0];
    return undefined;
  }
  function start(seed, opts) {
    const gen = play(seed >>> 0, opts || {}), st = { gen, seed: seed >>> 0, frame: null, done: false, met: new Map(), last: null, prev: null };
    layerInit(st);
    st.frame = gen.next().value;
    return st;
  }
  function step(st, a) {
    if (st.extra.length) {
      const x = st.extra[0]; if (!accepts(x, a)) return false;
      if (x.id === 'reply_home') {
        st.reply = a.side === 'right' ? 'daughter' : 'wife';
        st.extra.splice(1, 0, tap({ kind: 'letter', id: 'reply_letter', hand: 'father', from: 'Ваше письмо', lines: [REPLY[st.reply].letter] }));
      }
      if (x.id === 'ring_sale') {
        st.ringSold = a.side === 'right';
        const i = st.extra.findIndex(y => y.id === 'fin_home'); if (i > 0) st.extra[i] = homeScreen(st);
      }
      st.prev = st.frame.live; st.extra.shift(); return true;
    }
    const f = st.frame, scr = screenOf(f, st);
    if (f.kind === 'final' || !accepts(scr, a)) return false;
    if (f.kind === 'order') { const ag = f.live.agents[a.team[0]]; if (!ag || ag.busy) return false; }
    if (scr.input === 'swipe') st.decisions++;
    if (f.kind === 'card' && !isLetter(f.node)) { const w = who(f.node); if (w) { const m = st.met.get(w.key) || { who: w, first: f.month, times: 0, facts: [] }; m.times++;
      if (scr.input === 'swipe') m.facts.push('Месяц ' + f.month + '. ' + (MEMORY[f.node.id] ? MEMORY[f.node.id][a.side === 'right' ? 1 : 0] : '«' + (STORY[f.node.story_id] || '') + '»: вы ответили «' + (a.side === 'right' ? scr.right.label : scr.left.label) + '».'));
      st.met.set(w.key, m); } }
    if (f.kind === 'card' && isLetter(f.node)) st.letters[f.node.id] = letterLines(f, st).join(' ');
    if (f.kind === 'ledger') st.ledgers++;
    st.prev = f.live;
    const r = st.gen.next(reply(f, scr, a));
    st.frame = r.done ? Object.assign({}, f, { kind: 'final', wallet: r.value.wallet, target: campaign.rome.target }) : r.value;
    if (f.kind === 'intro') st.extra.push(doc({ id: 'intro2', who: SEVERUS, lines: WARN_SEVERUS, first: true }));
    if (f.kind === 'card' && f.node.id === 'F01') st.extra.push(doc({ id: 'goal', tone: 'name', title: 'Ваша цель', caseTitle: 'Три месяца', lines: [{ by: null, text: GOAL }] }));
    if (f.kind === 'card' && f.node.id === 'F02') st.extra.push({ kind: 'card', input: 'swipe', id: 'reply_home', cont: false, who: FELIX, text: 'Я выезжаю на рассвете. Ваша жена просила привезти хоть несколько слов от вас. А девочка велела спросить, помните ли вы, что обещали ей у ворот. Кому напишете?', ask: null, quote: null,
      left: { label: 'Жене', hint: [], money: 0 }, right: { label: 'Ливии', hint: [], money: 0 }, tone: null, prop: null });
    queueExtras(st);
    return true;
  }
  function replay(log) {
    log = log || [];
    // журнал прежних версий сценария — начать заново: старые ответы легли бы на другие карточки
    if (log.length && (log[0].t !== 'seed' || log[0].v !== VERSION)) log = [];
    const head = log[0] && log[0].t === 'seed' ? log[0] : { t: 'seed', seed: 1, v: VERSION };
    const st = start(head.seed, { replay: !!head.replay }), kept = log[0] && log[0].t === 'seed' ? [head] : [];
    for (const a of log.slice(kept.length)) if (step(st, a)) kept.push(a);
    return { st, screen: scr(st), log: kept };
  }
  // Несколько последних разборов: ход на обе стороны можно посчитать заранее, пока игрок думает.
  const memo = new Map();
  function current(log) {
    const k = JSON.stringify(log || []); let r = memo.get(k);
    if (!r) { r = replay(log); memo.set(k, r); if (memo.size > 4) memo.delete(memo.keys().next().value); }
    return r;
  }
  // Портреты следующих экранов: интерфейс декодирует их до того, как они понадобятся.
  function peek(ch) {
    const log = getLog(ch); if (!log.length || log[0].t !== 'seed' || log[0].v !== VERSION) return [];
    const r = current(log), acts = r.screen.input === 'swipe' ? [{ t: 'swipe', side: 'left' }, { t: 'swipe', side: 'right' }] : r.screen.input === 'tap' ? [{ t: 'tap' }] : [];
    return acts.map(a => { const x = current(r.log.concat([a])).screen; return x.who && x.who.portrait; }).filter(Boolean);
  }

  function view(r, chapterId) {
    const { st } = r, f = st.frame, L = f.live, prev = st.prev || L, post = POST[L.role] || POST.deputy_prefect;
    let screen = r.screen;
    if (screen.kind === 'finale' && st.finL) {
      const F = st.finL.flags, target = campaign.rome.target, money = st.finL.wallet + (st.ringSold ? campaign.ring_value : 0);
      screen = Object.assign({}, screen, { news: st.news || [], reflect: reflect(st),
        home: money >= target ? 'На дорогу Ливии в Рим собрано ' + money + ' из ' + coins(target) + '. Корабль из Кесарии уходит весной.' : 'На дорогу Ливии в Рим отложено ' + money + ' из ' + coins(target) + '.' });
    }
    const limit = f.month < campaign.months.gates_at ? campaign.months.deputy_screens[f.month - 1] : 0;
    const scales = SC.map(k => ({ id: k, label: LABEL[k] || k, value: L.stats[k], edge: L.stats[k] <= 0 || L.stats[k] >= 100 }));
    const finished = screen.kind === 'finale';
    const legacy = screen.kind === 'card' ? { id: screen.id, question: screen.text, person: null }
      : { id: screen.kind, question: ((screen.lines || [])[0] || {}).text || (screen.lines || [])[0] || screen.title || 'Итог месяца', person: null };
    const LET = { F01: 'Ливия у окна', F02: 'Другой лекарь', F03: 'Дорога в Рим', F04: 'Новое назначение', F05: 'Может быть, нам поискать Его?' };
    const got = Object.keys(st.letters);
    const keep = (got.length ? [{ id: 'letters', kind: 'scroll', icon: 'letters', title: 'Письма из дома · ' + got.length, lines: got.map(k => '«' + LET[k] + '». ' + st.letters[k]) }] : [])
      .concat(st.reply === 'daughter' ? [{ id: 'shell', kind: 'scroll', icon: 'shell', title: 'Раковина для Ливии', lines: ['Если приложить к уху, слышно море. Ливия просила привезти такую.'] }] : [])
      .concat(L.flags.malch_ring === true && !st.ringSold ? [{ id: 'ring', kind: 'scroll', icon: 'ring', title: 'Перстень Зенона', lines: ['Золотой перстень с орлом. Подарок ювелира Зенона. «Только знак уважения, не более».', 'Ювелиры оценили бы его в ' + campaign.ring_value + ' динариев. Это не серебро в кошельке: перстень ещё нужно продать.'] }] : []);
    // Сколько жалований ещё впереди: по числу уже закрытых ведомостей.
    const pays = Math.max(0, campaign.months.count - st.ledgers), nw = ['', 'одно жалованье', 'два жалованья', 'три жалованья'];
    const ps = L.flags.short_physician || 0, fs = L.flags.short_fuel || 0;
    const careLine = st.ledgers ? (ps ? 'Лекарю вы ' + (ps === 1 ? 'один раз' : ps + ' раза') + ' посылали меньше.' : 'Лекаря вы оплачивали полностью.') + (fs ? ' На дровах сэкономили ' + (fs === 1 ? 'один раз' : fs + ' раза') + '.' : '') : null;
    const rome = L.flags.family_rome_plan_known ? [{ id: 'rome', kind: 'scroll', icon: 'ship', title: 'Дорога Ливии в Рим', lines: ['Дорога морем, жильё и помощь лекаря обойдутся семье в ' + campaign.rome.target + ' динариев.',
      pays ? 'Сейчас отложено ' + L.wallet + '. До конца службы осталось ' + nw[pays] + '. Всё, что остаётся после пересылок семье, копится на дорогу.' : 'Все три жалованья получены. На дорогу собрано ' + coins(L.wallet) + '.'].concat(careLine ? [careLine] : []) }] : [];
    // Шансы агента по той же формуле, что в симуляторе: сила + умение + помощники + бросок 0..2 ≥ сложность.
    const mission = f.kind === 'order' ? campaign.missions.find(m => m.id === f.mission) : null;
    const odds = a => { if (!mission) return null; const c = campaign.agents[a.index];
      const bonus = (mission.fit[c.skill] || 0) + (mission.helpers || []).filter(h => h.values.includes(L.flags[h.flag])).reduce((x, h) => x + h.bonus, 0);
      const k = [0, 1, 2].filter(r => a.pts + bonus + r >= mission.need).length;
      return { chance: k / 3, label: ['Не справится один', 'Рискованно', 'Хорошие шансы', 'Подходящий человек'][k] }; };
    return {
      title: 'Заместитель Пилата', chapterId, v: 20, command: 'choose', act: 'act',
      scales, items: [legacy], index: 0, finished, screen,
      hud: { name: post.label, post: post.key, postLabel: 'Кесария · месяц ' + f.month, purse: L.wallet, scales, shift: f.month,
        turn: Math.min(limit, L.monthCards + 1), turns: limit, rule: '', orders: null },
      table: { desk: post.desk, drawing: null, prop: null },
      agents: L.agents.map(a => { const c = campaign.agents[a.index], i = AGENT_INFO[c.key], rank = campaign.agent_ranks[a.rank];
        return { index: a.index, key: c.key, name: c.name, skill: i.skill, odds: odds(a), portrait: A + i.head + '.webp', full: A + i.head + '.webp', free: !a.busy, dismissed: false, onMission: !!a.busy,
          facts: [rank[0].toUpperCase() + rank.slice(1) + ' · сила ' + a.pts + ' · ' + i.skill].concat(i.facts) }; }),
      arrows: st.decisions < 10, hintLabels: st.decisions < 6,
      desk: [{ id: 'purse', kind: 'purse', title: 'Кошель', amount: L.wallet, entries: L.money.map(m => ({ label: m.label, amount: m.delta })) }].concat(rome, keep),
      dossier: [PILATE].concat([...st.met.values()].map(m => ({ key: m.who.key, who: m.who, first: m.first, times: m.times, facts: m.facts.slice(-4) }))),
      case: [], scaleHelp: HELP, truth: TRUTH,
      delta: { scales: SC.map(k => ({ id: k, d: L.stats[k] - prev.stats[k] })), purse: L.wallet - prev.wallet },
      ending: finished ? 'gate' : null, turnsMade: r.log.length, log: r.log.length
    };
  }

  const getLog = ch => BSA.storage.get(id, ch, []);
  const setLog = (ch, l) => BSA.storage.set(id, ch, l);
  // Игра открыта сразу. Прочитать все 21 главу Иоанна — только рекомендация (её показывает экран игры).
  const unlocked = () => true;
  // Повторная партия (после первого финала) начинается иначе: постановочный ряд сохраняет только Елиазара.
  const seeded = log => log.length && log[0].t === 'seed' && log[0].v === VERSION ? log : [{ t: 'seed', seed: ((Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0) || 1, v: VERSION, replay: !!BSA.storage.get(id, 'played', false) }];
  function push(ch, action) {
    const log = seeded(getLog(ch)), r = current(log);
    if (!accepts(r.screen, action) || r.screen.kind === 'finale') return false;
    const next = r.log.concat([action]);
    if (current(next).screen.kind === 'finale') BSA.storage.set(id, 'played', true);
    return setLog(ch, next);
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
    id, name: 'Заместитель Пилата', version: '8.0.0', kind: 'tool', levels: [3],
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
      peek({ chapterId = 'JHN.18' }) { return unlocked(chapterId) ? peek(chapterId) : []; },
      choose({ chapterId = 'JHN.18', choice }) { if (!unlocked(chapterId) || !['yes', 'no'].includes(choice)) return false; const a = legacyAction(current(seeded(getLog(chapterId))).screen, choice); return !!a && push(chapterId, a); }
    }
  });
  if (typeof window !== 'undefined') window.BSA_GAME = { replay, campaign, play, screenOf, VERSION, session(seed, opts) { const st = start(seed == null ? 1 : seed, opts); return { st, get screen() { return scr(st); }, get extra() { return st.extra.length > 0; }, get frame() { return st.frame; }, act(a) { return step(st, a); } }; } };
})(window.BSA);
