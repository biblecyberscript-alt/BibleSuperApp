  /* ---------- «Слон в претории» (bsa.game v7-экран, сейчас — «Заместитель Пилата»): свой полный экран. Владелец — сессия формата игры (formats/game).
     Данные — sections[0] формата (formats/game/ENGINE.md), действия — BSA.command('bsa.game','act'). Всё — свайпом карты:
     ответ появляется внутри карты наклонённой полосой (как в Reigns), точки над шкалами показывают, что заденет выбор.
     Нажатие на карту — досье говорящего. Итог месяца — свиток поверх колоды. Акцент «Свеча» #F4E6C6. */
  var SP = { panel: 0, team: [], key: '', tag: null, sheet: null, help: null, led: null, anim: null };
  var SP_TONE = { boss: ['#6B4A8C', '#3E2A55', '#E3D2F5'], temple: ['#4A5C9E', '#2A3560', '#D6DEFA'], people: ['#3F7A55', '#24452F', '#D3EEDC'], treasury: ['#8A6A22', '#3A2B0D', '#F1DDA0'], army: ['#7A2A24', '#3A1210', '#F2C4BC'], own: ['#8C7A5E', '#4A3E31', '#F1E6D2'] };
  var SP_SC = {
    boss: '<path d="M12 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM9 14.5L7.5 21l4.5-2.5 4.5 2.5-1.5-6.5"/>',
    rome: '<path d="M12 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM9 14.5L7.5 21l4.5-2.5 4.5 2.5-1.5-6.5"/>',
    temple: '<path d="M12 4v15M5 6v3a7 7 0 0 0 14 0V6M8.5 6v3a3.5 3.5 0 0 0 7 0V6M8 20h8"/>',
    people: '<path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"/>',
    pilate: '<path d="M12 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM9 14.5L7.5 21l4.5-2.5 4.5 2.5-1.5-6.5"/>',
    order: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>',
    communities: '<path d="M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3 3 0 0 1 0 5.5M18 14a6 6 0 0 1 3.5 6"/>',
    treasury: '<path d="M9 4h6l-2 3h-2zM7.5 9C5 12 4.5 15.5 5.5 18c.8 2 3 3 6.5 3s5.7-1 6.5-3c1-2.5.5-6-2-9z"/>'
  };
  var SP_DESK = { praetorium: 'Претория', gate: 'Городские ворота', toll: 'Застава у Иерихона', temple: 'Двор язычников', market: 'Рынок Кесарии' };
  function spSvg(d, c, s, w) { return '<svg width="' + (s || 30) + '" height="' + (s || 30) + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var SP_IC = { folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', people: '<path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6.5 6.5 0 0 1 3.5 6"/>', clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 3h6"/>', house: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', scroll: '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8"/><path d="M6 4a2 2 0 0 0-2 2v2h4V6a2 2 0 0 0-2-2zM8 20a2 2 0 0 1-2-2V8"/><path d="M10 9h6M10 13h6"/>', purse: '<path d="M8 6l2-3h4l2 3"/><path d="M6 7h12l1.5 4.5c1 3.5-1.5 9.5-7.5 9.5S3.5 15 4.5 11.5z"/><path d="M10 13h4"/>', draw: '<path d="M4 5h16v14H4z"/><path d="M7 15l3-4 3 3 2-2 2 3"/><circle cx="9" cy="8.5" r="1.2"/>', ring: '<circle cx="12" cy="15" r="5.5"/><path d="M9.5 9.5L8 6l4-2.5L16 6l-1.5 3.5"/><path d="M10.5 6.5h3"/>', shell: '<path d="M12 20c-4.5 0-8-3.5-8-7.5C4 8 7.5 4 12 4s8 4 8 8.5c0 4-3.5 7.5-8 7.5z"/><path d="M12 20V4M12 20L6.5 7M12 20l5.5-13M12 20L4.5 11M12 20l7.5-9"/>', letters: '<rect x="3" y="8" width="16" height="11" rx="1.5"/><path d="M3 9.5l8 5.5 8-5.5"/><path d="M6 8V5.5h15V16h-2"/>', ship: '<path d="M3 16l2 4h14l2-4z"/><path d="M12 3v13M12 4l6 9h-6M12 6l-4.5 7H12"/>' };
  var COINS = '<svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true"><ellipse cx="9" cy="15.5" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="14" rx="7" ry="2.6" fill="#E8C15A"/><ellipse cx="9" cy="11" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="9.5" rx="7" ry="2.6" fill="#F2D27A"/><ellipse cx="9" cy="9.5" rx="4" ry="1.2" fill="none" stroke="#B8902E" stroke-width=".9"/><ellipse cx="15.5" cy="16" rx="5.5" ry="2.2" fill="#8A6A22"/><ellipse cx="15.5" cy="14.6" rx="5.5" ry="2.2" fill="#E8C15A"/></svg>';

  function spG() { var p = H.zone('pages', { chapterId: GAME_CH }).filter(function (x) { return x.formatId === 'bsa.game'; })[0]; return p && p.sections && p.sections[0]; }
  function spKey(g) { return String(g.log) + '|' + (g.screen.id || g.screen.kind); }
  function spAct(a) {
    var ok = BSA.command('bsa.game', 'act', { chapterId: GAME_CH, action: a });
    if (ok === false) { toast('Это действие сейчас недоступно'); return; }
    var g = spG();
    SP.anim = g && g.delta ? g.delta : null;
    SP.panel = 0; SP.team = []; SP.sheet = null; SP.help = null; if (!(g && g.hud.orders && g.hud.orders.deferred)) SP.tag = null;
    render();
  }
  function spWho(w) { return w ? (w.role && w.name ? '<span class="r">' + esc(w.role) + '</span><span class="n">' + esc(w.name) + '</span>' : '<span class="r">' + esc(w.label || w.role || '') + '</span>') : ''; }
  function spPortrait(w, cls) {
    var t = SP_TONE[(w && w.tone) || 'own'] || SP_TONE.own;
    return '<div class="spc' + (cls ? ' ' + cls : '') + '" style="background:radial-gradient(ellipse 80% 60% at 50% 35%,' + t[0] + ' 0%,' + t[1] + ' 100%)">' + (w && w.portrait ? '<img src="' + w.portrait + '" alt="' + esc(w.label || '') + '" draggable="false">' : '') +
      '<div class="pl" style="background:linear-gradient(180deg,transparent 0%,' + t[1] + 'EE 55%);--pc:' + t[2] + '">' + spWho(w) + '</div></div>';
  }
  function spFace(s) {
    var k = s.kind;
    if (k === 'card') return spPortrait(s.who, s.tone === 'pat' ? 'pat' : s.tone === 'loophole' ? 'loop' : '');
    if (k === 'cutscene') { var p = s.panels[Math.min(SP.panel, s.panels.length - 1)]; return '<div class="spc scene' + (s.hand ? ' hero' : '') + '"><span class="m">Кадр ' + (SP.panel + 1) + ' / ' + s.panels.length + '</span><p>' + esc(p.shows || '') + '</p></div>'; }
    if (k === 'note') return '<div class="spc draw"><p class="cap">' + esc(s.drawing.caption) + '</p><p class="sh">' + esc(s.drawing.shows) + '</p></div>';
    if (k === 'ledger' || k === 'home') return '<div class="spc house"><span class="hi">' + spSvg(SP_IC.house, '#F1E6D2', 64, 1.6) + '</span><span class="pl"><span class="r">Дом</span><span class="n">' + (s.final ? 'Конец части' : 'Месяц ' + (s.home || '')) + '</span></span></div>';
    if (k === 'letter') { var bt = s.hand === 'father' ? 'own' : 'boss'; return s.who ? spPortrait(s.who) : '<div class="spc env ' + bt + '"><span class="hi">' + spSvg(SP_IC.mail, '#F1E6D2', 60, 1.6) + '</span><span class="pl"><span class="r">Письмо</span><span class="n">' + esc(typeof s.from === 'string' ? s.from : s.from ? s.from.role + ' ' + s.from.name : '') + '</span></span></div>'; }
    if (k === 'order') return '<div class="spc ordc"><span class="seal">SPQR</span><b>' + esc(s.title) + '</b><span class="st">' + '★'.repeat(s.stars || 1) + '</span>' + (s.deadlineSec ? '<span class="m">Срок: ' + s.deadlineSec + ' с · ' + s.deadlineCards + ' ' + plural(s.deadlineCards, 'карта', 'карты', 'карт') + '</span>' : '<span class="m">Поручение</span>') + '</div>';
    if (k === 'finale') return '<div class="spc deck"><span class="tag">' + esc(s.deck.tag) + '</span><span class="pl"><span class="r">' + esc(s.deck.plate) + '</span></span></div>';
    if (k === 'doc') {
      var tn = s.tone || '';
      if (s.who && tn !== 'name') return spPortrait(s.who, tn === 'fall' ? 'pat' : tn === 'transfer' ? 'tr' : '');
      var big = tn === 'name' || tn === 'fall' ? '<b class="ct">' + esc(s.caseTitle || '') + '</b><span class="m">' + esc(s.title || '') + '</span>' : tn === 'report' ? '<b class="stamp ' + (s.result || '') + '">' + ({ full: 'Исполнено', partial: 'Частично', fail: 'Провал' })[s.result] + '</b><span class="m">' + esc((s.team || []).join(', ')) + '</span>' : tn === 'expired' ? '<b class="stamp fail">Просрочено</b><span class="m">Печать сломана</span>' : tn === 'bell' ? spSvg(SP_SC[s.scale] || SP_SC.boss, '#EFE6D8', 64, 1.8) + '<span class="m">Тревога</span>' : tn === 'wait' ? '<b class="ct">Дежурство</b>' : '<b class="ct">Свиток</b>';
      return '<div class="spc paper ' + tn + '">' + big + '</div>';
    }
    return '<div class="spc paper"></div>';
  }
  // Окно: место и размер постоянны; tail: down — говорит карта, side — из-за кадра, none — письмо или свиток
  function spWin(s) {
    var k = s.kind, cls = 'paper', tail = 'down', b = '';
    function lines(ls) { return ls.map(function (l) { return '<div class="ln' + (l.by ? '' : ' doc') + '">' + (l.by ? '<span class="who">' + esc(l.by) + '</span>' : '') + '<p>' + esc(l.text) + '</p></div>'; }).join(''); }
    if (k === 'card') {
      b = '<p class="tx">' + esc(s.text) + '</p>' + (s.quote ? '<p class="q">' + esc(s.quote.text) + '<span>' + esc(s.quote.by) + '</span></p>' : '') + (s.ask ? '<p class="ask">' + esc(s.ask) + '</p>' : '');
    } else if (k === 'cutscene') {
      var p = s.panels[Math.min(SP.panel, s.panels.length - 1)];
      if (s.hand) { cls = 'paper letter'; tail = 'none'; b = '<p class="hand">' + esc(p.text) + '</p><div class="dots">' + s.panels.map(function (x, i) { return '<i class="' + (i === SP.panel ? 'on' : '') + '"></i>'; }).join('') + '</div>'; }
      else { tail = p.by ? 'side' : 'none'; cls = p.by ? 'paper' : 'doc'; b = (p.by ? '<span class="who">' + esc(p.by) + '</span>' : '') + '<p class="tx2">' + esc(p.text) + '</p>'; }
    } else if (k === 'doc' && s.who && s.tone !== 'name' && s.tone !== 'fall') {
      b = lines((s.lines || []).map(function (l) { return l.by && s.who && (l.by === s.who.name || l.by === s.who.label) ? { by: null, text: l.text } : l; })).replace(/ln doc/g, 'ln');
    } else if (k === 'doc') {
      cls = 'doc'; tail = 'none';
      b = (s.tone === 'name' || s.tone === 'fall' ? '<span class="who">' + esc(s.title || '') + '</span>' : s.who ? '<span class="who">' + esc(s.who.label) + '</span>' : '') + lines(s.lines || []) + (s.tone === 'name' && s.ref ? '<p class="rf">' + esc(ref(s.ref)) + '</p>' : '');
    } else if (k === 'note') { tail = 'side'; b = '<span class="who">' + esc(s.by) + '</span><p class="tx2">' + esc(s.line) + '</p>'; }
    else if (k === 'home') { tail = 'side'; b = lines(s.lines || []); }
    else if (k === 'letter') { cls = 'doc letter'; tail = 'none'; b = spLetter(s); }
    else if (k === 'ledger') { cls = 'doc'; tail = 'none'; b = '<span class="who">Месяц ' + s.home + ' позади</span><p class="tx2">Свиток с деньгами семьи открыт поверх колоды.</p>'; }
    else if (k === 'order') { cls = 'doc ord'; tail = 'none'; b = spOrder(s, spG(), false); }
    else if (k === 'finale') { cls = 'doc'; tail = 'none'; b = '<span class="who">' + esc(s.title) + '</span>' + (s.lines || []).map(function (l) { return '<p class="tx2">' + esc(l) + '</p>'; }).join(''); }
    var cont = k === 'card' && s.cont ? '<div class="sp-sheet2" aria-hidden="true"></div>' : '';
    return cont + '<div class="sp-win ' + cls + ' t-' + tail + '"><div class="wb" id="spwb">' + b + '</div><div class="more" aria-hidden="true">' + spSvg('<path d="M6 9l6 6 6-6"/>', 'currentColor', 16, 2.4) + '</div><div class="bar" aria-hidden="true"><i></i></div>' +
      (tail === 'down' ? '<svg class="tl d" width="26" height="14" viewBox="0 0 26 14" aria-hidden="true"><path d="M0 0h26L13 14z"/></svg>' : tail === 'side' ? '<svg class="tl s" width="14" height="22" viewBox="0 0 14 22" aria-hidden="true"><path d="M14 0v22L0 22z"/></svg>' : '') + '</div>';
  }
  function spLetter(s) {
    var hc = s.hand === 'father' ? 'old' : s.hand === 'pilate' || s.hand === 'scripture' ? 'pil' : 'boss', fr = typeof s.from === 'string' ? s.from : s.from ? s.from.role + ' ' + s.from.name : '';
    return '<span class="who">' + esc(fr) + '</span><div class="' + hc + '">' + (s.lines || []).map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + (s.quote ? '<p class="q">' + esc(s.quote.text) + '<span>' + esc(s.quote.by) + ' · ' + esc(ref(s.quote.ref)) + '</span></p>' : '') + (s.close ? '<p>' + esc(s.close) + '</p>' : '') + '</div>';
  }
  // Итог месяца: свиток поверх колоды. Было → пришло (зелёным) → ушло (красным) → на руках → траты дома (галочки пустые) → «Продолжить»
  function spScroll(s) {
    // Полная пересылка семье отмечена заранее: сэкономить игрок решает сам, сняв галочку.
    var ch = SP.led || (SP.led = s.items.map(function (i) { return i.id; }));
    var shiftM = s.shiftMoney || [], inc = shiftM.filter(function (m) { return m.amount > 0; }), out = shiftM.filter(function (m) { return m.amount < 0; });
    var start = s.start != null ? s.start : s.purse - shiftM.reduce(function (a, m) { return a + m.amount; }, 0);
    var row = function (l, v, cls) { return '<div class="lr' + (cls ? ' ' + cls : '') + '"><span>' + l + '</span><b>' + v + '</b></div>'; };
    var plus = function (n) { return '+' + n; }, minus = function (n) { return '−' + Math.abs(n); };
    var h = '<h3 class="st">' + (['Первый', 'Второй', 'Третий'][s.home - 1] || s.home + '-й') + ' месяц позади</h3><p class="sub">Что пришло, что ушло и что послать семье</p>' + row('Было в кошеле', Math.max(0, start), 'base');
    var ins = (s.salary ? row('Жалованье', plus(s.salary), 'in') : '') + inc.map(function (m) { return row(esc(m.label), plus(m.amount), 'in'); }).join('');
    var outs = out.map(function (m) { return row(esc(m.label), minus(m.amount), 'out'); }).join('') + (s.move ? row('Переезд', minus(s.move), 'out') : '') +
      (s.rent ? row(spSvg('<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>', 'currentColor', 12, 2.2) + esc(s.rent.label) + (s.rent.debt ? ' · с долгом' : ''), minus(s.rent.due), 'out') : '');
    if (ins) h += '<span class="sh in">Пришло</span>' + ins;
    if (outs) h += '<span class="sh out">Ушло</span>' + outs;
    if (s.short) h += row('Не хватило, взято в долг', '−' + s.short, 'out');
    h += row('На руках', s.budget, 'mid');
    var cost = function (i) { return ch.indexOf(i.id) >= 0 ? i.amount : (i.min != null ? i.min : 0); };
    var sum = s.items.reduce(function (a, i) { return a + cost(i); }, 0), left = s.budget - sum;
    h += '<span class="sh">' + (s.family ? 'Семье · выберите сумму пересылки' : 'На дом · отметьте, что оплатить') + '</span>' + s.items.map(function (i) { var on = ch.indexOf(i.id) >= 0; return '<button class="lr chk' + (on ? ' on' : '') + '" data-act="spled" data-id="' + i.id + '" aria-pressed="' + on + '"><span><i class="bx">' + (on ? spSvg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'currentColor', 12, 3) : '') + '</i>' + esc(i.label) + (!on && i.min != null ? ' · меньше на ' + (i.amount - i.min) : '') + '</span><b>−' + cost(i) + '</b></button>' + (!on && i.min != null ? '<p class="sub nt">' + (i.prev ? 'Вы уже посылали меньше. ' : '') + 'Жена напишет: «' + esc(i.missed || '') + '»</p>' : ''); }).join('') + (s.items.some(function (i) { return i.min != null; }) ? '<p class="sub">Галочка — переслать полностью. Снимите её, чтобы послать меньше.</p>' : '');
    var cheapest = Math.min.apply(null, s.items.map(function (i) { return i.amount; }).concat([Infinity]));
    var can = ch.length > 0 || cheapest > s.budget || s.items.some(function (i) { return i.min != null; });
    return '<div class="sp-scroll" role="dialog" aria-label="Итог месяца"><div class="rod"></div><div class="wb">' + h + '</div><div class="foot">' + row(left < 0 ? 'Не хватает' : 'Останется', left < 0 ? minus(left) : left, 'tot' + (left < 0 ? ' neg' : '')) + (s.rome ? row(esc(s.rome.label) + (s.rome.left ? ' · впереди жалований: ' + s.rome.left : ''), Math.max(0, left) + ' из ' + s.rome.target, 'base') : '') +
      '<button class="go" data-act="spgo"' + (can ? '' : ' disabled') + '>' + (can ? 'Продолжить' : 'Отметьте хотя бы одну трату') + '</button></div><div class="rod b"></div></div>';
  }
  // Лист приказа: гнёзда, размытый шанс без чисел
  function spOrder(s, g, deferred) {
    var n = s.slots || 1, team = SP.team.slice(0, n), pick = g.agents[team[0]], od = pick && pick.odds, str = od ? od.chance : 0;
    var slots = ''; for (var i = 0; i < n; i++) { var a = g.agents[team[i]]; slots += '<button class="slt' + (a ? ' on' : '') + '" data-act="spslot" data-id="' + i + '" aria-label="' + (a ? a.name + ', убрать' : 'Пустое гнездо') + '">' + (a ? '<img src="' + a.portrait + '" alt="">' : '+') + '</button>'; }
    return '<span class="who">' + (deferred ? 'Отложенное поручение' : 'Поручение') + ' · ' + '★'.repeat(s.stars || 1) + '</span><b class="ot">' + esc(s.title) + '</b>' + (s.text ? '<p class="tx2">' + esc(s.text) + '</p>' : '') + (team.length || n > 1 ? '<div class="slts">' + slots + '</div>' : '') + '<p class="oh">' + (team.length ? 'Выбран ' + esc((pick || {}).name || '') + (od ? ' · ' + esc(od.label) : '') + ' · теперь «Отправить»' : 'Кого послать? Под именем написано, что человек умеет') + '</p>' + (team.length < n ? '<div class="opk">' + g.agents.filter(function (a) { return a.free && team.indexOf(a.index) < 0; }).map(function (a) { return '<button class="opa" data-act="spag" data-id="' + a.index + '"><img src="' + a.portrait + '" alt=""><span>' + esc(a.name) + (a.skill ? '<em>' + esc(a.skill) + '</em>' : '') + '</span></button>'; }).join('') + '</div>' : '') + (team.length ? '<div class="fog"><i style="left:' + Math.round(-60 + str * 60) + '%"></i></div>' : '') +
      '<div class="obt">' + (deferred ? '<button class="sec" data-act="spsheet" data-id="">Закрыть</button>' : s.noDefer ? '' : '<button class="sec" data-act="spdefer">Отложить</button>') + '<button class="pri" data-act="spsend"' + (team.length ? '' : ' disabled') + '>Отправить</button></div>';
  }
  function spHud(g, s) {
    var h = g.hud, o = h.orders, an = SP.anim, dp = an && an.purse;
    var top = '<header class="sp-top"><button class="hb" data-act="spmenu" data-id="pause" aria-label="В меню игры (партия сохранится)">' + spSvg('<path d="M6 6l12 12M18 6L6 18"/>', '#CDBFA8', 20, 2) + '</button><div class="nm"><b>' + esc(h.name) + '</b><span>' + esc(h.postLabel || '') + '</span></div>' +
      '<button class="hb" data-act="spobj" data-id="purse" aria-label="Кошель: ' + h.purse + ' динариев"><span class="chip' + (dp > 0 ? ' up' : dp < 0 ? ' down' : '') + '">' + COINS + '<b class="pu">' + h.purse + '</b>'  + '</span></button>' +
      (o && (o.active || o.deferred) ? '<button class="hb" data-act="sptag" aria-label="Поручения"><span class="chip">' + spSvg(SP_IC.clock, 'currentColor', 15, 2) + '<b>' + (o.deferred ? 1 : 0) + '</b></span></button>' : '') +
      '<button class="hb" data-act="spsheet" data-id="people" aria-label="Досье"><span class="chip">' + spSvg(SP_IC.people, 'currentColor', 16, 2) + '</span></button></header>';
    var L = {}, R = {}, LA = {}, RA = {}; ((s.left && s.left.hint) || []).forEach(function (x) { L[x.id] = x.size; LA[x.id] = x.dir > 0 ? '↑' : '↓'; }); ((s.right && s.right.hint) || []).forEach(function (x) { R[x.id] = x.size; RA[x.id] = x.dir > 0 ? '↑' : '↓'; });
    var dd = {}; if (an) an.scales.forEach(function (x) { dd[x.id] = x.d; });
    var sc = '<div class="sp-sc" role="group" aria-label="Шкалы">' + h.scales.map(function (x) {
      var v = Math.max(0, Math.min(100, x.value)), d = dd[x.id] || 0, from = Math.max(0, Math.min(100, x.value - d));
      return '<button class="sc' + (x.edge || v <= 0 || v >= 100 ? ' edge' : v <= 15 || v >= 85 ? ' near' : '') + (d > 0 ? ' up' : d < 0 ? ' down' : '') + '" data-act="spschelp" data-id="' + x.id + '" aria-label="' + esc(x.label) + '"><i class="dot" data-l="' + (L[x.id] || 0) + '" data-r="' + (R[x.id] || 0) + '"' + (g.arrows ? ' data-al="' + (LA[x.id] || '') + '" data-ar="' + (RA[x.id] || '') + '"' : '') + '></i><div class="ic">' + spSvg(SP_SC[x.id] || SP_SC.boss, 'rgba(239,230,216,.2)') + '<div class="fill" data-to="' + v + '" style="height:' + (d ? from : v) + '%">' + spSvg(SP_SC[x.id] || SP_SC.boss, 'var(--scf)') + '</div></div><span class="lab">' + esc(x.label) + '</span></button>';
    }).join('') + '</div>';
    var help = SP.help && g.scaleHelp ? '<div class="sp-help" data-act="spschelp" data-id="">' + esc(g.scaleHelp[SP.help] || '') + '</div>' : '';
    return top + sc + help + '<div class="sp-rule"><b>' + (g.v >= 20 ? 'МЕСЯЦ ' : 'СМЕНА ') + h.shift + (h.turns ? ' · ' + h.turn + '/' + h.turns : '') + '</b>' + esc(h.rule || '') + '</div>';
  }
  // Стол: карусель предметов (свиток начальника, кошель, дело, рисунки, письма), бирка поручения, люди
  function spDesk(g, s) {
    var t = g.table || {}, h = '<div class="sp-desk d-' + (t.desk || 'praetorium') + '"><span class="dl">' + esc(SP_DESK[t.desk] || '') + '</span><div class="row">';
    var IC = { scroll: SP_IC.scroll, purse: SP_IC.purse, case: SP_IC.folder, drawing: SP_IC.draw, letter: SP_IC.mail };
    (g.desk || []).forEach(function (o) {
      if (o.kind === 'scroll' && !(o.lines || []).length) return;
      h += '<button class="prop k-' + o.kind + '" data-act="spobj" data-id="' + esc(o.id) + '"><i>' + spSvg((o.icon && SP_IC[o.icon]) || IC[o.kind] || SP_IC.scroll, '#4A3F35', 24, 1.8) + '</i><span>' + esc(o.kind === 'purse' ? o.amount + ' дин.' : o.kind === 'case' ? 'Дело · ' + o.count : o.title) + '</span></button>';
    });
    if (t.prop) h += '<div class="prop k-visit"><i>' + spSvg(SP_IC.scroll, '#4A3F35', 24, 1.8) + '</i><span>' + esc(t.prop) + '</span></div>';
    if (g.hud.orders && g.hud.orders.deferred) h += '<button class="tagb" data-act="sptag" aria-label="Отложенное поручение"><b>' + esc(g.hud.orders.title || 'Поручение') + '</b><span id="sptag">' + spLeft(g) + ' с · ' + g.hud.orders.cardsLeft + ' ' + plural(g.hud.orders.cardsLeft, 'карта', 'карты', 'карт') + '</span></button>';
    if ((g.agents || []).length) h += '<span class="sep"></span>' + g.agents.filter(function (a) { return !a.dismissed; }).map(function (a) {
      var busy = !a.free, on = SP.team.indexOf(a.index) >= 0;
      return '<button class="tok' + (busy ? ' busy' : '') + (on ? ' on' : '') + '" data-act="spag" data-id="' + a.index + '" aria-label="' + esc(a.name) + (a.onMission ? ', на задании' : '') + '"><span class="coin"><img src="' + a.portrait + '" alt=""></span><span class="tn">' + esc(a.name) + '</span></button>';
    }).join('');
    return h + '</div></div>';
  }
  function spLeft(g) { var o = g.hud.orders; if (!SP.tag || SP.tag.t !== o.title) SP.tag = { t: o.title, end: Date.now() + (o.deadlineSec || 60) * 1000 }; return Math.max(0, Math.ceil((SP.tag.end - Date.now()) / 1000)); }
  function spLabels(s) {
    if (s.kind === 'finale') return [s.gestures.left.label, s.gestures.right.label];
    if (s.kind === 'cutscene' && SP.panel < s.panels.length - 1) return ['Дальше', 'Дальше'];
    return [(s.left && s.left.label) || 'Дальше', (s.right && s.right.label) || 'Дальше'];
  }
  function pageGame() {
    var st = H.status('bsa.game');
    if (!st.enabled) return titled('Заместитель Пилата', '<div class="game">' + I('game', 40, 'var(--accent)', 1.6) + '<b style="font:900 20px var(--f)">Игровой режим выключен</b><span class="meta">' + esc((st.blockedBy || []).map(function (b) { return b.label; }).join(' · ') || 'Включите формат «Игровой режим» в Мастерской.') + '</span><button class="btn sm ghost" data-act="page" data-id="format" data-p="bsa.game">Открыть настройки формата</button></div>');
    var g = spG(); if (!g || !g.screen) return titled('Заместитель Пилата', '<div class="game"><b>Игра не загрузилась</b></div>');
    var vis = ui.stack[ui.stack.length - 1]; if (SP.visit !== vis) { SP.visit = vis; SP.menu = true; SP.msheet = null; SP.mconf = false; }
    if (SP.menu) return spMenu(g);
    var k = spKey(g), fresh = k !== SP.key; if (fresh) { SP.key = k; SP.panel = 0; SP.team = []; SP.led = null; } else SP.anim = null;
    var s = g.screen, lb = spLabels(s), led = s.kind === 'ledger';
    var dz = s.who && (g.dossier || []).filter(function (d) { return d.key === s.who.key; })[0];
    var tapHint = s.kind === 'finale' ? '<div class="sp-fin"><button class="sec" data-act="greset">' + esc(s.gestures.left.label) + '</button><button class="pri" data-act="spref" data-id="' + esc(s.gestures.right.ref || '') + '">' + esc(s.gestures.right.label) + '</button>' + (s.gestures.alt ? '<button class="sec alt" data-act="spref" data-id="' + esc(s.gestures.alt.ref) + '">' + esc(s.gestures.alt.label) + '</button>' : '') + '</div>' : dz && (dz.facts || []).length ? '<span class="hint b">Нажать — досье</span>' : '';
    if (s.input === 'order') tapHint = '<span class="hint b sw1">↑ Выберите человека, затем «Отправить»</span>';
    if (s.input === 'swipe' && (g.hintLabels != null ? g.hintLabels : g.log <= 6) && !(s.kind === 'cutscene')) tapHint = '<span class="hint b sw1">← ' + esc(lb[0]) + ' · свайп · ' + esc(lb[1]) + ' →</span>';
    // Первые экраны без выбора: явно учим жесту, иначе новичок нажимает на карту и застревает.
    if (s.input === 'tap' && g.log <= 2) tapHint = '<span class="hint b sw1">Смахните карту в любую сторону</span>';
    return '<div class="screen sp' + (s.tone === 'pat' || s.tone === 'fall' ? ' heavy' : '') + (fresh ? '' : ' still') + '" id="sp">' + spHud(g, s) + '<div class="sp-wz">' + spWin(s) + '</div>' +
      '<div class="sp-stage"><div class="sp-cw"><div class="sp-back b1"></div><div class="sp-back b2"></div><div class="sp-card sw" id="spcard" role="button" tabindex="0" aria-label="Карта: свайп влево — ' + esc(lb[0]) + ', вправо — ' + esc(lb[1]) + '">' + spFace(s) +
      '<div class="band" aria-hidden="true"><span id="spband"></span></div></div>' + tapHint + '</div></div>' +
      spDesk(g, s) + (led ? spScroll(s) : '') + (SP.sheet ? spSheet(g) : '') + '</div>';
  }
  // Пред-меню: обложка, «Продолжить», «Новая игра», «Как играть», «Об игре»
  // Рекомендация (не замок): игра открыта сразу, но лучше сначала прочитать все главы Иоанна.
  function spRec() {
    var r = H.readCount(); if (r >= LAST) return '';
    return '<div class="sp-rec" role="note"><b>Совет перед игрой</b><span>Играть можно сразу. Евангелие от Иоанна поможет глубже понять эту историю, а главы 18 и 19 расскажут о самом Пилате. Прочитано ' + r + ' из ' + LAST + '.</span></div>';
  }
  function spMenu(g) {
    var prog = g.log > 1 && !g.finished, b = function (id, t, cls) { return '<button class="' + (cls || 'sec') + '" data-act="spmenu" data-id="' + id + '">' + t + '</button>'; };
    var sheets = {
      help: ['Как играть', ['Проживите три месяца на службе у Пилата. Сохраните порядок в городе, позаботьтесь о семье и решите, какой ценой вы готовы помогать тем, за кого отвечаете.', 'Люди Кесарии приходят с просьбами. Начните двигать карту в сторону, чтобы увидеть ответ, и смахните её. В первых решениях стрелки над шкалами покажут, что вырастет, а что упадёт.', 'Наверху четыре шкалы: Пилат, казна, порядок, общины. Если любая дойдёт до края, префект отзовёт ваши полномочия. Опасен и пустой край, и полный: слишком большое доверие тоже вызывает зависть.', 'Внизу ваши люди, бенефициарии: солдаты для особых поручений. Когда придёт поручение, под каждым именем будет написано, что человек умеет. Посылайте того, кто подходит к делу: от исхода зависят шкалы.', 'В конце месяца откроется кошель: жалованье, подарки и что послать семье. Жильё и хлеб семье — всегда. Дрова и лекаря можно оплатить полностью или поменьше.', 'Нажмите на карту, чтобы открыть досье: там записано, что вы решали об этом человеке раньше.']],
      about: ['Об игре', ['Вы играете за вымышленного помощника Понтия Пилата. Его служба, семья и посетители созданы для этой истории. Кесария Приморская, 29 год, реальна.', 'Надпись, найденная в Кесарии в 1961 году, подтверждает, что Пилат носил титул префекта Иудеи.', 'Деньги в игре условные: жалованье и цены придуманы для игры, а не взяты из исторических источников.', 'Иисус в игре не появляется. Весть о Нём доходит до героя слухами и письмами.', 'Игра 16+. Сюжет — Самуил, BSA.']] };
    var sh = SP.msheet && sheets[SP.msheet];
    return '<div class="screen sp spm" id="sp"><div class="cov" style="background-image:url(formats/game/assets/cover.webp)"></div><div class="shade"></div>' +
      '<button class="hb x" data-act="spmenu" data-id="exit" aria-label="Выйти из игры">' + spSvg('<path d="M6 6l12 12M18 6L6 18"/>', '#EFE6D8', 20, 2) + '</button>' +
      '<div class="mt"><span class="k">Игра 16+ · Кесария, 29 год</span><b>Заместитель<br>Пилата</b></div>' +
      '<div class="mb">' + spRec() + (prog ? b('go', 'Продолжить', 'pri') : '') + b('new', SP.mconf ? 'Точно начать заново?' : 'Новая игра', prog ? (SP.mconf ? 'warn' : 'sec') : 'pri') + '<div class="row">' + b('help', 'Как играть') + b('about', 'Об игре') + '</div></div>' +
      (sh ? '<div class="sp-ov" data-act="spmenu" data-id="close"></div><div class="sp-win doc t-none sp-pop"><div class="wb"><span class="who">' + sh[0] + '</span>' + sh[1].map(function (l) { return '<p class="tx2">' + esc(l) + '</p>'; }).join('') + '</div><button class="x" data-act="spmenu" data-id="close" aria-label="Закрыть">' + spSvg('<path d="M6 6l12 12M18 6L6 18"/>', 'currentColor', 18, 2.2) + '</button></div>' : '') + '</div>';
  }
  function spPerson(d) {
    var w = d.who;
    return '<div class="dos"><div class="dp">' + spPortrait(w, 'mini') + '</div><div class="dt"><b>' + esc(w.name || w.role) + '</b><span>' + esc(w.name ? w.role : '') + '</span><em>' + (d.first ? 'Первая встреча · месяц ' + d.first : '') + (d.times > 1 ? ' · встреч: ' + d.times : '') + '</em></div></div>' +
      ((d.facts || []).length ? '<ul class="facts">' + d.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '');
  }
  // Досье: «Ваши люди» (бенефициарии) и «Встреченные». Данные агента: facts[0] = «звание · сила N · умение».
  function spAgInfo(a) {
    var f0 = String((a.facts || [])[0] || ''), m = /сила\s*(\d)/.exec(f0);
    return { rank: f0.split(' · ')[0] || 'Бенефициарий', pow: m ? +m[1] : 0, traits: (a.facts || []).slice(1),
      st: a.dismissed ? ['off', 'Отстранён'] : a.onMission ? ['mis', 'На поручении'] : a.free ? ['free', 'Свободен'] : ['busy', 'Занят'] };
  }
  function spPips(n) { var h = ''; for (var i = 1; i <= 3; i++) h += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; return '<span class="pips" aria-label="Сила ' + n + ' из 3">' + h + '</span>'; }
  function spPeople(g) {
    var ag = (g.agents || []), met = (g.dossier || []);
    var h = '<span class="who">Досье</span><div class="dsec"><b>Ваши люди</b><span>' + ag.filter(function (a) { return !a.dismissed; }).length + '</span></div><div class="agrid">' + ag.map(function (a) {
      var k = spAgInfo(a);
      return '<button class="agc s-' + k.st[0] + '" data-act="spsheet" data-id="a:' + a.index + '"><span class="ph"><img src="' + (a.full || a.portrait) + '" alt=""></span><b>' + esc(a.name) + '</b><span class="sk">' + esc(a.skill || k.rank) + '</span>' + spPips(k.pow) + '<span class="stp">' + k.st[1] + '</span></button>';
    }).join('') + '</div>';
    h += '<div class="dsec"><b>Встреченные</b><span>' + met.length + '</span></div>' + (met.map(function (d) { return '<button class="cr pr" data-act="spdos" data-id="' + esc(d.key) + '">' + (d.who.portrait ? '<img src="' + d.who.portrait + '" alt="">' : '') + '<span><b>' + esc(d.who.name || d.who.role) + '</b>' + esc(d.who.name ? d.who.role : '') + '</span>' + ((d.facts || []).length ? '<em>' + d.facts.length + '</em>' : '') + '</button>'; }).join('') || '<p class="tx2 mute">Пока никого. Люди появятся здесь после первой встречи.</p>');
    return h;
  }
  function spAgent(g, i) {
    var a = (g.agents || [])[i]; if (!a) return '<p class="tx2">Этого человека нет в вашей службе.</p>';
    var k = spAgInfo(a), o = g.hud && g.hud.orders, can = a.free && o && o.deferred;
    return '<button class="dback" data-act="spsheet" data-id="people">' + spSvg('<path d="M15 6l-6 6 6 6"/>', 'currentColor', 16, 2.2) + 'Досье</button>' +
      '<div class="agh"><span class="ph"><img src="' + (a.full || a.portrait) + '" alt=""></span><div><span class="who">' + esc(k.rank) + '</span><b>' + esc(a.name) + '</b><span class="stp s-' + k.st[0] + '">' + k.st[1] + '</span></div></div>' +
      '<div class="agst"><div><span>Сила</span>' + spPips(k.pow) + '</div><div><span>Умение</span><b>' + esc(a.skill || '—') + '</b></div>' + '</div>' +
      (k.traits.length ? '<ul class="facts">' + k.traits.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="tx2 mute">' + (a.dismissed ? 'Отстранён от службы и больше не берёт поручений.' : a.onMission ? 'Сейчас выполняет поручение. Вернётся с вестями.' : 'Ждёт поручения. Когда придёт приказ, выберите его на столе внизу.') + '</p>' +
      (can ? '<button class="go" data-act="sptag">Дать отложенное поручение</button>' : '');
  }
  function spSheet(g) {
    var b = '', id = SP.sheet;
    if (id === 'case') b = '<span class="who">Дело · ' + (g.case || []).length + '</span>' + ((g.case || []).map(function (c) { return '<button class="cr" data-act="spref" data-id="' + esc(c.ref || '') + '"><b>' + esc(c.id) + '</b><span>' + esc(c.text) + '</span>' + (c.ref ? '<em>' + esc(ref(c.ref)) + '</em>' : '') + '</button>'; }).join('') || '<p class="tx2">Записей пока нет.</p>');
    else if (id === 'people') b = spPeople(g);
    else if (id.indexOf('p:') === 0) { var d = (g.dossier || []).filter(function (x) { return x.key === id.slice(2); })[0]; b = d ? (SP.fromList ? '<button class="dback" data-act="spsheet" data-id="people">' + spSvg('<path d="M15 6l-6 6 6 6"/>', 'currentColor', 16, 2.2) + 'Досье</button>' : '') + spPerson(d) : '<p class="tx2">Этого человека вы ещё не встречали.</p>'; }
    else if (id.indexOf('a:') === 0) b = spAgent(g, +id.slice(2));
    else if (id.indexOf('o:') === 0) {
      var o = (g.desk || []).filter(function (x) { return x.id === id.slice(2); })[0] || {};
      if (o.kind === 'purse') return '<div class="sp-ov" data-act="spsheet" data-id=""></div><div class="sp-purse" role="dialog" aria-label="Кошель"><div class="flap"></div><div class="in"><div class="coins">' + COINS + COINS + COINS + '</div><b class="sum">' + o.amount + ' <small>дин.</small></b>' +
        '<div class="slip"><span class="who">За этот месяц</span>' + ((o.entries || []).length ? o.entries.map(function (m) { return '<div class="lr ' + (m.amount > 0 ? 'in' : 'out') + '"><span>' + esc(m.label) + '</span><b>' + (m.amount > 0 ? '+' : '−') + Math.abs(m.amount) + '</b></div>'; }).join('') : '<p class="tx2 mute">Деньги не приходили и не уходили.</p>') + '</div></div>' +
        '<button class="x" data-act="spsheet" data-id="" aria-label="Закрыть">' + spSvg('<path d="M6 6l12 12M18 6L6 18"/>', 'currentColor', 18, 2.2) + '</button></div>';
      else if (o.kind === 'scroll') b = '<span class="who">' + esc(o.title) + '</span>' + (o.lines || []).map(function (l) { return '<p class="tx2">' + esc(l) + '</p>'; }).join('');
      else if (o.kind === 'drawing') b = '<div class="drawsheet"><p class="cap">' + esc(o.title) + '</p><p class="sh">' + esc(o.shows) + '</p></div>';
      else if (o.kind === 'letter') b = '<div class="letter">' + spLetter(o.letter) + '</div>';
    } else if (id === 'order') b = spOrder({ title: g.hud.orders.title, slots: 2, stars: 1 }, g, true);
    return '<div class="sp-ov" data-act="spsheet" data-id=""></div><div class="sp-win doc t-none sp-pop"><div class="wb">' + b + '</div><button class="x" data-act="spsheet" data-id="" aria-label="Закрыть">' + spSvg('<path d="M6 6l12 12M18 6L6 18"/>', 'currentColor', 18, 2.2) + '</button></div>';
  }
  // Свайп карты: только по карте, только горизонтально (не круче ~30°). Ответ — полоса внутри карты, точки над шкалами.
  var spTimer = null;
  function spWire() {
    clearInterval(spTimer);
    var g = spG(), card = document.getElementById('spcard'); if (!g || !card) return;
    var s = g.screen, wb = document.getElementById('spwb'), root = document.getElementById('sp'), band = document.getElementById('spband'), lb = spLabels(s);
    if (wb) { var win = wb.parentNode, upd = function () { var over = wb.scrollHeight - wb.clientHeight; win.classList.toggle('ovf', over > 4); win.classList.toggle('atend', wb.scrollTop >= over - 4); var th = win.querySelector('.bar i'); if (th && over > 0) { var hh = wb.clientHeight / wb.scrollHeight; th.style.height = (hh * 100) + '%'; th.style.top = ((1 - hh) * wb.scrollTop / over * 100) + '%'; } }; wb.addEventListener('scroll', upd, { passive: true }); upd(); }
    // шкалы: плавно к новому значению, вспышка цвета
    if (SP.anim) { requestAnimationFrame(function () { requestAnimationFrame(function () { Array.prototype.forEach.call(document.querySelectorAll('.sp-sc .fill'), function (f) { f.style.height = f.dataset.to + '%'; }); }); }); setTimeout(function () { Array.prototype.forEach.call(document.querySelectorAll('.sp-sc .sc.up,.sp-sc .sc.down,.sp .chip.up,.sp .chip.down'), function (e) { e.classList.add('done'); }); }, 1400); SP.anim = null; }
    if (g.hud.orders && g.hud.orders.deferred) spTimer = setInterval(function () { var el = document.getElementById('sptag'); if (!el) return clearInterval(spTimer); var l = spLeft(g); el.textContent = l + ' с · ' + g.hud.orders.cardsLeft + ' ' + plural(g.hud.orders.cardsLeft, 'карта', 'карты', 'карт'); if (l <= 0) { clearInterval(spTimer); spAct({ t: 'expire' }); } }, 1000);
    if (s.kind === 'ledger') return;
    var x0 = null, y0 = 0, dx = 0, lock = null, blocked = s.input === 'order';
    function tap() {
      if (s.kind === 'finale') { spFinale(s.gestures.tap); return; }
      var dz = s.who && s.who.label && (g.dossier || []).filter(function (d) { return d.key === s.who.key; })[0];
      if (dz && (dz.facts || []).length) { SP.sheet = 'p:' + s.who.key; render(); return; }
      if (lb[0] === lb[1]) { card.classList.add('nudge'); setTimeout(function () { card.classList.remove('nudge'); }, 400); return; }
      var pk = function (d) { card.style.transition = 'transform .35s'; card.style.transform = d ? 'translateX(' + d + 'px) rotate(' + (d / 18) + 'deg)' : ''; lean(d); };
      pk(-60); setTimeout(function () { pk(60); }, 900); setTimeout(function () { pk(0); card.style.transition = ''; }, 1800);
    }
    function decide(side) {
      if (s.kind === 'cutscene' && SP.panel < s.panels.length - 1) { card.classList.add('fly-' + side); setTimeout(function () { SP.panel++; render(); }, 240); return; }
      card.classList.add('fly-' + side);
      setTimeout(function () {
        if (s.kind === 'finale') spFinale(s.gestures[side]);
        else spAct(s.input === 'swipe' ? { t: 'swipe', side: side } : { t: 'tap' });
      }, 260);
    }
    function lean(d) {
      var sd = d < -24 ? 'l' : d > 24 ? 'r' : '';
      card.classList.toggle('tl', sd === 'l'); card.classList.toggle('tr', sd === 'r');
      if (root) { root.classList.toggle('hl', sd === 'l'); root.classList.toggle('hr', sd === 'r'); }
      if (band && sd) band.textContent = sd === 'l' ? lb[0] : lb[1];
      card.style.setProperty('--bo', Math.min(1, Math.max(0, (Math.abs(d) - 14) / 50)));
    }
    card.addEventListener('keydown', function (e) { if (blocked) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } else if (e.key === 'ArrowLeft') decide('left'); else if (e.key === 'ArrowRight') decide('right'); });
    card.addEventListener('pointerdown', function (e) { if (blocked) { var w = document.querySelector('.sp-win.ord'); if (w) { w.classList.remove('ping'); void w.offsetWidth; w.classList.add('ping'); } toast(SP.team.length ? 'Теперь нажмите «Отправить»' : 'Карту не свайпают: выберите человека в окне, затем «Отправить»'); return; } x0 = e.clientX; y0 = e.clientY; dx = 0; lock = null; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; });
    card.addEventListener('pointermove', function (e) {
      if (x0 == null) return; var mx = e.clientX - x0, my = e.clientY - y0;
      if (lock == null && Math.hypot(mx, my) > 8) lock = Math.abs(my) < Math.abs(mx) * 0.58 ? 'h' : 'v';
      if (lock !== 'h') return; dx = mx;
      card.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 18) + 'deg)';
      lean(dx);
    });
    function reset() { card.style.transform = ''; lean(0); }
    function up() {
      if (x0 == null) return; x0 = null; card.style.transition = '';
      if (lock === 'h' && Math.abs(dx) > 90) { decide(dx < 0 ? 'left' : 'right'); return; }
      reset();
      if (lock == null) tap();
    }
    card.addEventListener('pointerup', up); card.addEventListener('pointercancel', function () { x0 = null; reset(); });
  }
  function spFinale(gs) {
    if (!gs) return;
    if (gs.action === 'restart') { BSA.command('bsa.game', 'restart', { chapterId: GAME_CH }); SP.tag = null; SP.key = ''; render(); }
    else if (gs.action === 'read') goRead(chOf(gs.ref || 'JHN.5') || 5, gs.ref && gs.ref.split('.').length > 2 ? gs.ref : undefined);
    else if (gs.action === 'open_case') { var gg = spG(); SP.sheet = gg && (gg.case || []).length ? 'case' : 'people'; render(); }
  }
  function spDo(a, t) {
    var g = spG(), s = g && g.screen, id = t.dataset.id;
    switch (a) {
      case 'spmenu':
        if (id === 'go') SP.menu = false;
        else if (id === 'new') { var gg = spG(); if (gg.log > 1 && !gg.finished && !SP.mconf) SP.mconf = true; else { BSA.command('bsa.game', 'restart', { chapterId: GAME_CH }); SP.menu = false; SP.key = ''; SP.mconf = false; } }
        else if (id === 'pause') { SP.menu = true; SP.mconf = false; SP.msheet = null; }
        else if (id === 'exit') { var ge = spG(); if (ge && ge.log > 1 && !ge.finished) setTimeout(function () { toast('Игра сохранена — «Продолжить» вернёт на то же место'); }, 0); ui.stack.pop(); }
        else SP.msheet = id === 'close' ? null : id;
        render(); break;
      case 'spled': var c = SP.led || [], i = c.indexOf(id); if (i >= 0) c.splice(i, 1); else c.push(id); SP.led = c; var lw = document.querySelector('.sp-scroll .wb'), ly = lw ? lw.scrollTop : 0; render(); lw = document.querySelector('.sp-scroll .wb'); if (lw) lw.scrollTop = ly; break;
      case 'spgo': case 'spstamp': spAct({ t: 'ledger', checked: (SP.led || []).slice() }); break;
      case 'spag':
        var ag = g.agents[+id]; if (!ag) break;
        var n = s.kind === 'order' ? (s.slots || 1) : SP.sheet === 'order' ? 2 : 0;
        if (!n) { SP.sheet = 'a:' + id; render(); break; }
        if (!ag.free) { toast(ag.onMission ? ag.name + ' на поручении' : ag.name + ' занят'); break; }
        var k = SP.team.indexOf(+id); if (k >= 0) SP.team.splice(k, 1); else if (SP.team.length < n) SP.team.push(+id); else { SP.team.shift(); SP.team.push(+id); } render(); break;
      case 'spslot': SP.team.splice(+id, 1); render(); break;
      case 'spsend': if (SP.team.length) spAct({ t: 'send', team: SP.team.slice() }); break;
      case 'spdefer': spAct({ t: 'defer' }); break;
      case 'sptag': if (g.hud.orders && g.hud.orders.deferred) { SP.sheet = 'order'; SP.team = []; render(); } else toast('Отложенных поручений нет'); break;
      case 'spsheet': SP.fromList = false; SP.sheet = id || null; render(); break;
      case 'spdos': SP.fromList = true; SP.sheet = 'p:' + id; render(); break;
      case 'spobj': SP.sheet = id === 'case' ? 'case' : 'o:' + id; render(); break;
      case 'spschelp': SP.help = id && SP.help !== id ? id : null; render(); break;
      case 'sppurse': SP.sheet = 'o:purse'; render(); break;
      case 'spref': if (id) { SP.sheet = null; goRead(chOf(id), id); } break;
    }
  }
  var sq = '';
  function rq() { try { return JSON.parse(localStorage.getItem('bsa.rq') || '[]').slice(0, 3); } catch (e) { return []; } }
  function remQ() { var t = ui.stack[ui.stack.length - 1]; if (!t || t.id !== 'search' || sq.trim().length < 2) return; var w = sq.trim(); try { localStorage.setItem('bsa.rq', JSON.stringify([w].concat(rq().filter(function (x) { return x !== w; })).slice(0, 3))); } catch (e) {} sq = ''; }
  function pageSearch() {
    var q = nrm(sq.trim()), people = [], places = [], verses = [], found = [];
    var SYN = [['вод', 'мор'], ['ход', 'ид'], ['мужик', 'человек'], ['мужчин', 'человек']];
    function alts(t) { var r = [t.slice(0, Math.max(4, t.length - 2))]; SYN.forEach(function (g) { if (g.some(function (a) { return t.indexOf(a) === 0; })) r = r.concat(g); }); return r; }
    function tm(w, t) { return alts(t).some(function (a) { return w.some(function (x) { return x.indexOf(a) === 0; }); }); }
    function wm(text) { var w = nrm(text).split(/[^а-яa-z0-9]+/); return q.split(/\s+/).every(function (t) { return tm(w, t); }); }
    if (q.length > 1) {
      var gp = gPlan(), seen = {};
      function addEv(ev, hint) { if (seen[ev.id]) return; seen[ev.id] = 1; found.push({ t: ev.title, v: ev.ref.split('-')[0], s: ref(ev.ref.split('-')[0]) + (ev.ref.indexOf('-') > 0 ? '–' + ev.ref.split('-')[1].split('.').pop() : '') + ' · ' + (hint || 'Событие') }); }
      (ENT.events || []).forEach(function (ev) { if (wm(ev.title)) addEv(ev); });
      for (var n = 1; n <= LAST; n++) { var gt = gp && gp.chapters && gp.chapters[n - 1]; if (gt && wm(gt.title)) found.push({ t: gt.title, v: 'JHN.' + n + '.1', s: 'Ин ' + n + ' · Глава ' + n }); }
      Object.keys(ENT.entities).forEach(function (k) { var e = ENT.entities[k]; if (e.type !== 'group' && (wm(e.name) || (e.aka || []).some(wm))) { (k.indexOf('place:') === 0 ? places : people).push(k); if (k.indexOf('place:') === 0) plEvents(k).forEach(function (ev) { addEv(ev, e.name); }); } });
      // стихи: все слова запроса без учёта порядка и пунктуации; точная фраза выше
      var qw = q.replace(/[^а-яa-z0-9\s]+/g, ' ').split(/\s+/).filter(Boolean), exact = [], loose = [];
      TEXT.chapters.forEach(function (c) { c.verses.forEach(function (v) {
        if (nrm(v.t).indexOf(q) >= 0) return exact.push(v);
        var w = nrm(v.t).replace(/[^а-яa-z0-9\s]+/g, ' ').split(/\s+/);
        if (qw.length && qw.every(function (t) { return tm(w, t); })) loose.push(v);
      }); });
      verses = exact.concat(loose);
      // ссылка «3:16», «Ин 3 16», «3,16» — переход к стиху первым
      var rm = /^(?:(?:ин|иоанн)[а-я]*\.?\s*)?(\d{1,2})\s*[:,.\s]\s*(\d{1,3})$/.exec(q), rc = /^(?:(?:ин|иоанн|глав)[а-я]*\.?\s*)(\d{1,2})$/.exec(q);
      if (rc && +rc[1] >= 1 && +rc[1] <= LAST) found.unshift({ t: 'Глава ' + +rc[1], v: 'JHN.' + +rc[1] + '.1', s: 'Ин ' + +rc[1] + ' · Перейти к главе' });
      var mq = /(^|\s)(встреч|материал|групп|вопрос)/.test(q) ? /\d{1,2}/.exec(q) : null, mch = mq && +mq[0] >= 1 && +mq[0] <= LAST ? +mq[0] : ui.ch;
      if (/(^|\s)(встреч|материал|групп|вопрос)/.test(q) && (window.BSA_MEETING || {})['JHN.' + mch]) found.unshift({ t: 'Материал к встрече', v: 'JHN.' + mch + '.1', a: 'meet', c: mch, s: 'Материал к встрече · Ин ' + mch });
      if (rm) { var rv = null; TEXT.chapters.forEach(function (c) { c.verses.forEach(function (v) { if (v.id === 'JHN.' + +rm[1] + '.' + +rm[2]) rv = v; }); }); if (rv) verses = [rv].concat(verses.filter(function (v) { return v !== rv; })); }
    }
    function hl(t) { var i = nrm(t).indexOf(q); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); }
    function erows(l) { return '<div class="elist" style="padding-top:0">' + l.slice(0, 6).map(function (k) { return '<button class="erow" data-act="ent" data-id="' + esc(k) + '">' + avatarOf(k) + '<span class="t"><b>' + esc(ent(k).name) + '</b><span>' + esc(ent(k).short || '') + '</span></span></button>'; }).join('') + '</div>'; }
    var fm = q.length > 1 ? fmtFind(q) : [];
    var body = '<div class="search"><label>' + I('search', 20, 'currentColor', 2) + '<input id="sq" type="search" placeholder="Слово, имя, место или формат" value="' + esc(sq) + '" aria-label="Поиск"></label><button class="scancel" style="height:44px;color:#C9D5DA;font:500 15px var(--f)" data-act="back">Отмена</button></div>';
    if (found.length) body += '<div class="sec-h">Главы и события <span class="meta">' + found.length + '</span></div><div class="elist" style="padding-top:0">' + found.slice(0, 8).map(function (x) { return '<button class="erow" data-act="' + (x.a || 'goverse') + '" data-id="' + x.v + '"' + (x.c ? ' data-ch="' + x.c + '"' : '') + '><span class="evi">' + I('book', 20) + '</span><span class="t"><b>' + esc(x.t) + '</b><span>' + esc(x.s) + '</span></span></button>'; }).join('') + '</div>';
    if (people.length) body += '<div class="sec-h">Персонажи</div>' + erows(people);
    if (places.length) body += '<div class="sec-h">Места</div>' + erows(places);
    if (fm.length) body += '<div class="sec-h">Форматы</div><div class="elist" style="padding-top:0">' + fm.join('') + '</div>';
    if (verses.length) body += '<div class="sec-h">В тексте <span class="meta">' + verses.length + '</span></div>' + verses.slice(0, 20).map(function (v) { return '<button class="vres" data-act="goverse" data-id="' + v.id + '"><span class="mono">' + esc(ref(v.id)) + '</span><span>' + hl(v.t) + '</span></button>'; }).join('');
    if (q.length > 1 && !fm.length && !people.length && !places.length && !found.length && !verses.length) body += '<div class="empty">Ничего не найдено<br><span class="meta">Можно искать по словам, именам или ссылке «3:16»</span></div>';
    if (q.length < 2) body += (rq().length ? '<div class="sec-h">Недавние</div><div class="sqex">' + rq().map(function (w) { return '<button data-act="sqex" data-id="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>' : '') + '<div class="sec-h">Попробуйте</div><div class="sqex">' + ['Воскрешение Лазаря', 'Никодим', 'колодец', 'Самария', 'Бог есть дух'].map(function (w) { return '<button data-act="sqex" data-id="' + w + '">' + w + '</button>'; }).join('') + '</div>';
    return '<div class="screen"><div class="scroll">' + body + '<div class="pad-nav"></div></div></div>';
  }

