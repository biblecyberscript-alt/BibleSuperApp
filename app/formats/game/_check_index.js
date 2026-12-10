// «Чьё имя останется» v7 — формат «Игровой режим» (bsa.game).
// Сборка: node formats/game/build7.mjs (src/game7.js + narrative/v7/data/*.json → index.js). Схема данных — narrative/v7/SCHEMA.md.
// Партия — генератор: yield экран → действие игрока. Ход хранится журналом действий, состояние — повтором журнала.
(function (BSA) {
  'use strict';
  const DATA = {"common":{"hero":{"name":"Луций","fullName":"Луций Теренций"},"scales":[{"id":"rome","label":"Рим","help":"0: начальство бросит тебя. 100: начальство потребует защищать своих любой ценой.","warnLow":"Близко к нулю: начальство бросит тебя.","warnHigh":"Близко к пределу: начальство потребует защищать своих любой ценой."},{"id":"temple","label":"Храм","help":"0: власти Храма откажут в помощи. 100: они потребуют подчинять решения их воле.","warnLow":"Близко к нулю: власти Храма откажут в помощи.","warnHigh":"Близко к пределу: они потребуют подчинять решения их воле."},{"id":"people","label":"Народ","help":"0: люди отвернутся от тебя. 100: толпа потребует карать названных ею врагами.","warnLow":"Близко к нулю: люди отвернутся от тебя.","warnHigh":"Близко к пределу: толпа потребует карать названных ею врагами."},{"id":"treasury","label":"Казна","help":"0: на службу нет денег. 100: сборщики требуют всё больше денег с людей.","warnLow":"Близко к нулю: на службу нет денег.","warnHigh":"Близко к пределу: сборщики требуют всё больше денег с людей."}],"characters":{"tirza":{"name":"Тирца","role":"Дочь перевозчицы","portrait":"narod","tone":"people","facts":[{"text":"Носит синий шнурок на запястье.","when":"default"},{"text":"Мать учила её править лодкой.","when":"flag:terens_mother"},{"text":"Прячет кошель в подоле.","when":"flag:tirza_purse_seen"},{"text":"Сохранила кошель, когда солдаты отняли остальные.","when":"flag:mother_met"},{"text":"Боится, что солдат найдёт дом матери.","when":"shift:4"}]},"flav":{"name":"Флавий","role":"Центурион","portrait":"bravus","tone":"army","facts":[{"text":"Постукивает по пряжке.","when":"default"},{"text":"Не любит спорить с солдатами при чужих.","when":"flag:guard_withdrawn"},{"text":"Узнал серый плащ у переправы.","when":"flag:cloak_recognized"}]},"marcellus":{"name":"Марцелл","role":"Откупщик","portrait":"numeriy","tone":"treasury","facts":[{"text":"Крутит перстень, называя человека другом.","when":"shift:2"},{"text":"На узле кошеля остался красный воск его перстня.","when":"flag:purse_examined"},{"text":"Выкупил деньги у солдата, зная, кому они принадлежат.","when":"flag:varro_pays_news"},{"text":"Марцелла видели с солдатом у переправы.","when":"flag:prisk_soldier","rumor":true}]},"damaris":{"name":"Дамарис","role":"Жена Луция","portrait":"none","tone":"people","facts":[{"text":"Разглаживает край ткани перед вопросом.","when":"default"},{"text":"Оставляет Теренсу последний кусок лепёшки.","when":"shift:2"},{"text":"Её брошь у заимодавца.","when":"flag:brooch_known"}]},"terens":{"name":"Теренс","role":"Племянник Луция","portrait":"ag_felix","tone":"people","facts":[{"text":"Чинит ремешок, когда ему не дают дела.","when":"default"},{"text":"Шутит о коне, когда боится.","when":"flag:terens_flav"},{"text":"Тирца взяла с него слово молчать.","when":"shift:3"},{"text":"Знает имя солдата от Тирцы.","when":"flag:terens_name"}]},"prisk":{"name":"Приск","role":"Ветеран и помощник","portrait":"ag_priscus","tone":"own","facts":[{"text":"Считает шаги до двери.","when":"default"},{"text":"Берётся за одно дело за раз.","when":"shift:2"},{"text":"Служил с хозяином серого плаща.","when":"flag:prisk_old_comrade"}]},"azar":{"name":"Азар","role":"Самарянский перевозчик","portrait":"ammon","tone":"people","facts":[{"text":"Считает узлы на верёвке.","when":"default"},{"text":"Вёз деньги нескольких семей.","when":"flag:families_money"},{"text":"Отказал Хадассе в воде.","when":"flag:azar_refused"},{"text":"Сам принёс Хадассе кувшин.","when":"flag:azar_water"}]},"varro":{"name":"Варрон","role":"Бывший служивый, посланец путников","portrait":"severus","tone":"people","facts":[{"text":"Складывает концы пояса перед разговором.","when":"shift:3"},{"text":"Потерял службу за чужой проступок.","when":"flag:varro_met"},{"text":"Узнал Луция, который тогда промолчал.","when":"flag:varro_met"},{"text":"Сохранил имя виновного покровителя.","when":"shift:4"}]},"eliav":{"name":"Элиав","role":"Посланец Храма","portrait":"avdiy","tone":"temple","facts":[{"text":"Поправляет край плаща.","when":"default"}]},"hadasa":{"name":"Хадасса","role":"Паломница","portrait":"narod","tone":"people","facts":[{"text":"Перевязывает кувшин тканью.","when":"default"}]},"decim":{"name":"Децим","role":"Стражник у ворот","portrait":"ag_guard","tone":"army","facts":[{"text":"Перекладывает палку из руки в руку.","when":"default"}]},"rufa":{"name":"Руфа","role":"Торговка на рынке","portrait":"narod","tone":"people","facts":[{"text":"Стирает соль с ладоней.","when":"default"}]},"felix":{"name":"Феликс","role":"Носильщик","portrait":"ag_felix","tone":"people","facts":[{"text":"Поправляет верёвку на плече.","when":"default"}]},"kord":{"name":"Корд","role":"Старший сборщик","portrait":"malchus","tone":"treasury","facts":[{"text":"Греет монету в ладони.","when":"default"}]},"mother":{"name":null,"role":"Мать Тирцы","portrait":"narod","tone":"people","facts":[{"text":"Завязывает лодочный узел на ощупь.","when":"default"}]},"messenger":{"name":null,"role":"Гонец","portrait":"roman","tone":"boss","facts":[{"text":"Стряхивает дорожную пыль, прежде чем заговорить.","when":"default"}]},"pilate":{"name":"Пилат","role":"Префект","portrait":"pilate","tone":"boss","facts":[{"text":"Не выпускает перстень из руки.","when":"default"}]}},"agents":["prisk","terens"],"posts":{"deputy":{"label":"Заместитель префекта","place":"Кесария, дворец у моря","desk":"praetorium","salary":100},"gate":{"label":"Старший у ворот","place":"Иерусалим","desk":"gate","salary":40},"market":{"label":"Смотритель рынка","place":"Кесария","desk":"market","salary":35},"toll":{"label":"Мытарь на заставе","place":"Дорога через Самарию","desk":"toll","salary":30}},"fall":{"loophole":"fall_marcellus_offer","toPost":{"rome":"gate","temple":"gate","people":"market","treasury":"toll"},"cause":{"rome_0":"fall_rome_0","rome_100":"fall_rome_100","temple_0":"fall_temple_0","temple_100":"fall_temple_100","people_0":"fall_people_0","people_100":"fall_people_100","treasury_0":"fall_treasury_0","treasury_100":"fall_treasury_100"},"transfer":{"gate":"transfer_gate","market":"transfer_market","toll":"transfer_toll"},"localLoss":{"gate":"local_loss_gate","market":"local_loss_market","toll":"local_loss_toll"}},"ledger":{"startPurse":40,"items":[{"id":"rent","label":"Хозяину за комнату","cost":20,"locked":true},{"id":"bread","label":"Хлеб на месяц","cost":15},{"id":"oil","label":"Масло для лампы","cost":5},{"id":"doctor","label":"Лекарю за кашель","cost":20,"fromShift":2}],"unpaid":{"bread":{"flag":"hungry"},"oil":{"flag":"cold"},"doctor":{"flag":"cough_worse"}}},"finale":{"title":"Конец первой части","lines":["Дорога к Пасхе ведёт в Иерусалим.","Варрон ищет тех, кто согласится свидетельствовать."],"plate":"Следующая колода · Часть II · Пасха в Иерусалиме"}},"shifts":[{"shift":1,"rule":"Не дай солдатам и городу взяться за палки.","cards":[{"id":"s1_intro","kind":"scene","slot":"intro","label":"Дальше","panels":[{"by":"Пилат","text":"Мне пора. Луций, останешься за меня.","shows":"Пилат у коня перед дворцом у моря."},{"by":"Пилат","text":"Вернусь с приливом. Печать пока у тебя.","shows":"Пилат передаёт Луцию печать."},{"by":"Приск","text":"Корабль ещё виден, а Флавий уже идёт сюда.","shows":"Парус в море; солдаты ведут девушку."},{"by":"Флавий","text":"У неё кошель. Она твердит, что мои его отняли.","shows":"Тирца с синим шнурком между солдатами."}]},{"id":"s1_news_held","kind":"scene","slot":"before2","requires":"flag:tirza_held","lines":[{"by":"Приск","text":"Тирцу заперли у ворот. Мать всё ещё ищет её на пристани."}]},{"id":"s1_news_free","kind":"scene","slot":"before2","requires":"flag:tirza_free","lines":[{"by":"Приск","text":"Тирца вышла со двора. Солдаты у ворот плюют ей вслед."}]},{"id":"s1_news_mother","kind":"scene","slot":"before3","requires":"flag:terens_mother","lines":[{"by":"Приск","text":"Теренс добежал до переправы. Мать Тирцы расспрашивала его о синем шнурке."}]},{"id":"s1_news_flav","kind":"scene","slot":"before3","requires":"flag:terens_flav","lines":[{"by":"Приск","text":"Теренс добежал до ворот. Флавий выставил его смотреть за дорогой."}]},{"id":"s1_news_guard","kind":"scene","slot":"before4","requires":"flag:guard_remains","lines":[{"by":"Приск","text":"У ворот палками разбили прилавок. Торговец лежит рядом, люди зовут лекаря."}]},{"id":"s1_news_withdrawn","kind":"scene","slot":"before4","requires":"flag:guard_withdrawn","lines":[{"by":"Приск","text":"Солдаты отошли. У ворот подняли опрокинутую корзину, люди расходятся."}]},{"id":"s1_flav_girl","slot":1,"post":"any","speaker":"flav","text":"Мои схватили девчонку с кошелём, а она винит их в грабеже. Видишь? Солдаты смотрят на тебя и сжимают палки.","ask":"Отпустить?","left":{"label":"Нет","effects":{"rome":10,"people":-10},"flags":["tirza_held"]},"right":{"label":"Да","effects":{"rome":-10,"people":10},"flags":["tirza_free"]},"desk":[{"id":"blue_cord","kind":"item","title":"Синий шнурок","lines":["На шнурке лодочный узел. Мать Тирцы завязывала такой у причала."]}]},{"id":"s1_terens_errand","slot":2,"post":"any","speaker":"terens","text":"Тирца просила передать матери весть о синем шнурке. Флавий велел мне быть у ворот к закату. К переправе и обратно я не успею.","ask":"Куда бежать?","left":{"label":"К матери","effects":{"people":5,"rome":-5},"flags":["terens_mother"]},"right":{"label":"К Флавию","effects":{"rome":5,"people":-5},"flags":["terens_flav"]},"variants":[{"when":"flag:tirza_held","text":"Тирца из-за решётки просила передать матери весть о синем шнурке. Флавий велел мне быть у ворот к закату. К переправе и обратно я не успею.","ask":"Куда бежать?"},{"when":"flag:tirza_free","text":"Тирца просила передать матери весть о синем шнурке. Флавий велел мне быть у ворот к закату. К переправе и обратно я не успею.","ask":"Куда бежать?"}]},{"id":"s1_flav_gate","slot":3,"post":"any","speaker":"flav","text":"У ворот кричат про девчонку. Мои уже взялись за палки.","ask":"Увести солдат?","left":{"label":"Нет","effects":{"rome":5,"people":-10},"flags":["guard_remains"]},"right":{"label":"Да","effects":{"rome":-10,"people":5},"flags":["guard_withdrawn"]}},{"id":"s1_damaris_shelter","slot":4,"post":"any","speaker":"damaris","text":"Тирце негде спать. У нас есть циновка Теренса. Вчера солдаты заглянули даже в кувшин у соседей.","ask":"Пустим её?","left":{"label":"Нет","effects":{},"flags":["home_refused"]},"right":{"label":"Да","effects":{"rome":-5},"flags":["home_shelter"]},"variants":[{"when":"flag:tirza_held","text":"Тирца за решёткой. Попрошу Флавия отдать её нам под присмотр? Вчера солдаты заглянули даже в кувшин у соседей.","ask":"Просить за неё?"},{"when":"flag:tirza_free","text":"Тирце негде спать. У нас есть циновка Теренса. Вчера солдаты заглянули даже в кувшин у соседей.","ask":"Пустим её?"}]},{"id":"s1_home_dock","slot":"home","post":"any","speaker":"terens","text":"На пристани мне дадут работу с рассвета. Сапожник просит пять монет за подошвы, а босиком на мокрых досках я сорвусь. Пустишь меня?","ask":"Пустить на пристань?","left":{"label":"Нет","effects":{},"flags":["dock_refused"]},"right":{"label":"Да","effects":{},"flags":["dock_allowed"],"purse":-5,"money":{"label":"Подошвы Теренсу"}},"variants":[{"when":"flag:home_shelter && flag:tirza_held","text":"Мать пошла к стражникам просить за Тирцу. На пристани мне дадут работу с рассвета. Сапожник просит пять монет за подошвы, а босиком на мокрых досках я сорвусь. Пустишь меня?"},{"when":"flag:home_shelter && flag:tirza_free","text":"Мать постелила Тирце у стены. На пристани мне дадут работу с рассвета. Сапожник просит пять монет за подошвы, а босиком на мокрых досках я сорвусь. Пустишь меня?"},{"when":"flag:home_refused && flag:tirza_held","text":"Мать вернулась от решётки: Тирца остаётся там. На пристани мне дадут работу с рассвета. Сапожник просит пять монет за подошвы, а босиком на мокрых досках я сорвусь. Пустишь меня?"},{"when":"flag:home_refused && flag:tirza_free","text":"Тирца ушла к переправе. На пристани мне дадут работу с рассвета. Сапожник просит пять монет за подошвы, а босиком на мокрых досках я сорвусь. Пустишь меня?"}]},{"id":"s1_home","kind":"home","slot":"home","preLines":[{"by":"Дамарис","text":"Хозяин комнаты приходил за платой. Я велела ему зайти утром."},{"by":"Теренс","text":"Я починил ремешок. Теперь он рвётся с другого конца."}],"lines":[],"lineEvents":[{"when":"flag:paid_bread","lines":[{"by":"Дамарис","text":"Хлеб на месяц у нас есть. Утром испеку лепёшки."}]},{"when":"flag:hungry","lines":[{"by":"Дамарис","text":"Хлеба на месяц не купили. Завтра попрошу взаймы у соседки."}]},{"when":"flag:terens_mother","lines":[{"by":"Теренс","text":"Мать Тирцы услышала про шнурок. Она всё ждёт у переправы."}]},{"when":"flag:terens_flav","lines":[{"by":"Теренс","text":"Я был у ворот к закату. Флавий велел ждать его завтра."}]},{"when":"flag:dock_allowed && flag:cold","lines":[{"by":"Теренс","text":"Подошвы отнёс сапожнику. Масла нет. Я найду циновку и в темноте."}]},{"when":"flag:dock_allowed && !flag:cold","lines":[{"by":"Теренс","text":"Подошвы отнёс сапожнику. На рассвете пойду к пристани."}]},{"when":"flag:dock_refused && flag:cold","lines":[{"by":"Теренс","text":"Хозяину пристани я отказал. Масла нет. Я найду циновку и в темноте."}]},{"when":"flag:dock_refused && !flag:cold","lines":[{"by":"Теренс","text":"Хозяину пристани я отказал. Он возьмёт другого."}]},{"when":"flag:home_shelter && flag:tirza_held","lines":[{"by":"Дамарис","text":"Тирца за решёткой. Стражник обещал передать Флавию мою просьбу."}]},{"when":"flag:home_shelter && flag:tirza_free","lines":[{"by":"Дамарис","text":"Тирца у нас, спит на циновке у стены."}]},{"when":"flag:home_refused && flag:tirza_held","lines":[{"by":"Дамарис","text":"Тирца за решёткой. Я передам матери, что мы не можем её взять."}]},{"when":"flag:home_refused && flag:tirza_free","lines":[{"by":"Дамарис","text":"Тирца ушла к переправе искать мать. Я передам, что мы не можем её взять."}]}]}]}]};
  const id = 'bsa.game', open = 'page:game';
  const SC = ['rome', 'temple', 'people', 'treasury'];
  const A = 'formats/game/assets/';
  const PILATE = 'assets/chars/pontius-pilate.webp';
  const DESK_OF = { deputy: 'praetorium', gate: 'gate', market: 'market', toll: 'toll' };

  // ---------- условия ----------
  function compile(c) {
    c = String(c == null ? 'default' : c).trim();
    const alt = c.split(/\s*\|\s*/);
    if (alt.length > 1) { const t = alt.map(compile); return s => t.some(f => f(s)); }
    const all = c.split(/\s*&&\s*/);
    if (all.length > 1) { const t = all.map(compile); return s => t.every(f => f(s)); }
    if (c === 'default' || c === '') return () => true;
    if (c === 'fell') return s => s.fell;
    if (c === '!fell') return s => !s.fell;
    if (c.startsWith('!flag:')) { const f = c.slice(6); return s => !s.flags.has(f); }
    if (c.startsWith('flag:')) { const f = c.slice(5); return s => s.flags.has(f); }
    if (c.startsWith('!post:')) { const p = c.slice(6); return s => s.post !== p; }
    if (c.startsWith('post:')) { const p = c.slice(5); return s => s.post === p; }
    if (c.startsWith('shift:')) { const n = +c.slice(6); return s => s.shift === n; }
    let m = /^scale:(\w+)(>=|<=|<|>)(\d+)$/.exec(c);
    if (m) { const i = SC.indexOf(m[1]), n = +m[3], op = m[2]; return s => op === '>=' ? s.scales[i] >= n : op === '<=' ? s.scales[i] <= n : op === '<' ? s.scales[i] < n : s.scales[i] > n; }
    m = /^purse(>=|<)(\d+)$/.exec(c);
    if (m) { const n = +m[2]; return m[1] === '>=' ? s => s.purse >= n : s => s.purse < n; }
    console.warn('bsa.game: неизвестное условие', c);
    return () => false;
  }
  const memoC = new Map();
  const test = (c, S) => { if (c == null) return true; let f = memoC.get(c); if (!f) { f = compile(c); memoC.set(c, f); } return f(S); };

  let GAME = null;
  function load() {
    if (GAME) return GAME;
    const C = DATA.common, byId = new Map();
    const shifts = (DATA.shifts || []).slice().sort((a, b) => a.shift - b.shift);
    shifts.forEach(sh => (sh.cards || []).forEach(c => byId.set(c.id, Object.assign({ shift: sh.shift }, c))));
    GAME = { C, shifts, byId, chars: C.characters || {} };
    return GAME;
  }

  // ---------- состояние ----------
  function newState(G) {
    return { shift: 0, post: 'deputy', fell: false, loopholeUsed: false, scales: [50, 50, 50, 50], purse: (G.C.ledger || {}).startPurse || 40,
      debt: 0, flags: new Set(), met: new Map(), desk: [], money: [], startPurse: (G.C.ledger || {}).startPurse || 40, turns: 0, warned: 0,
      slot: 0, slots: 0, rule: '', finished: false, ending: null, lastDelta: [0, 0, 0, 0], lastPurse: 0, log: [] };
  }
  const nameOf = (G, sp) => typeof sp === 'string' ? (G.chars[sp] || { name: sp, role: '' }) : sp;
  function who(G, sp) {
    if (!sp) return null;
    const ch = nameOf(G, sp), key = typeof sp === 'string' ? sp : (ch.name || ch.role);
    const portrait = ch.portrait === 'none' ? null : ch.portrait === 'pilate' ? PILATE : A + (ch.portrait || 'narod') + '.webp';
    return { key, role: ch.role || '', name: ch.name || null, label: [ch.role, ch.name].filter(Boolean).join(' '), portrait, tone: ch.tone || 'people' };
  }
  const line = (l, S) => {
    const sub = t => String(t).replace(/\{(\w+)\}/g, (k, n) => n === 'purse' ? S.purse : n === 'hero' ? (S.hero || '') : k);
    return typeof l === 'string' ? { by: null, text: sub(l) } : { by: l.by || null, text: sub(l.text != null ? l.text : l.caption || '') };
  };
  function money(S, amount, label) { if (amount) S.money.push({ label: label || (amount > 0 ? 'Доход' : 'Расход'), amount }); }
  function changePurse(S, d) { S.purse += d; if (S.purse < 0) { S.debt += -S.purse; S.purse = 0; } }
  function apply(S, ch) {
    if (!ch) return;
    const e = ch.effects || {};
    SC.forEach((k, i) => { S.scales[i] += e[k] || 0; });
    if (ch.purse) { changePurse(S, ch.purse); }
    (ch.flags || []).forEach(f => S.flags.add(f));
    (ch.unflags || []).forEach(f => S.flags.delete(f));
    (ch.desk || []).forEach(o => { if (!S.desk.some(x => x.id === o.id)) S.desk.push(Object.assign({ kind: 'item' }, o)); });
  }
  const edgeOf = S => { const i = S.scales.findIndex(v => v <= 0 || v >= 100); return i < 0 ? null : { i, id: SC[i], edge: S.scales[i] <= 0 ? 0 : 100 }; };

  // ---------- партия ----------
  function* play(G, S) {
    const C = G.C;
    S.hero = (C.hero || {}).name || '';
    function* ask(screen) {
      for (;;) { const a = yield screen; if (a) return a; }
    }
    function side(ch) {
      const e = ch.effects || {};
      const hint = SC.map(k => ({ id: k, size: Math.abs(e[k] || 0) })).filter(h => h.size).map(h => ({ id: h.id, size: h.size > 10 ? 2 : 1 }));
      return { label: ch.label || 'Дальше', hint, money: ch.purse ? (ch.purse > 0 ? 1 : -1) : 0 };
    }
    function meet(sp) {
      if (!sp) return; const w = who(G, sp), m = S.met.get(w.key) || { who: w, first: S.shift, times: 0 };
      m.times++; S.met.set(w.key, m);
    }
    function* decide(card) {
      const v = (card.variants || []).find(x => test(x.when, S)) || {};
      const sp = v.speaker || card.speaker;
      const sc = { kind: 'card', input: 'swipe', id: card.id, cont: !!card.cont, who: who(G, sp), text: line(v.text || card.text || '', S).text,
        ask: v.ask || card.ask || null, quote: card.quote || null, left: side(card.left), right: side(card.right),
        tone: card.tone || null, prop: card.prop || null };
      let a; do { a = yield* ask(sc); } while (a.t !== 'swipe' || (a.side !== 'left' && a.side !== 'right'));
      const ch = card[a.side];
      S.turns++;
      if (!card.cont) meet(sp);
      apply(S, { desk: card.desk });
      apply(S, ch);
      if (ch.purse) money(S, ch.purse, ch.money || (sc.who ? sc.who.label : null));
      S.log.push({ card: card.id, side: a.side });
      if (ch.next && G.byId.get(ch.next)) return yield* decide(G.byId.get(ch.next));
      return { card, side: a.side };
    }
    function* scene(sc, extra) {
      apply(S, sc);
      if (!sc.speaker && sc.lines && sc.lines[0] && sc.lines[0].by) { const k = Object.keys(G.chars).find(x => G.chars[x].name === sc.lines[0].by); if (k) sc = Object.assign({}, sc, { speaker: k }); }
      if (sc.speaker) meet(sc.speaker);
      const panels = (sc.panels || []).map(p => ({ by: p.by || null, text: line(p.text != null ? p.text : p.caption || '', S).text, shows: p.shows || '' }));
      const lines = (sc.lines || []).map(l => line(l, S)).concat(((sc.lineEvents || []).filter(e => test(e.when, S)).flatMap(e => e.lines)).map(l => line(l, S)));
      const lb = sc.label || 'Дальше';
      const scr = Object.assign(panels.length
        ? { kind: 'cutscene', id: sc.id, hand: sc.hand || null, panels }
        : { kind: 'doc', id: sc.id, who: who(G, sc.speaker), lines }, { input: 'tap', left: { label: lb, hint: [], money: 0 }, right: { label: lb, hint: [], money: 0 } }, extra || {});
      if (panels.length && lines.length) scr.lines = lines;
      let a; do { a = yield* ask(scr); } while (a.t !== 'tap' && a.t !== 'swipe');
    }
    function* bells() {
      for (let i = 0; i < 4; i++) {
        if (S.warned & (1 << i)) continue;
        const v = S.scales[i], d = (C.scales || [])[i] || {};
        const txt = v <= 15 ? d.warnLow : v >= 85 ? d.warnHigh : null;
        if (txt) { S.warned |= 1 << i; yield* scene({ id: 'bell_' + SC[i], lines: [txt], label: 'Понятно' }, { tone: 'bell', scale: SC[i] }); }
      }
    }
    // Край шкалы: кризис → лазейка (одна за партию) → понижение (одно за партию) → дальше местная потеря
    function* edges() {
      for (let guard = 0; guard < 3; guard++) {
        const e = edgeOf(S); if (!e) return;
        const F = C.fall || {}, key = e.id + '_' + e.edge;
        if (S.fell) {
          const loss = G.byId.get((F.localLoss || {})[S.post]);
          S.scales[e.i] = 50;
          if (loss) yield* scene(loss, { tone: 'fall', scale: e.id }); else yield* scene({ id: 'loss', lines: [(C.scales[e.i] || {}).label + ': беда на этом месте. Пришлось уступить.'] }, { tone: 'fall', scale: e.id });
          continue;
        }
        const cause = G.byId.get((F.cause || {})[key]);
        if (cause) yield* scene(cause, { tone: 'fall', scale: e.id, edge: e.edge });
        if (!S.loopholeUsed && F.loophole && G.byId.get(F.loophole)) {
          S.loopholeUsed = true;
          const r = yield* decide(Object.assign({ tone: 'loophole' }, G.byId.get(F.loophole)));
          if (r.side === 'right') { S.scales[e.i] = 50; S.flags.add('loophole_taken'); continue; }
        }
        // понижение
        const to = (F.toPost || {})[e.id] || 'gate';
        S.fell = true; S.post = to; S.scales = [50, 50, 50, 50]; S.flags.add('fell_' + e.id); S.flags.add('post_' + to);
        const tr = G.byId.get((F.transfer || {})[to]);
        if (tr) yield* scene(tr, { tone: 'transfer', to });
        return;
      }
    }
    const pick = (cards, slot) => cards.find(c => c.slot === slot && (c.post == null || c.post === 'any' || c.post === S.post) && test(c.requires, S) && !c.cont);
    function* home(sh) {
      const L = C.ledger || {}, hm = sh.cards.find(c => c.kind === 'home');
      if (hm && (hm.preLines || []).length) yield* scene({ id: hm.id + '_pre', lines: hm.preLines }, { home: sh.shift, pre: true, kindOver: 'home' });
      // итог месяца
      const post = C.posts[S.post] || {}, salary = post.salary || 0, lower = S.post !== 'deputy';
      const shiftMoney = S.money.slice(), start = S.startPurse;
      changePurse(S, salary);
      const cost = it => typeof it.cost === 'number' ? it.cost : (it.cost || {})[lower ? 'lower' : 'deputy'] || 0;
      const items = (L.items || []).filter(it => !it.fromShift || sh.shift >= it.fromShift).filter(it => test(it.when, S));
      const rent = items.find(it => it.locked), rentDue = rent ? cost(rent) : 0, rentPaid = Math.min(S.purse, rentDue);
      changePurse(S, -rentPaid);
      const opt = items.filter(it => !it.locked).map(it => ({ id: it.id, label: it.label, amount: cost(it) }));
      const budget = S.purse;
      let a;
      do {
        a = yield* ask({ kind: 'ledger', input: 'ledger', home: sh.shift, purse: S.purse, salary, start, short: S.debt, shiftMoney,
          rent: rent ? { label: rent.label, due: rentDue, paid: rentPaid, debt: rentDue - rentPaid } : null, items: opt, budget,
          uncheckOrder: opt.map(i => i.id).reverse() });
      } while (a.t !== 'ledger' || !Array.isArray(a.checked));
      const sel = new Set(a.checked.filter(x => opt.some(i => i.id === x)));
      let total = opt.filter(i => sel.has(i.id)).reduce((t, i) => t + i.amount, 0);
      for (const i of opt.slice().reverse()) { if (total <= S.purse) break; if (sel.delete(i.id)) total -= i.amount; }
      changePurse(S, -total);
      for (const it of items) {
        const u = (L.unpaid || {})[it.id]; if (!u) continue;
        const paid = it.locked ? rentPaid >= rentDue : sel.has(it.id);
        if (paid) { S.flags.delete(u.flag); S.flags.add('paid_' + it.id); } else { S.flags.add(u.flag); S.flags.delete('paid_' + it.id); }
      }
      S.log.push({ home: sh.shift, checked: [...sel] });
      S.money = []; S.startPurse = S.purse;
      // домашнее решение
      const hc = pick(sh.cards, 'home');
      if (hc) { yield* decide(hc); yield* edges(); }
      if (hm) {
        const ls = (hm.lines || []).concat((hm.lineEvents || []).filter(e => test(e.when, S)).flatMap(e => e.lines));
        if (ls.length) yield* scene({ id: hm.id, lines: ls }, { home: sh.shift, kindOver: 'home' });
      }
    }
    for (const sh of G.shifts) {
      S.shift = sh.shift; S.warned = 0; S.rule = sh.rule || '';
      const work = [1, 2, 3, 4, 5, 6].filter(n => sh.cards.some(c => c.slot === n));
      S.slots = work.length;
      for (const sc of sh.cards.filter(c => c.slot === 'intro' && (c.post == null || c.post === 'any' || c.post === S.post) && test(c.requires, S))) yield* scene(sc);
      for (let k = 0; k < work.length; k++) {
        S.slot = k + 1;
        for (const sc of sh.cards.filter(c => c.slot === 'before' + work[k] && test(c.requires, S))) yield* scene(sc);
        const c = pick(sh.cards, work[k]); if (!c) continue;
        yield* decide(c);
        yield* edges();
        yield* bells();
      }
      yield* home(sh);
    }
    // финал
    const end = [...G.byId.values()].find(c => c.kind === 'ending');
    if (end) {
      yield* scene({ id: end.id, lines: end.lines || [], lineEvents: end.lineEvents || [] }, { tone: 'name', title: end.title || 'Чьё имя останется' });
      if (end.quote) yield* scene({ id: end.id + '_q', lines: [] }, { kind: 'letter', hand: 'scripture', from: end.quote.by, lines: [], quote: end.quote, close: (end.after || []).join(' ') || null });
    }
    S.finished = true;
    const F = C.finale || {};
    for (;;) yield { kind: 'finale', input: 'finale', title: F.title || 'Конец первой части', lines: (F.lines || []).map(l => line(l, S).text),
      deck: { tag: 'II', plate: F.plate || 'Следующая колода · Часть II' }, ending: S.post,
      gestures: { left: { label: 'Заново', action: 'restart' }, right: { label: 'Читать Ин 5', action: 'read', ref: 'JHN.5' }, tap: { label: 'Досье', action: 'open_case' } } };
  }
  function accepts(scr, a) {
    if (!a || typeof a !== 'object') return false;
    if (scr.input === 'swipe') return a.t === 'swipe' && (a.side === 'left' || a.side === 'right');
    if (scr.input === 'tap') return a.t === 'tap' || a.t === 'swipe';
    if (scr.input === 'ledger') return a.t === 'ledger' && Array.isArray(a.checked);
    return false;
  }
  function replay(log) {
    const G = load(), S = newState(G), gen = play(G, S), kept = [];
    let scr = gen.next().value;
    for (const a of log || []) {
      if (!accepts(scr, a)) continue;
      kept.push(a);
      const before = S.scales.slice(), p = S.purse;
      scr = gen.next(a).value;
      S.lastDelta = S.scales.map((v, i) => v - before[i]); S.lastPurse = S.purse - p;
    }
    if (scr.kindOver) { scr = Object.assign({}, scr, { kind: scr.kindOver }); }
    return { G, S, screen: scr, log: kept };
  }
  let memo = { key: null, r: null };
  function current(log) { const k = JSON.stringify(log || []); if (memo.key !== k) memo = { key: k, r: replay(log) }; return memo.r; }

  function view(r, chapterId) {
    const { S, G, screen } = r, C = G.C, post = C.posts[S.post] || {};
    const scales = SC.map((k, i) => ({ id: k, label: ((C.scales || [])[i] || {}).label || k, value: S.scales[i], edge: S.scales[i] <= 0 || S.scales[i] >= 100 }));
    const help = {}; (C.scales || []).forEach(s => { help[s.id] = s.help; });
    const agents = (C.agents || []).map((k, i) => { const w = who(G, k), ch = G.chars[k] || {}; return { index: i, key: k, name: w.name || w.role, portrait: A + (ch.portrait || 'narod') + '_head.webp', full: w.portrait, free: true, dismissed: false, onMission: false,
      facts: (ch.facts || []).filter(f => test(f.when, S)).map(f => (f.rumor ? 'Слух: ' : '') + f.text) }; });
    const legacy = screen.kind === 'card' ? { id: screen.id, question: [screen.text, screen.ask].filter(Boolean).join(' '), person: null }
      : { id: screen.kind, question: ((screen.lines || screen.panels || [])[0] || {}).text || screen.title || 'Итог месяца', person: null };
    return {
      title: 'Чьё имя останется', chapterId, v: 7, command: 'choose', act: 'act',
      scales, items: [legacy], index: 0, finished: S.finished, screen,
      hud: { name: (C.hero || {}).name || 'Луций', post: S.post, postLabel: post.label || '', purse: S.purse, scales, shift: S.shift,
        turn: Math.max(1, S.slot), turns: S.slots, rule: S.rule, orders: null },
      table: { desk: post.desk || DESK_OF[S.post] || 'praetorium', drawing: null, prop: screen.prop || null },
      agents,
      desk: [
        S.rule ? { id: 'rule', kind: 'scroll', title: 'Слово префекта', lines: [S.rule] } : null,
        { id: 'purse', kind: 'purse', title: 'Кошель', amount: S.purse, entries: S.money.slice() }
      ].filter(Boolean).concat(S.desk),
      dossier: [...S.met.values()].map(m => { const ch = G.chars[m.who.key] || {}; return { key: m.who.label, who: m.who, first: m.first, times: m.times,
        facts: (ch.facts || []).filter(f => test(f.when, S)).map(f => (f.rumor ? 'Слух: ' : '') + f.text) }; }),
      case: [], scaleHelp: help,
      delta: { scales: SC.map((k, i) => ({ id: k, d: S.lastDelta[i] || 0 })), purse: S.lastPurse || 0 },
      ending: S.finished ? S.post : null, turnsMade: S.turns, log: r.log.length
    };
  }

  const getLog = ch => BSA.storage.get(id, ch, []);
  const setLog = (ch, l) => BSA.storage.set(id, ch, l);
  const unlocked = ch => BSA.progress.summary('JHN').journey.some(s => s.chapterId === ch);
  function legacyAction(r, choice) {
    const s = r.screen;
    if (s.input === 'swipe') return { t: 'swipe', side: choice === 'yes' ? 'right' : 'left' };
    if (s.input === 'ledger') return { t: 'ledger', checked: s.items.map(i => i.id) };
    if (s.input === 'tap') return { t: 'tap' };
    return null;
  }
  const banner = { id: 'game', title: 'Чьё имя останется', subtitle: 'Игра 16+: заместитель Пилата, Кесария, 29 г.' };
  BSA.register({
    id, name: 'Игровой режим', version: '7.0.0', kind: 'tool', levels: [3],
    requires: ['bsa.dossier'], requiresProgress: 'JHN', optionalDependencies: [],
    activation: ['onPage:game'], permissions: ['storage', 'progress'],
    contributes: { 'home.banners': { lockedBanner: Object.assign({ cta: 'Условия открытия', open: 'format:' + id }, banner) }, 'home.tiles': {}, pages: {} },
    extensionPoints: [], contentKinds: ['game'], ageRating: '16+', size: 'Средний', author: 'BSA', trust: 'Прототип', stub: false
  }, {
    'home.banners'() { return Object.assign({ cta: 'Играть', open }, banner); },
    'home.tiles'() { const { read, total } = BSA.progress.summary('JHN').chapters; return { id: 'game', title: banner.title, subtitle: banner.subtitle, icon: 'cards', progress: { value: read / total, label: read + '/' + total }, open }; },
    pages({ chapterId = 'JHN.18' }) { if (!unlocked(chapterId)) return; return { id: 'game', title: banner.title, icon: 'cards', kind: 'game', sections: [view(current(getLog(chapterId)), chapterId)] }; },
    commands: {
      act({ chapterId = 'JHN.18', action }) { if (!unlocked(chapterId)) return false; const r = current(getLog(chapterId)); if (!accepts(r.screen, action)) return false; return setLog(chapterId, r.log.concat([action])); },
      restart({ chapterId = 'JHN.18' }) { return setLog(chapterId, []); },
      choose({ chapterId = 'JHN.18', choice }) { if (!unlocked(chapterId) || !['yes', 'no'].includes(choice)) return false; const r = current(getLog(chapterId)), a = legacyAction(r, choice); if (!a || !accepts(r.screen, a)) return false; return setLog(chapterId, r.log.concat([a])); }
    }
  });
  if (typeof window !== 'undefined') window.BSA_GAME = { replay, load, SC, session() { const G = load(), S = newState(G), gen = play(G, S); let scr = gen.next().value; return { S, get screen() { return scr.kindOver ? Object.assign({}, scr, { kind: scr.kindOver }) : scr; }, act(a) { if (!accepts(scr, a)) return false; scr = gen.next(a).value; return true; } }; } };
})(window.BSA);
