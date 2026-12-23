  /* ---------- «Слон в претории» (bsa.game v7-экран, сейчас — «Заместитель Пилата»): свой полный экран. Владелец — сессия формата игры (formats/game).
     Данные — sections[0] формата (formats/game/ENGINE.md), действия — BSA.command('bsa.game','act').
     Два вида сцены: говорит человек — бумажная реплика над картой с портретом; письмо или документ — большой лист, который сам и есть карта.
     Свайп: карта идёт за пальцем 1:1 и крутится вокруг точки внизу, ответ проявляется по мере движения, над шкалами — куда они пойдут.
     Экран не перерисовывается целиком: spRefresh() меняет только изменившиеся части, поэтому картинки не мигают. */
  var SP = { panel: 0, team: [], key: '', sheet: null, led: null, anim: null, cache: {}, busy: 0 };
  var SP_SC = {
    pilate: '<path d="M12 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM9 14.5L7.5 21l4.5-2.5 4.5 2.5-1.5-6.5"/>',
    order: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>',
    communities: '<path d="M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3 3 0 0 1 0 5.5M18 14a6 6 0 0 1 3.5 6"/>',
    treasury: '<path d="M9 4h6l-2 3h-2zM7.5 9C5 12 4.5 15.5 5.5 18c.8 2 3 3 6.5 3s5.7-1 6.5-3c1-2.5.5-6-2-9z"/>'
  };
  var SP_DESK = { praetorium: 'Претория', gate: 'Городские ворота' };
  function spSvg(d, c, s, w) { return '<svg width="' + (s || 30) + '" height="' + (s || 30) + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var SP_X = '<path d="M6 6l12 12M18 6L6 18"/>';
  var SP_IC = { folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', people: '<path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6.5 6.5 0 0 1 3.5 6"/>', house: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', scroll: '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8"/><path d="M6 4a2 2 0 0 0-2 2v2h4V6a2 2 0 0 0-2-2zM8 20a2 2 0 0 1-2-2V8"/><path d="M10 9h6M10 13h6"/>', purse: '<path d="M8 6l2-3h4l2 3"/><path d="M6 7h12l1.5 4.5c1 3.5-1.5 9.5-7.5 9.5S3.5 15 4.5 11.5z"/><path d="M10 13h4"/>', ring: '<circle cx="12" cy="15" r="5.5"/><path d="M9.5 9.5L8 6l4-2.5L16 6l-1.5 3.5"/><path d="M10.5 6.5h3"/>', shell: '<path d="M12 20c-4.5 0-8-3.5-8-7.5C4 8 7.5 4 12 4s8 4 8 8.5c0 4-3.5 7.5-8 7.5z"/><path d="M12 20V4M12 20L6.5 7M12 20l5.5-13M12 20L4.5 11M12 20l7.5-9"/>', letters: '<rect x="3" y="8" width="16" height="11" rx="1.5"/><path d="M3 9.5l8 5.5 8-5.5"/><path d="M6 8V5.5h15V16h-2"/>', ship: '<path d="M3 16l2 4h14l2-4z"/><path d="M12 3v13M12 4l6 9h-6M12 6l-4.5 7H12"/>' };
  var COINS = '<svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true"><ellipse cx="9" cy="15.5" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="14" rx="7" ry="2.6" fill="#E8C15A"/><ellipse cx="9" cy="11" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="9.5" rx="7" ry="2.6" fill="#F2D27A"/><ellipse cx="9" cy="9.5" rx="4" ry="1.2" fill="none" stroke="#B8902E" stroke-width=".9"/><ellipse cx="15.5" cy="16" rx="5.5" ry="2.2" fill="#8A6A22"/><ellipse cx="15.5" cy="14.6" rx="5.5" ry="2.2" fill="#E8C15A"/></svg>';
  var SP_WAX = '<svg class="wax" width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><path fill="#7C1F24" d="M26 2c5 0 7 4 11 5s9 0 11 5-1 8 0 13 5 7 3 12-8 4-11 8-3 7-9 7-7-4-11-3-8 4-13 1-2-8-5-11-6-5-5-10 5-6 5-11-3-9 1-12 8 0 12-2 7-2 12-2z"/><circle cx="26" cy="27" r="13" fill="none" stroke="#B4555A" stroke-width="1.6"/><path d="M22 35c-5-3-6-10-3-15M30 35c5-3 6-10 3-15M20 22l3 1M19 27l3 1M21 31l3-1M32 22l-3 1M33 27l-3 1M31 31l-3-1" fill="none" stroke="#D99A92" stroke-width="1.8" stroke-linecap="round"/><path d="M26 21l1.6 3.4 3.6.4-2.7 2.5.8 3.7-3.3-1.9-3.3 1.9.8-3.7-2.7-2.5 3.6-.4z" fill="#D99A92"/></svg>';

  function spG() { var p = H.zone('pages', { chapterId: GAME_CH }).filter(function (x) { return x.formatId === 'bsa.game'; })[0]; return p && p.sections && p.sections[0]; }
  function spKey(g) { return String(g.log) + '|' + (g.screen.id || g.screen.kind); }
  function spReduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  // Анимация только поверх видимого состояния: если она не запустится, содержимое всё равно на месте.
  function spAnim(el, frames, opt) {
    if (!el || !el.animate) return null;
    if (spReduced()) { frames = [{ opacity: 0 }, { opacity: 1 }]; opt = { duration: 120, fill: 'backwards' }; }
    return el.animate(frames, opt);
  }
  var SP_IN = 'cubic-bezier(.16,1,.3,1)', SP_OUT = 'cubic-bezier(.7,0,.84,0)';
  function spAct(a) {
    var ok = BSA.command('bsa.game', 'act', { chapterId: GAME_CH, action: a });
    if (ok === false) { toast('Это действие сейчас недоступно'); return; }
    var g = spG();
    SP.anim = g && g.delta ? g.delta : null;
    SP.panel = 0; SP.team = []; SP.sheet = null;
    // Расчёт хода и отрисовка — в разных задачах, чтобы ни один кадр не застревал на слабом телефоне.
    setTimeout(function () { spRefresh(g); }, 0);
  }
  function spTone(w) { return 't-' + ((w && w.tone) || 'own'); }
  function spCardFace(s) {
    var w = s.who || {}, main = w.name || w.role || w.label || '', sub = w.name ? w.role : '';
    return '<div class="spc ' + spTone(w) + (s.tone === 'fall' ? ' pat' : '') + '">' + (w.portrait ? '<img src="' + w.portrait + '" alt="" draggable="false" decoding="async">' : '') +
      '<div class="pl"><b>' + esc(main) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div></div>';
  }
  // Письма и документы — сами себе карта; реплики людей — окно над картой с портретом.
  function spSheetKind(s) {
    if (s.kind === 'letter' || s.kind === 'order' || s.kind === 'home') return true;
    if (s.kind === 'doc') return !s.who || s.id === 'fin_news';
    return false;
  }
  function spLines(ls, hideBy) { return (ls || []).map(function (l) { var by = l.by && l.by !== hideBy ? l.by : null; return '<div class="ln">' + (by ? '<span class="who">' + esc(by) + '</span>' : '') + '<p>' + esc(l.text) + '</p></div>'; }).join(''); }
  // Окно реплики: место и размер постоянны, хвостик указывает на карту.
  function spWin(s) {
    var b = '';
    if (s.kind === 'card') b = '<p class="tx">' + esc(s.text) + '</p>' + (s.quote ? '<p class="q">' + esc(s.quote.text) + '<span>' + esc(s.quote.by) + '</span></p>' : '') + (s.ask ? '<p class="ask">' + esc(s.ask) + '</p>' : '');
    else if (s.kind === 'doc') b = spLines(s.lines, s.who && s.who.name);
    else if (s.kind === 'ledger') b = '<p class="tx">Свиток с деньгами семьи открыт поверх колоды.</p>';
    return '<div class="sp-win"><div class="wb" id="spwb">' + b + '</div><div class="more" aria-hidden="true">' + spSvg('<path d="M6 9l6 6 6-6"/>', 'currentColor', 16, 2.4) + '</div><svg class="tl" width="26" height="14" viewBox="0 0 26 14" aria-hidden="true"><path d="M0 0h26L13 14z"/></svg></div>';
  }
  var SP_MONTH = ['Первый', 'Второй', 'Третий'];
  function spHead(t, sub) { return '<header class="sh-h">' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '<h2>' + esc(t) + '</h2></header>'; }
  // Большой лист: письмо из дома, приказ префекта, донесение.
  function spPaper(s, g) {
    var k = s.kind, cls = 'edict', b = '';
    if (k === 'letter' && (s.hand === 'family' || s.hand === 'father')) {
      cls = 'letter ' + s.hand + (s.id === 'F05' ? ' last' : '');
      b = '<span class="cord" aria-hidden="true"></span>' + spHead(s.hand === 'father' ? 'Ваше письмо домой' : 'Письмо из дома', s.hand === 'father' ? 'с гонцом Феликсом' : 'от жены') +
        '<div class="hand">' + (s.lines || []).map(function (l) { return '<p class="rv">' + esc(l) + '</p>'; }).join('') + '</div>';
    } else if (k === 'letter') {
      cls = 'edict pilate';
      var from = typeof s.from === 'string' ? s.from : '';
      b = spHead(from, 'Понтий Пилат, префект Иудеи') + '<div class="serif">' + (s.lines || []).map(function (l) { return '<p class="rv">' + esc(l) + '</p>'; }).join('') + '</div>' + SP_WAX;
    } else if (k === 'order') {
      cls = 'order';
      b = spOrder(s, g);
    } else if (k === 'home') {
      cls = 'letter home';
      b = spHead(s.final ? 'Дом' : SP_MONTH[s.home - 1] + ' месяц позади', s.final ? 'конец службы' : 'вести из дома') + '<div class="body">' + (s.lines || []).map(function (l) { return '<p class="rv">' + (l.by ? '<span class="who">' + esc(l.by) + '</span>' : '') + esc(l.text) + '</p>'; }).join('') + '</div>';
    } else {
      var tn = s.tone || '';
      if (s.id === 'fin_news') {
        cls = 'edict news';
        var intro = (s.lines || [])[0], rest = (s.lines || []).slice(1);
        b = '<div class="from">' + (s.who ? '<img src="' + s.who.portrait + '" alt="">' : '') + '<span><b>' + esc(s.who ? s.who.name : '') + '</b>' + esc(s.who ? s.who.role : '') + '</span></div>' + spHead('Последние вести') + (intro ? '<p class="lead rv">' + esc(intro.text) + '</p>' : '') +
          rest.map(function (l) { return '<div class="item rv"><span class="who">' + esc(l.by) + '</span><p>' + esc(l.text) + '</p></div>'; }).join('');
      } else if (tn === 'report') {
        cls = 'edict report';
        b = spHead('Донесение', (s.team || []).join(', ')) + '<b class="stamp ' + (s.result || '') + '">' + ({ full: 'Исполнено', partial: 'Частично', fail: 'Провал' })[s.result] + '</b>' + '<div class="body">' + spLines(s.lines, (s.team || [])[0]) + '</div>';
      } else if (tn === 'fall') {
        cls = 'edict fall';
        b = spHead(s.caseTitle || 'Приказ', s.title) + '<div class="body">' + (s.lines || []).map(function (l) { return '<p class="rv">' + esc(l.text) + '</p>'; }).join('') + '</div>' + SP_WAX;
      } else if (tn === 'bell') {
        cls = 'edict bell';
        b = '<span class="sig">' + spSvg(SP_SC[s.scale] || SP_SC.pilate, 'currentColor', 44, 1.8) + '</span>' + spHead('Тревожные вести', ({ pilate: 'Пилат', treasury: 'Казна', order: 'Порядок', communities: 'Общины' })[s.scale]) + '<div class="body">' + spLines(s.lines) + '</div>';
      } else {
        cls = 'edict' + (tn === 'name' ? ' name' : ' wait');
        b = spHead(tn === 'name' ? (s.caseTitle || '') : (s.title || 'Дежурство'), tn === 'name' ? s.title : '') + '<div class="body">' + (s.lines || []).map(function (l) { return '<p class="rv">' + esc(l.text) + '</p>'; }).join('') + '</div>';
      }
    }
    return { cls: cls, html: b };
  }
  // Итог месяца: свиток поверх колоды. Было → пришло (зелёным) → ушло (красным) → на руках → траты дома (галочки пустые) → «Продолжить»
  function spScroll(s) {
    // Полная пересылка семье отмечена заранее: сэкономить игрок решает сам, сняв галочку.
    var ch = SP.led || (SP.led = s.items.map(function (i) { return i.id; }));
    var shiftM = s.shiftMoney || [], inc = shiftM.filter(function (m) { return m.amount > 0; }), out = shiftM.filter(function (m) { return m.amount < 0; });
    var start = s.start != null ? s.start : s.purse - shiftM.reduce(function (a, m) { return a + m.amount; }, 0);
    var row = function (l, v, cls) { return '<div class="lr' + (cls ? ' ' + cls : '') + '"><span>' + l + '</span><b>' + v + '</b></div>'; };
    var plus = function (n) { return '+' + n; }, minus = function (n) { return '−' + Math.abs(n); };
    var h = '<h3 class="st">' + (SP_MONTH[s.home - 1] || s.home + '-й') + ' месяц позади</h3><p class="sub">Что пришло, что ушло и что послать семье</p>' + row('Было в кошеле', Math.max(0, start), 'base');
    var ins = (s.salary ? row('Жалованье', plus(s.salary), 'in') : '') + inc.map(function (m) { return row(esc(m.label), plus(m.amount), 'in'); }).join('');
    var outs = out.map(function (m) { return row(esc(m.label), minus(m.amount), 'out'); }).join('') + (s.move ? row('Переезд', minus(s.move), 'out') : '') +
      (s.rent ? row(spSvg('<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>', 'currentColor', 14, 2.2) + esc(s.rent.label) + (s.rent.debt ? ' · с долгом' : ''), minus(s.rent.due), 'out') : '');
    if (ins) h += '<span class="sh in">Пришло</span>' + ins;
    if (outs) h += '<span class="sh out">Ушло</span>' + outs;
    if (s.short) h += row('Не хватило, взято в долг', '−' + s.short, 'out');
    h += row('На руках', s.budget, 'mid');
    var cost = function (i) { return ch.indexOf(i.id) >= 0 ? i.amount : (i.min != null ? i.min : 0); };
    var sum = s.items.reduce(function (a, i) { return a + cost(i); }, 0), left = s.budget - sum;
    h += '<span class="sh">' + (s.family ? 'Семье · выберите сумму пересылки' : 'На дом · отметьте, что оплатить') + '</span>' + s.items.map(function (i) { var on = ch.indexOf(i.id) >= 0; return '<button class="lr chk' + (on ? ' on' : '') + '" data-act="spled" data-id="' + i.id + '" aria-pressed="' + on + '"><span><i class="bx">' + (on ? spSvg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'currentColor', 14, 3) : '') + '</i>' + esc(i.label) + (!on && i.min != null ? ' · меньше на ' + (i.amount - i.min) : '') + '</span><b>−' + cost(i) + '</b></button>' + (!on && i.min != null ? '<p class="sub nt">' + (i.prev ? 'Вы уже посылали меньше. ' : '') + 'Жена напишет: «' + esc(i.missed || '') + '»</p>' : ''); }).join('') + (s.items.some(function (i) { return i.min != null; }) ? '<p class="sub">Галочка — переслать полностью. Снимите её, чтобы послать меньше.</p>' : '');
    var cheapest = Math.min.apply(null, s.items.map(function (i) { return i.amount; }).concat([Infinity]));
    var can = ch.length > 0 || cheapest > s.budget || s.items.some(function (i) { return i.min != null; });
    return '<div class="sp-scroll" role="dialog" aria-label="Итог месяца"><div class="rod"></div><div class="wb">' + h + '</div><div class="foot">' + row(left < 0 ? 'Не хватает' : 'Останется', left < 0 ? minus(left) : left, 'tot' + (left < 0 ? ' neg' : '')) + (s.rome ? row(esc(s.rome.label) + (s.rome.left ? ' · впереди жалований: ' + s.rome.left : ''), Math.max(0, left) + ' из ' + s.rome.target, 'base') : '') +
      '<button class="go" data-act="spgo"' + (can ? '' : ' disabled') + '>' + (can ? 'Продолжить' : 'Отметьте хотя бы одну трату') + '</button></div><div class="rod b"></div></div>';
  }
  // Поручение: кого послать. Выбранный виден в гнезде, исход — словом, без чисел.
  function spOrder(s, g) {
    var n = s.slots || 1, team = SP.team.slice(0, n), pick = g.agents[team[0]], od = pick && pick.odds;
    return spHead(s.title, 'Поручение · ' + '★'.repeat(s.stars || 1)) + (s.text ? '<p class="lead">' + esc(s.text) + '</p>' : '') +
      '<div class="opk">' + g.agents.map(function (a) { var on = team.indexOf(a.index) >= 0; return '<button class="opa' + (on ? ' on' : '') + '" data-act="spag" data-id="' + a.index + '"' + (a.free ? '' : ' disabled') + ' aria-pressed="' + on + '"><img src="' + a.portrait + '" alt=""><span>' + esc(a.name) + '<em>' + esc(a.free ? a.skill : 'занят') + '</em></span></button>'; }).join('') + '</div>' +
      '<p class="oh" aria-live="polite">' + (team.length ? esc((pick || {}).name || '') + (od ? ' — ' + esc(od.label.toLowerCase()) : '') : 'Кого послать? Под именем написано, что человек умеет.') + '</p>' +
      '<div class="obt">' + (s.noDefer ? '' : '<button class="sec" data-act="spdefer">Отложить</button>') + '<button class="pri" data-act="spsend"' + (team.length ? '' : ' disabled') + '>Отправить</button></div>';
  }
  function spTopHtml(g) {
    var h = g.hud, an = SP.anim, dp = an && an.purse;
    return '<button class="hb" data-act="spmenu" data-id="pause" aria-label="В меню игры (партия сохранится)">' + spSvg(SP_X, '#D9CCB4', 20, 2) + '</button><div class="nm"><b>' + esc(h.name) + '</b><span>Месяц ' + h.shift + (h.turns ? ' · просьба ' + h.turn + ' из ' + h.turns : '') + '</span></div>' +
      '<button class="hb purse' + (dp > 0 ? ' up' : dp < 0 ? ' down' : '') + '" data-act="spobj" data-id="purse" aria-label="Кошель: ' + h.purse + ' динариев"><span class="chip">' + COINS + '<b>' + h.purse + '</b></span></button>' +
      '<button class="hb" data-act="spsheet" data-id="people" aria-label="Досье: ваши и встреченные люди"><span class="chip">' + spSvg(SP_IC.people, 'currentColor', 18, 2) + '</span></button>';
  }
  var SP_ARROW = '<svg width="10" height="8" viewBox="0 0 10 8" aria-hidden="true"><path d="M5 0l5 8H0z"/></svg>';
  function spScaleState(v, edge) { return edge || v <= 0 || v >= 100 ? 'edge' : v <= 15 || v >= 85 ? 'near' : ''; }
  function spScalesHtml(g) {
    return g.hud.scales.map(function (x) {
      var v = Math.max(0, Math.min(100, x.value)), ic = SP_SC[x.id] || SP_SC.pilate;
      return '<button class="sc ' + spScaleState(v, x.edge) + '" data-act="spschelp" data-id="' + x.id + '" aria-label="' + esc(x.label) + (v <= 15 ? ', почти пусто' : v >= 85 ? ', почти до края' : '') + '"><span class="pv" aria-hidden="true">' + SP_ARROW + '</span><span class="ic">' + spSvg(ic, 'rgba(239,230,216,.24)', 30, 2) + '<span class="fc" style="transform:translateY(' + (100 - v) + '%)"><span style="transform:translateY(-' + (100 - v) + '%)">' + spSvg(ic, 'currentColor', 30, 2) + '</span></span></span><span class="lab">' + esc(x.label) + '</span></button>';
    }).join('');
  }
  // Стол: люди героя и всё, что он хранит о доме.
  function spDeskItems(g) { return (g.desk || []).filter(function (o) { return o.kind !== 'purse'; }); }
  function spDeskHtml(g) {
    var keep = spDeskItems(g);
    return '<span class="dl">' + esc(SP_DESK[(g.table || {}).desk] || '') + '</span><div class="row">' + (g.agents || []).filter(function (a) { return !a.dismissed; }).map(function (a) {
      var on = SP.team.indexOf(a.index) >= 0;
      return '<button class="tok' + (a.free ? '' : ' busy') + (on ? ' on' : '') + '" data-act="spag" data-id="' + a.index + '" aria-label="' + esc(a.name) + (a.onMission ? ', на задании' : '') + '"><span class="coin"><img src="' + a.portrait + '" alt=""></span><span class="tn">' + esc(a.name) + '</span></button>';
    }).join('') + '<span class="sep" aria-hidden="true"></span><button class="tok keep" data-act="spsheet" data-id="keep" aria-label="Дом: письма и вещи, ' + keep.length + '"><span class="coin">' + spSvg(SP_IC.house, '#3A2E24', 22, 1.9) + (keep.length ? '<i>' + keep.length + '</i>' : '') + '</span><span class="tn">Дом</span></button></div>';
  }
  function spLabels(s) {
    if (s.kind === 'finale') return ['', ''];
    return [(s.left && s.left.label) || 'Дальше', (s.right && s.right.label) || 'Дальше'];
  }
  // Подсказка под картой. На компьютере это кнопки (и стрелки клавиатуры), на телефоне — только подпись в начале партии.
  function spHint(g, s) {
    if (s.input === 'order' || s.kind === 'ledger' || s.kind === 'finale') return '';
    var lb = spLabels(s), same = lb[0] === lb[1];
    var teach = (s.input === 'swipe' && (g.hintLabels != null ? g.hintLabels : g.log <= 6)) || (s.input === 'tap' && g.log <= 3);
    var b = function (side, t) { return '<button class="ch ' + side + '" data-side="' + side + '">' + (side === 'left' ? '<i aria-hidden="true">←</i>' : '') + '<span>' + esc(t) + '</span>' + (side === 'right' ? '<i aria-hidden="true">→</i>' : '') + '</button>'; };
    return '<div class="sp-hint' + (teach ? ' teach' : '') + (same ? ' one' : '') + '">' + (same ? '<span class="sw">Смахните карту в сторону</span>' + b('right', lb[1]) : b('left', lb[0]) + b('right', lb[1])) + '</div>';
  }
  function spMainHtml(g, s) {
    var lb = spLabels(s);
    var card = function (inner, cls, label) {
      return '<div class="sp-card' + (cls ? ' ' + cls : '') + '" id="spcard" tabindex="0" role="group" aria-roledescription="карта" aria-label="' + esc(label) + '">' + inner + '<div class="band" aria-hidden="true"><span></span></div></div>';
    };
    var hint = s.input === 'swipe' || s.input === 'tap' ? ' Стрелки влево и вправо: «' + lb[0] + '», «' + lb[1] + '».' : '';
    if (spSheetKind(s)) {
      var p = spPaper(s, g);
      return '<div class="sp-big' + (s.kind === 'order' ? ' static' : '') + '"><div class="sp-cw big"><span class="sp-back b1"></span><span class="sp-back b2"></span>' +
        card('<div class="paper ' + p.cls + '"><div class="pb" id="spwb">' + p.html + '</div></div>', 'big', (s.kind === 'order' ? 'Поручение' : 'Лист') + '.' + (s.kind === 'order' ? '' : hint)) + '</div>' + spHint(g, s) + '</div>';
    }
    var dz = s.who && (g.dossier || []).filter(function (d) { return d.key === s.who.key; })[0];
    return '<div class="sp-wz">' + spWin(s) + '</div><div class="sp-stage"><div class="sp-cw"><span class="sp-back b1"></span><span class="sp-back b2"></span>' +
      card(s.kind === 'ledger' ? '<div class="spc t-own house">' + spSvg(SP_IC.house, '#F1E6D2', 56, 1.6) + '<div class="pl"><b>Дом</b><span>' + SP_MONTH[s.home - 1] + ' месяц</span></div></div>' : spCardFace(s), '',
        (s.who ? s.who.label + '.' : '') + hint + (dz && (dz.facts || []).length ? ' Нажмите, чтобы открыть досье.' : '')) + '</div>' + spHint(g, s) + '</div>';
  }
  // Финал: свой экран без колоды — что стало с людьми, дом, вопросы себе и куда читать дальше.
  function spFinalHtml(g, s) {
    var notes = BSA.storage.get('bsa.game', 'notes', {}) || {};
    var rv = function (x) { return '<div class="fr">' + x + '</div>'; };
    var h = rv('<span class="kick">Три месяца в Кесарии</span><h1>Конец первой части</h1>');
    if ((s.news || []).length) h += rv('<h2>Что осталось после вас</h2>' + s.news.map(function (n) { return '<div class="item"><span class="who">' + esc(n[0]) + '</span><p>' + esc(n[1]) + '</p></div>'; }).join(''));
    if (s.home) h += rv('<h2>Дом</h2><p>' + esc(s.home) + '</p>');
    if ((s.reflect || []).length) h += rv('<h2>Вопросы себе</h2><p class="mute">Здесь нет верных ответов. Подумайте или запишите — это видно только вам.</p>' + s.reflect.map(function (q, i) {
      var v = notes[q.id] || '';
      return '<div class="ask"><p>' + esc(q.text) + '</p>' + (v ? '' : '<button class="nb" data-note="' + i + '">Записать мысль</button>') + '<textarea data-q="' + esc(q.id) + '" rows="3" aria-label="Ваша мысль: ' + esc(q.text) + '"' + (v ? '' : ' hidden') + ' placeholder="Ваша мысль…">' + esc(v) + '</textarea></div>';
    }).join(''));
    h += rv('<h2>Читать дальше</h2><p>' + esc((s.lines || []).slice(1).join(' ')) + '</p>' +
      '<button class="pri" data-act="spref" data-id="' + esc(s.gestures.right.ref) + '">' + esc(s.gestures.right.label) + '</button>' +
      (s.gestures.alt ? '<button class="sec" data-act="spref" data-id="' + esc(s.gestures.alt.ref) + '">' + esc(s.gestures.alt.label) + '</button>' : ''));
    h += rv('<div class="row"><button class="sec" data-act="spsheet" data-id="truth">Что здесь правда</button><button class="sec" data-act="spsheet" data-id="people">Досье</button></div><button class="ghost" data-act="greset">' + esc(s.gestures.left.label === 'Заново' ? 'Пройти заново' : s.gestures.left.label) + '</button><p class="mute fin-end">' + esc(s.deck.plate) + '</p>');
    return '<div class="sp-final" id="spfinal">' + h + '</div>';
  }
  function spOverHtml(g, s) { return (s.kind === 'ledger' ? spScroll(s) : '') + (SP.sheet ? spSheet(g) : ''); }
  // Части экрана, которые меняются независимо друг от друга.
  function spParts(g) {
    var s = g.screen, fin = s.kind === 'finale';
    return {
      cls: 'screen sp' + (s.tone === 'fall' ? ' heavy' : '') + (s.id === 'F05' ? ' peak' : '') + (fin ? ' final' : ''),
      top: spTopHtml(g), sc: fin ? '' : spScalesHtml(g), main: fin ? spFinalHtml(g, s) : spMainHtml(g, s), desk: fin ? '' : spDeskHtml(g), over: spOverHtml(g, s)
    };
  }
  function spFresh(g) {
    var k = spKey(g), fresh = k !== SP.key;
    if (fresh) { SP.key = k; SP.panel = 0; SP.team = []; SP.led = null; SP.help = null; SP.taught = SP.taught || g.log > 3; }
    return fresh;
  }
  function pageGame() {
    var st = H.status('bsa.game');
    if (!st.enabled) return titled('Заместитель Пилата', '<div class="game">' + I('game', 40, 'var(--accent)', 1.6) + '<b style="font:900 20px var(--f)">Игровой режим выключен</b><span class="meta">' + esc((st.blockedBy || []).map(function (b) { return b.label; }).join(' · ') || 'Включите формат «Игровой режим» в Мастерской.') + '</span><button class="btn sm ghost" data-act="page" data-id="format" data-p="bsa.game">Открыть настройки формата</button></div>');
    var g = spG(); if (!g || !g.screen) return titled('Заместитель Пилата', '<div class="game"><b>Игра не загрузилась</b></div>');
    var vis = ui.stack[ui.stack.length - 1]; if (SP.visit !== vis) { SP.visit = vis; SP.menu = true; SP.msheet = null; SP.mconf = false; SP.sheet = null; }
    if (SP.menu) return spMenu(g);
    SP.fresh = spFresh(g);
    var p = spParts(g);
    SP.cache = p;
    return '<div class="' + p.cls + '" id="sp"><header class="sp-top">' + p.top + '</header><div class="sp-sc" role="group" aria-label="Шкалы">' + p.sc + '</div><div class="sp-main">' + p.main + '</div><div class="sp-desk d-' + esc((g.table || {}).desk || 'praetorium') + '">' + p.desk + '</div><div class="sp-over">' + p.over + '</div><div class="sp-help" role="status" aria-live="polite"></div><div class="sp-live" aria-live="polite"></div></div>';
  }
  // Обновление без полной перерисовки: картинки не мигают, шкалы едут от старого значения к новому.
  function spRefresh(ready) {
    var root = document.getElementById('sp'), g = ready || spG();
    if (!root || SP.menu || !g || !g.screen || root.classList.contains('spm')) { render(); return; }
    var fresh = spFresh(g), p = spParts(g), was = SP.cache || {};
    SP.fresh = fresh;
    var fly = root.querySelector('.sp-fly'), foc = document.activeElement, focAct = foc && root.contains(foc) && foc.dataset ? (foc.id === 'spcard' ? '#spcard' : foc.dataset.act ? '[data-act="' + foc.dataset.act + '"][data-id="' + (foc.dataset.id || '') + '"]' : null) : null;
    root.className = p.cls;
    function part(sel, key) { var el = root.querySelector(sel); if (el && (p[key] !== was[key] || (key === 'main' && fresh))) { el.innerHTML = p[key]; return true; } return false; }
    part('.sp-top', 'top');
    var coin = SP.anim && SP.anim.purse, purse = coin && root.querySelector('.sp-top .purse');
    if (purse) { var dl = document.createElement('i'); dl.className = 'dlt' + (coin > 0 ? '' : ' neg'); dl.textContent = (coin > 0 ? '+' : '−') + Math.abs(coin); dl.setAttribute('aria-hidden', 'true'); purse.appendChild(dl); setTimeout(function () { dl.remove(); }, 1900); }
    var sc = root.querySelector('.sp-sc'), bs = sc.querySelectorAll('.sc');
    if (p.sc && bs.length === g.hud.scales.length) g.hud.scales.forEach(function (x, i) {
      var v = Math.max(0, Math.min(100, x.value)), b = bs[i], fc = b.querySelector('.fc'), d = SP.anim && SP.anim.scales.filter(function (y) { return y.id === x.id; })[0], dd = d ? d.d : 0;
      b.className = 'sc ' + spScaleState(v, x.edge);
      var set = function () { fc.style.transform = 'translateY(' + (100 - v) + '%)'; fc.firstChild.style.transform = 'translateY(-' + (100 - v) + '%)'; if (dd) { b.classList.add(dd > 0 ? 'up' : 'down'); setTimeout(function () { b.classList.remove('up', 'down'); }, 1600); } };
      if (dd) setTimeout(set, spReduced() ? 0 : 240); else set();
    }); else sc.innerHTML = p.sc;
    if (SP.anim) spSay(g);
    var mainChanged = part('.sp-main', 'main');
    var desk = root.querySelector('.sp-desk'); desk.className = 'sp-desk d-' + ((g.table || {}).desk || 'praetorium'); part('.sp-desk', 'desk');
    var lw = root.querySelector('.sp-over .wb'), ly = lw ? lw.scrollTop : 0;
    if (part('.sp-over', 'over') && !fresh) { var nw = root.querySelector('.sp-over .wb'); if (nw) nw.scrollTop = ly; root.querySelectorAll('.sp-over .sp-scroll,.sp-over .sp-pop,.sp-over .sp-purse').forEach(function (e) { if (was.over) e.classList.add('still'); }); }
    if (fresh) { root.querySelector('.sp-help').textContent = ''; root.querySelector('.sp-help').classList.remove('on'); }
    SP.cache = p;
    spWire(mainChanged);
    if (focAct) { var f = root.querySelector(focAct); if (f) f.focus({ preventScroll: true }); }
  }
  var SP_NAMES = { pilate: 'Пилат', treasury: 'Казна', order: 'Порядок', communities: 'Общины' };
  function spSay(g) {
    var live = document.querySelector('.sp-live'); if (!live) return;
    var parts = SP.anim.scales.filter(function (x) { return x.d; }).map(function (x) { return SP_NAMES[x.id] + (x.d > 0 ? ' выше' : ' ниже'); });
    if (SP.anim.purse) parts.push('кошель ' + (SP.anim.purse > 0 ? 'пополнился' : 'уменьшился'));
    live.textContent = parts.join(', ');
  }
  // Пред-меню: обложка, «Продолжить», «Новая игра», «Как играть», «Об игре»
  // Рекомендация (не замок): игра открыта сразу, но лучше сначала прочитать все главы Иоанна.
  function spRec() {
    var r = H.readCount(); if (r >= LAST) return '';
    return '<div class="sp-rec" role="note"><b>Совет перед игрой</b><span>Играть можно сразу. Евангелие от Иоанна поможет глубже понять эту историю, а главы 18 и 19 расскажут о самом Пилате. Прочитано ' + r + ' из ' + LAST + '.</span></div>';
  }
  function spTruthHtml(g) {
    var t = g.truth; if (!t) return '';
    var sec = function (h, list) { return '<h3>' + h + '</h3><ul>' + list.map(function (x) { return '<li><p>' + esc(x[0]) + '</p>' + (x[1] ? '<cite>' + esc(x[1]) + '</cite>' : '') + '</li>'; }).join('') + '</ul>'; };
    return '<span class="who">Что здесь правда</span>' + sec('Было на самом деле', t.real) + sec('Придумано для игры', t.made) + '<p class="mute">' + esc(t.note) + '</p>';
  }
  function spPopup(body, close, label) {
    return '<div class="sp-ov" ' + close + '></div><div class="sp-pop" role="dialog" aria-label="' + esc(label || '') + '"><div class="wb">' + body + '</div><button class="x" ' + close + ' aria-label="Закрыть">' + spSvg(SP_X, 'currentColor', 18, 2.2) + '</button></div>';
  }
  function spMenu(g) {
    var prog = g.log > 1 && !g.finished, b = function (id, t, cls) { return '<button class="' + (cls || 'sec') + '" data-act="spmenu" data-id="' + id + '">' + t + '</button>'; };
    var sheets = {
      help: ['Как играть', ['Проживите три месяца на службе у Пилата. Сохраните порядок в городе, позаботьтесь о семье и решите, какой ценой вы готовы помогать тем, за кого отвечаете.', 'Люди Кесарии приходят с просьбами. Потяните карту в сторону, чтобы увидеть ответ, и отпустите подальше. Пока карта не отпущена, значки над шкалами показывают, что вырастет, а что упадёт.', 'Наверху четыре шкалы: Пилат, казна, порядок, общины. Если любая дойдёт до края, префект отзовёт ваши полномочия. Опасен и пустой край, и полный: слишком большое доверие тоже вызывает зависть.', 'Внизу ваши люди, бенефициарии: солдаты для особых поручений. Когда придёт поручение, выберите того, кто подходит к делу: от исхода зависят шкалы.', 'В конце месяца откроется кошель: жалованье, подарки и что послать семье. Жильё и хлеб семье — всегда. Дрова и лекаря можно оплатить полностью или поменьше.', 'Нажмите на карту, чтобы открыть досье. На компьютере работают стрелки: первое нажатие показывает ответ, второе выбирает.']],
      about: ['Об игре', ['Вы играете за вымышленного помощника Понтия Пилата. Его служба, семья и посетители созданы для этой истории. Кесария Приморская, 29 год, реальна.', 'Деньги в игре условные: жалованье и цены придуманы для игры.', 'Иисус в игре не появляется. Весть о Нём доходит до героя слухами и письмами.', 'Игра 16+. Сюжет — Самуил, BSA.']] };
    var sh = SP.msheet && sheets[SP.msheet];
    var pop = '';
    if (SP.msheet === 'truth') pop = spPopup(spTruthHtml(g), 'data-act="spmenu" data-id="close"', 'Что здесь правда');
    else if (sh) pop = spPopup('<span class="who">' + sh[0] + '</span>' + sh[1].map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + (SP.msheet === 'about' ? '<button class="go" data-act="spmenu" data-id="truth">Что здесь правда</button>' : ''), 'data-act="spmenu" data-id="close"', sh[0]);
    var main = prog ? b('go', 'Продолжить', 'pri') + b('new', SP.mconf ? 'Точно начать заново?' : 'Новая игра', SP.mconf ? 'warn' : 'sec') : g.finished ? b('go', 'Открыть финал', 'pri') + b('new', 'Новая игра') : b('new', 'Новая игра', 'pri');
    return '<div class="screen sp spm" id="sp"><div class="cov" style="background-image:url(formats/game/assets/cover.webp)"></div><div class="shade"></div>' +
      '<button class="hb x" data-act="spmenu" data-id="exit" aria-label="Выйти из игры">' + spSvg(SP_X, '#EFE6D8', 20, 2) + '</button>' +
      '<div class="mt"><span class="k">Кесария Приморская · 29 год</span><h1>Заместитель<br>Пилата</h1><span class="age">Игра 16+</span></div>' +
      '<div class="mb">' + spRec() + main + '<div class="row">' + b('help', 'Как играть') + b('about', 'Об игре') + '</div></div>' + pop + '</div>';
  }
  function spPerson(d) {
    var w = d.who;
    return '<div class="dos"><div class="dp ' + spTone(w) + '">' + (w.portrait ? '<img src="' + w.portrait + '" alt="">' : '') + '</div><div class="dt"><b>' + esc(w.name || w.role) + '</b><span>' + esc(w.name ? w.role : '') + '</span><em>' + (d.first ? 'Первая встреча · месяц ' + d.first : '') + (d.times > 1 ? ' · встреч: ' + d.times : '') + '</em></div></div>' +
      ((d.facts || []).length ? '<ul class="facts">' + d.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '<p class="mute">Пока вы ничего не решали об этом человеке.</p>');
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
    h += '<div class="dsec"><b>Встреченные</b><span>' + met.length + '</span></div>' + (met.map(function (d) { return '<button class="cr pr" data-act="spdos" data-id="' + esc(d.key) + '">' + (d.who.portrait ? '<img src="' + d.who.portrait + '" alt="" loading="lazy">' : '') + '<span><b>' + esc(d.who.name || d.who.role) + '</b>' + esc(d.who.name ? d.who.role : '') + '</span>' + ((d.facts || []).length ? '<em>' + d.facts.length + '</em>' : '') + '</button>'; }).join('') || '<p class="mute">Пока никого. Люди появятся здесь после первой встречи.</p>');
    return h;
  }
  function spAgent(g, i) {
    var a = (g.agents || [])[i]; if (!a) return '<p>Этого человека нет в вашей службе.</p>';
    var k = spAgInfo(a);
    return '<button class="dback" data-act="spsheet" data-id="people">' + spSvg('<path d="M15 6l-6 6 6 6"/>', 'currentColor', 16, 2.2) + 'Досье</button>' +
      '<div class="agh"><span class="ph"><img src="' + (a.full || a.portrait) + '" alt=""></span><div><span class="who">' + esc(k.rank) + '</span><b>' + esc(a.name) + '</b><span class="stp s-' + k.st[0] + '">' + k.st[1] + '</span></div></div>' +
      '<div class="agst"><div><span>Сила</span>' + spPips(k.pow) + '</div><div><span>Умение</span><b>' + esc(a.skill || '—') + '</b></div></div>' +
      (k.traits.length ? '<ul class="facts">' + k.traits.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="mute">' + (a.dismissed ? 'Отстранён от службы и больше не берёт поручений.' : a.onMission ? 'Сейчас выполняет поручение. Вернётся с вестями.' : 'Ждёт поручения. Когда придёт приказ, выберите его.') + '</p>';
  }
  var SP_KEEPIC = { ring: 'ring', shell: 'shell', ship: 'ship', letters: 'letters' };
  function spSheet(g) {
    var b = '', id = SP.sheet, label = 'Досье';
    if (id === 'people') b = spPeople(g);
    else if (id === 'truth') { b = spTruthHtml(g); label = 'Что здесь правда'; }
    else if (id === 'keep') {
      label = 'Дом';
      var items = spDeskItems(g);
      b = '<span class="who">Дом</span>' + (items.map(function (o) { return '<button class="cr pr keep" data-act="spobj" data-id="' + esc(o.id) + '"><i>' + spSvg(SP_IC[SP_KEEPIC[o.icon]] || SP_IC.scroll, 'currentColor', 22, 1.8) + '</i><span><b>' + esc(o.title) + '</b></span></button>'; }).join('') || '<p class="mute">Здесь будут письма из дома и то, что вы для них храните.</p>');
    }
    else if (id.indexOf('p:') === 0) { var d = (g.dossier || []).filter(function (x) { return x.key === id.slice(2); })[0]; b = d ? (SP.fromList ? '<button class="dback" data-act="spsheet" data-id="people">' + spSvg('<path d="M15 6l-6 6 6 6"/>', 'currentColor', 16, 2.2) + 'Досье</button>' : '') + spPerson(d) : '<p>Этого человека вы ещё не встречали.</p>'; }
    else if (id.indexOf('a:') === 0) b = spAgent(g, +id.slice(2));
    else if (id.indexOf('o:') === 0) {
      var o = (g.desk || []).filter(function (x) { return x.id === id.slice(2); })[0] || {};
      label = o.title || '';
      if (o.kind === 'purse') return '<div class="sp-ov" data-act="spsheet" data-id=""></div><div class="sp-purse" role="dialog" aria-label="Кошель"><div class="flap"></div><div class="in"><div class="coins">' + COINS + COINS + COINS + '</div><b class="sum">' + o.amount + ' <small>дин.</small></b>' +
        '<div class="slip"><span class="who">За этот месяц</span>' + ((o.entries || []).length ? o.entries.map(function (m) { return '<div class="lr ' + (m.amount > 0 ? 'in' : 'out') + '"><span>' + esc(m.label) + '</span><b>' + (m.amount > 0 ? '+' : '−') + Math.abs(m.amount) + '</b></div>'; }).join('') : '<p class="mute">Деньги не приходили и не уходили.</p>') + '</div></div>' +
        '<button class="x" data-act="spsheet" data-id="" aria-label="Закрыть">' + spSvg(SP_X, 'currentColor', 18, 2.2) + '</button></div>';
      b = '<button class="dback" data-act="spsheet" data-id="keep">' + spSvg('<path d="M15 6l-6 6 6 6"/>', 'currentColor', 16, 2.2) + 'Дом</button><span class="who">' + esc(o.title || '') + '</span>' + (o.lines || []).map(function (l) { return '<p' + (o.id === 'letters' ? ' class="hand"' : '') + '>' + esc(l) + '</p>'; }).join('');
    }
    return spPopup(b, 'data-act="spsheet" data-id=""', label);
  }
  /* ----- жест и движение ----- */
  var spTimer = null, spKeys = false;
  function spWire(mainChanged) {
    var root = document.getElementById('sp'); if (!root) return;
    var g = spG(); if (!g) return;
    if (root.classList.contains('spm')) { if (SP.enter) { SP.enter = false; spMenuIn(root); } return; }
    var s = g.screen;
    if (SP.anim && mainChanged === undefined) SP.anim = null;
    var fin = root.querySelector('#spfinal');
    if (fin) { spWireFinal(fin); }
    var enter = SP.enter; SP.enter = false;
    var wb = document.getElementById('spwb');
    if (wb) spFit(wb);
    var card = document.getElementById('spcard');
    var isNew = SP.fresh && (mainChanged !== false); SP.fresh = false;
    if (enter) spStageIn(root);
    else if (isNew) spDealIn(root, card);
    SP.anim = null;
    spPreload(g);
    if (!card || card.dataset.wired) return;
    card.dataset.wired = '1';
    if (s.kind === 'ledger') return;
    spDrag(root, card, g);
    if (s.input === 'swipe' && g.log <= 4 && !SP.taught) spTeach(card);
  }
  // Длинный текст не обрезается: сначала чуть меньше кегль, потом прокрутка со стрелкой.
  function spFit(wb) {
    var win = wb.parentNode;
    wb.classList.remove('tight');
    if (wb.scrollHeight - wb.clientHeight > 4) wb.classList.add('tight');
    var upd = function () { var over = wb.scrollHeight - wb.clientHeight; win.classList.toggle('ovf', over > 4); win.classList.toggle('atend', wb.scrollTop >= over - 4); };
    wb.addEventListener('scroll', upd, { passive: true }); upd();
  }
  // Новая карта поднимается из колоды и переворачивается лицом; лист разворачивается.
  function spDealIn(root, card) {
    if (!card) return;
    if (card.classList.contains('big')) {
      spAnim(card, [{ opacity: 0, transform: 'translateY(28px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 80, easing: SP_IN, fill: 'backwards' });
      root.querySelectorAll('.sp-card .rv').forEach(function (e, i) { spAnim(e, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 260 + i * (root.classList.contains('peak') ? 620 : 140), easing: SP_IN, fill: 'backwards' }); });
      return;
    }
    if (!spReduced()) {
      var back = document.createElement('i'); back.className = 'spbk'; back.setAttribute('aria-hidden', 'true'); card.appendChild(back);
      var ba = back.animate([{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0, offset: .501 }, { opacity: 0 }], { duration: 480, delay: 60, fill: 'both' });
      ba.onfinish = function () { back.remove(); };
      card.animate([{ transform: 'translateY(8px) scale(.96) rotateY(-180deg)' }, { transform: 'translateY(-14px) scale(1.02) rotateY(-90deg)', offset: .5 }, { transform: 'none' }], { duration: 480, delay: 60, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
    } else spAnim(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
    var win = root.querySelector('.sp-win .wb');
    if (win) spAnim(win, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 180, easing: SP_IN, fill: 'backwards' });
  }
  // Интерфейс расступается: верх уходит вверх, низ — вниз; приходит с тех же сторон.
  function spStageIn(root) {
    var up = [root.querySelector('.sp-top'), root.querySelector('.sp-sc')], down = [root.querySelector('.sp-desk')], mid = root.querySelector('.sp-main');
    up.forEach(function (e) { spAnim(e, [{ opacity: 0, transform: 'translateY(-90px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SP_IN, fill: 'backwards' }); });
    down.forEach(function (e) { spAnim(e, [{ opacity: 0, transform: 'translateY(100%)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SP_IN, fill: 'backwards' }); });
    spAnim(mid, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 80, easing: SP_IN, fill: 'backwards' });
  }
  function spMenuIn(root) {
    spAnim(root.querySelector('.cov'), [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SP_IN, fill: 'backwards' });
    [root.querySelector('.mt'), root.querySelector('.x')].forEach(function (e) { spAnim(e, [{ opacity: 0, transform: 'translateY(-60px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60, easing: SP_IN, fill: 'backwards' }); });
    spAnim(root.querySelector('.mb'), [{ opacity: 0, transform: 'translateY(100%)' }, { opacity: 1, transform: 'none' }], { duration: 440, delay: 60, easing: SP_IN, fill: 'backwards' });
  }
  // Занавес между меню и столом: уход короче прихода. Повторные нажатия во время движения не копятся.
  function spCurtain(toGame, then) {
    var root = document.getElementById('sp');
    var done = false, go = function () { if (done) return; done = true; SP.moving = 0; SP.enter = true; then(); };
    if (!root || !root.animate || spReduced()) { go(); return; }
    if (SP.moving && Date.now() - SP.moving < 700) return;
    SP.moving = Date.now();
    var out = function (el, t) { return el && el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: t }], { duration: 300, easing: SP_OUT, fill: 'forwards' }); };
    var last;
    if (toGame) { out(root.querySelector('.mt'), 'translateY(-90px)'); out(root.querySelector('.spm>.x'), 'translateY(-60px)'); last = out(root.querySelector('.mb'), 'translateY(100%)'); out(root.querySelector('.cov'), 'scale(1.08)'); }
    else { out(root.querySelector('.sp-top'), 'translateY(-90px)'); out(root.querySelector('.sp-sc'), 'translateY(-120px)'); last = out(root.querySelector('.sp-desk'), 'translateY(100%)'); out(root.querySelector('.sp-main'), 'scale(.95)'); }
    if (last) last.onfinish = go;
    setTimeout(go, 420);
  }
  // Картинки следующих карт (в обе стороны) готовим заранее, чтобы ничего не выскакивало.
  var spImgs = {};
  function spPreload(g) {
    clearTimeout(spTimer);
    spTimer = setTimeout(function () {
      var run = function () {
        if (SP.dragging) return;
        var list = BSA.command('bsa.game', 'peek', { chapterId: GAME_CH });
        (Array.isArray(list) ? list : []).forEach(function (src) { if (spImgs[src]) return; var im = spImgs[src] = new Image(); im.src = src; if (im.decode) im.decode().catch(function () {}); });
      };
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 800 }); else run();
    }, 700);
  }
  // Первая карта сама покачивается в обе стороны и показывает ответы.
  function spTeach(card) {
    setTimeout(function () {
      if (!document.contains(card) || SP.dragging || SP.busy > Date.now() || spReduced() || !card.spShow) return;
      SP.taught = true;
      var w = card.offsetWidth, step = 0, seq = [[-.2, 'left'], [.2, 'right'], [0, null]];
      (function next() {
        if (!document.contains(card) || card.spTouched) return;
        var q = seq[step++]; if (!q) return;
        card.style.transition = 'transform .42s cubic-bezier(.65,0,.35,1)';
        card.spShow(q[0] * w, 0, 0);
        setTimeout(next, q[1] ? 900 : 440);
        if (!q[1]) setTimeout(function () { card.style.transition = ''; }, 440);
      })();
    }, 1100);
  }
  function spDrag(root, card, g) {
    var s = g.screen, lb = spLabels(s), band = card.querySelector('.band'), bt = band.firstChild;
    var order = s.input === 'order';
    var marks = {}, scs = root.querySelectorAll('.sp-sc .sc'), ids = g.hud.scales.map(function (x) { return x.id; });
    ['left', 'right'].forEach(function (side) { marks[side] = []; ((s[side] && s[side].hint) || []).forEach(function (h) { var b = scs[ids.indexOf(h.id)]; if (b) marks[side].push({ b: b, pv: b.querySelector('.pv'), size: h.size, dir: h.dir }); }); });
    var shown = null, w = 0, H0 = 0, pivot = 0;
    function preview(side, p) {
      if (shown && shown !== side) marks[shown].forEach(function (m) { m.pv.style.opacity = ''; m.b.classList.remove('pup', 'pdn', 'big'); });
      shown = side;
      if (!side) return;
      marks[side].forEach(function (m) { m.pv.style.opacity = Math.min(1, p * 1.6); m.b.classList.toggle('pup', m.dir > 0); m.b.classList.toggle('pdn', m.dir < 0); m.b.classList.toggle('big', m.size > 1); });
    }
    // dx — смещение пальца; точка захвата остаётся под пальцем, карта крутится вокруг низа.
    function show(dx, dy, grab) {
      w = w || card.offsetWidth; H0 = H0 || card.offsetHeight;
      pivot = H0 * (card.classList.contains('big') ? 1.9 : 1.5);
      var deg = Math.max(-16, Math.min(16, dx / w * (card.classList.contains('big') ? 9 : 15))), rad = deg * Math.PI / 180;
      var d = pivot - (grab || H0 / 2), tx = dx - d * Math.sin(rad);
      card.style.transformOrigin = '50% ' + pivot + 'px';
      card.style.transform = dx || dy ? 'translate3d(' + tx.toFixed(1) + 'px,' + ((dy || 0) * .12).toFixed(1) + 'px,0) rotate(' + deg.toFixed(2) + 'deg)' : '';
      var side = dx < 0 ? 'left' : dx > 0 ? 'right' : null, p = Math.max(0, Math.min(1, (Math.abs(dx) - 10) / (w * .22)));
      if (side) { if (bt.textContent !== lb[side === 'left' ? 0 : 1]) bt.textContent = lb[side === 'left' ? 0 : 1]; band.className = 'band ' + side + (p >= 1 ? ' full' : ''); }
      band.style.opacity = side ? p : 0;
      // подпись выбранной стороны горит, вторая гаснет: тень карты не должна путать направление
      var chosen = p > .05 ? side : null;
      root.querySelectorAll('.sp-hint .ch').forEach(function (c) { c.classList.toggle('on', c.dataset.side === chosen); c.classList.toggle('off', !!chosen && c.dataset.side !== chosen); });
      preview(chosen, p);
    }
    card.spShow = show;
    function settle() {
      var from = card.style.transform; show(0, 0, 0);
      if (from && !spReduced() && card.animate) card.animate([{ transform: from }, { transform: 'none' }], { duration: 260, easing: SP_IN });
    }
    function commit(side, vx) {
      if (SP.busy > Date.now()) return;
      SP.busy = Date.now() + 420; if (s.input === 'swipe') SP.taught = true;
      var dir = side === 'left' ? -1 : 1;
      w = w || card.offsetWidth;
      var from = card.style.transform;
      if (!from) { show(dir * w * .24, 0, 0); from = card.style.transform; }
      bt.textContent = lb[dir < 0 ? 0 : 1]; band.className = 'band ' + side + ' full'; band.style.opacity = 1;
      if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
      // Старая карта улетает в отдельном слое, а под ней уже раздаётся следующая.
      var box = card.getBoundingClientRect(), rb = root.getBoundingClientRect();
      var fly = document.createElement('div'); fly.className = 'sp-fly'; fly.setAttribute('aria-hidden', 'true');
      var cur = card.style.transform; card.style.transform = '';
      var rest = card.getBoundingClientRect(); card.style.transform = cur;
      var scale = rb.width / root.offsetWidth || 1;
      fly.style.cssText = 'left:' + (rest.left - rb.left) / scale + 'px;top:' + (rest.top - rb.top) / scale + 'px;width:' + rest.width / scale + 'px;height:' + rest.height / scale + 'px';
      root.appendChild(fly);
      card.removeAttribute('id'); card.removeAttribute('tabindex'); card.style.margin = '0';
      fly.appendChild(card);
      var dist = root.offsetWidth * 1.05 + w * .5, dur = spReduced() ? 120 : Math.max(220, Math.min(360, dist / Math.max(1.5, Math.abs(vx || 0))));
      var to = 'translate3d(' + (dir * dist) + 'px,30px,0) rotate(' + (dir * 22) + 'deg)';
      var an = card.animate ? card.animate(spReduced() ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: from, opacity: 1 }, { opacity: 1, offset: .6 }, { transform: to, opacity: 0 }], { duration: dur, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }) : null;
      var rm = function () { fly.remove(); };
      if (an) an.onfinish = rm; setTimeout(rm, dur + 200);
      preview(null, 0);
      var a = s.input === 'swipe' ? { t: 'swipe', side: side } : { t: 'tap' };
      // Сначала кадр с улетающей картой, потом расчёт хода — чтобы жест не запинался.
      requestAnimationFrame(function () { setTimeout(function () { spAct(a); }, 0); });
    }
    card.spCommit = commit;
    function tap() {
      var dz = s.who && (g.dossier || []).filter(function (d) { return d.key === s.who.key; })[0];
      if (dz && (dz.facts || []).length) { SP.sheet = 'p:' + s.who.key; SP.fromList = false; spRefresh(); return; }
      if (order || card.classList.contains('big') || !card.animate || spReduced()) return;
      card.animate([{ transform: 'none' }, { transform: 'translateX(-10px) rotate(-1.2deg)' }, { transform: 'translateX(10px) rotate(1.2deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
    }
    if (order) return;
    var x0 = null, y0 = 0, dx = 0, lock = null, grab = 0, hist = [], hot = false, raf = 0, last = null;
    card.addEventListener('pointerdown', function (e) {
      if (e.button || SP.busy > Date.now() || (e.target.closest && e.target.closest('button'))) return;
      card.spTouched = true; card.style.transition = '';
      x0 = e.clientX; y0 = e.clientY; dx = 0; lock = null; hot = false; hist = [[e.timeStamp, x0]];
      w = card.offsetWidth; H0 = card.offsetHeight; grab = e.clientY - card.getBoundingClientRect().top; show(0, 0, grab);
    });
    card.addEventListener('pointermove', function (e) {
      if (x0 == null) return;
      var mx = e.clientX - x0, my = e.clientY - y0;
      if (lock == null && Math.hypot(mx, my) > 8) { lock = Math.abs(my) < Math.abs(mx) * 0.75 ? 'h' : 'v'; if (lock === 'h') { try { card.setPointerCapture(e.pointerId); } catch (x) {} SP.dragging = true; card.classList.add('drag'); } }
      if (lock !== 'h') return;
      dx = mx; hist.push([e.timeStamp, e.clientX]); while (hist.length > 2 && e.timeStamp - hist[0][0] > 100) hist.shift();
      var th = Math.abs(dx) > w * .28; if (th !== hot) { hot = th; if (th && navigator.vibrate) { try { navigator.vibrate(6); } catch (x) {} } }
      last = [dx, my]; if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (x0 != null && last) show(last[0], last[1], grab); });
    });
    function up(e) {
      if (x0 == null) return;
      var h = hist[0], n = hist[hist.length - 1], vx = n[0] > h[0] && e.timeStamp - n[0] < 80 ? (n[1] - h[1]) / (n[0] - h[0]) : 0;
      x0 = null; SP.dragging = false; card.classList.remove('drag'); if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (lock === 'h') {
        show(dx, last ? last[1] : 0, grab);
        if (Math.abs(dx) > w * .28 || (Math.abs(vx) > .45 && Math.abs(dx) > 28 && vx * dx > 0)) commit(dx < 0 ? 'left' : 'right', vx);
        else settle();
        return;
      }
      if (lock == null) { show(0, 0, 0); tap(); }
    }
    card.addEventListener('pointerup', up);
    card.addEventListener('pointercancel', function () { if (x0 == null) return; x0 = null; SP.dragging = false; card.classList.remove('drag'); settle(); });
    // Клавиатура: первое нажатие показывает ответ, второе выбирает.
    var peeked = null;
    card.spKey = function (k) {
      if (k === 'Escape') { if (peeked) { peeked = null; settle(); } return; }
      if (k === 'Enter' || k === ' ') { if (peeked) commit(peeked, 0); else tap(); return; }
      var side = k === 'ArrowLeft' ? 'left' : 'right';
      if (peeked === side) { peeked = null; commit(side, 0); return; }
      peeked = side; card.spTouched = true; w = card.offsetWidth; H0 = card.offsetHeight;
      var from = card.style.transform || 'none';
      show((side === 'left' ? -1 : 1) * w * .24, 0, 0);
      if (!spReduced() && card.animate) card.animate([{ transform: from }, { transform: card.style.transform }], { duration: 220, easing: SP_IN });
      var live = root.querySelector('.sp-live'); if (live) live.textContent = 'Ответ: ' + lb[side === 'left' ? 0 : 1] + '. Нажмите ещё раз, чтобы выбрать.';
    };
    root.querySelectorAll('.sp-hint .ch').forEach(function (b) {
      var side = b.dataset.side;
      b.addEventListener('click', function () { commit(side, 0); });
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && x0 == null && SP.busy < Date.now()) { w = card.offsetWidth; var from = card.style.transform || 'none'; show((side === 'left' ? -1 : 1) * w * .14, 0, 0); if (!spReduced() && card.animate) card.animate([{ transform: from }, { transform: card.style.transform }], { duration: 180, easing: SP_IN }); } });
      b.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && x0 == null && SP.busy < Date.now()) settle(); });
    });
  }
  function spOnKey(e) {
    var top = ui.stack[ui.stack.length - 1]; if (!top || top.id !== 'game') return;
    var root = document.getElementById('sp'); if (!root || root.classList.contains('spm')) return;
    if (e.key === 'Escape' && SP.sheet) { SP.sheet = null; spRefresh(); return; }
    if (SP.sheet || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (tag === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
    var card = document.getElementById('spcard'); if (!card || !card.spKey) return;
    if (/^(ArrowLeft|ArrowRight|Enter| |Escape)$/.test(e.key)) { if (e.key !== 'Escape') e.preventDefault(); card.spKey(e.key); }
  }
  function spWireFinal(fin) {
    if (fin.dataset.wired) return; fin.dataset.wired = '1';
    fin.querySelectorAll('textarea').forEach(function (t) {
      t.addEventListener('input', function () { var n = BSA.storage.get('bsa.game', 'notes', {}) || {}; n[t.dataset.q] = t.value.slice(0, 600); BSA.storage.set('bsa.game', 'notes', n); });
    });
    fin.querySelectorAll('.nb').forEach(function (b) { b.addEventListener('click', function () { var t = b.nextElementSibling; t.hidden = false; b.remove(); t.focus(); }); });
    if (SP.fresh !== false) fin.querySelectorAll('.fr').forEach(function (e, i) { spAnim(e, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 120 + i * 180, easing: SP_IN, fill: 'backwards' }); });
  }
  if (!spKeys) { spKeys = true; document.addEventListener('keydown', spOnKey); }
  function spDo(a, t) {
    var g = spG(), s = g && g.screen, id = t.dataset.id;
    switch (a) {
      case 'spmenu':
        if (id === 'go' || id === 'new') {
          if (SP.moving && Date.now() - SP.moving < 700) break;
          var gg = spG();
          if (id === 'new' && gg.log > 1 && !gg.finished && !SP.mconf) { SP.mconf = true; render(); break; }
          spCurtain(true, function () { if (id === 'new') { BSA.command('bsa.game', 'restart', { chapterId: GAME_CH }); SP.key = ''; SP.taught = false; } else SP.key = ''; SP.menu = false; SP.mconf = false; SP.msheet = null; setTimeout(render, 0); });
        }
        else if (id === 'pause') { spCurtain(false, function () { SP.menu = true; SP.mconf = false; SP.msheet = null; SP.sheet = null; render(); }); }
        else if (id === 'exit') { var ge = spG(); if (ge && ge.log > 1 && !ge.finished) setTimeout(function () { toast('Игра сохранена — «Продолжить» вернёт на то же место'); }, 0); ui.stack.pop(); render(); }
        else { SP.msheet = id === 'close' ? null : id; render(); }
        break;
      case 'spled': var c = SP.led || [], i = c.indexOf(id); if (i >= 0) c.splice(i, 1); else c.push(id); SP.led = c; spRefresh(); break;
      case 'spgo': case 'spstamp': spAct({ t: 'ledger', checked: (SP.led || []).slice() }); break;
      case 'spag':
        var ag = g.agents[+id]; if (!ag) break;
        if (s.kind !== 'order') { SP.sheet = 'a:' + id; spRefresh(); break; }
        if (!ag.free) { toast(ag.onMission ? ag.name + ' на поручении' : ag.name + ' занят'); break; }
        SP.team = SP.team[0] === +id ? [] : [+id]; spRefresh(); break;
      case 'spslot': SP.team.splice(+id, 1); spRefresh(); break;
      case 'spsend': if (SP.team.length) spAct({ t: 'send', team: SP.team.slice() }); break;
      case 'spdefer': spAct({ t: 'defer' }); break;
      case 'sptag': break;
      case 'spsheet': SP.fromList = false; SP.sheet = id || null; spRefresh(); break;
      case 'spdos': SP.fromList = true; SP.sheet = 'p:' + id; spRefresh(); break;
      case 'spobj': SP.sheet = 'o:' + id; spRefresh(); break;
      case 'spschelp': spHelp(g, id); break;
      case 'sppurse': SP.sheet = 'o:purse'; spRefresh(); break;
      case 'spref': if (id) { SP.sheet = null; goRead(chOf(id), id); } break;
    }
  }
  function spHelp(g, id) {
    var el = document.querySelector('.sp-help'); if (!el) return;
    SP.help = id && SP.help !== id ? id : null;
    el.textContent = SP.help && g.scaleHelp ? g.scaleHelp[SP.help] || '' : '';
    el.classList.toggle('on', !!SP.help);
    clearTimeout(SP.helpT); if (SP.help) SP.helpT = setTimeout(function () { el.classList.remove('on'); SP.help = null; }, 6000);
  }
  var sq = '', sqAll = null;
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-sq]'); if (!t) return;
    if (t.dataset.sq === 'more') sqAll = sq; else sq = '';
    render(); var i = document.getElementById('sq'); if (i && t.dataset.sq === 'clear') i.focus();
  });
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
    // подсветка: каждое слово, начинающееся как слово запроса (или целая фраза)
    var qt = q.split(/[^а-яa-z0-9]+/).filter(function (x) { return x.length > 1; }), stems = qt.reduce(function (r, t) { return r.concat(alts(t)); }, []);
    function hl(t) {
      return String(t).split(/([А-Яа-яЁёA-Za-z0-9]+)/).map(function (w, i) {
        if (!(i % 2)) return esc(w);
        var n = nrm(w); return stems.some(function (a) { return n.indexOf(a) === 0; }) ? '<mark>' + esc(w) + '</mark>' : esc(w);
      }).join('');
    }
    function erows(l) { return '<div class="elist" style="padding-top:0">' + l.slice(0, 6).map(function (k) { return '<button class="erow" data-act="ent" data-id="' + esc(k) + '">' + avatarOf(k) + '<span class="t"><b>' + hl(ent(k).name) + '</b><span>' + esc(ent(k).short || '') + '</span></span></button>'; }).join('') + '</div>'; }
    var fm = q.length > 1 ? fmtFind(q) : [];
    var body = '<div class="search"><label>' + I('search', 20, 'currentColor', 2) + '<input id="sq" type="search" placeholder="Слово, имя или место" value="' + esc(sq) + '" aria-label="Поиск" autocomplete="off" enterkeyhint="search">' + (sq ? '<button type="button" class="sclear" data-sq="clear" aria-label="Очистить">' + I('close', 14, 'currentColor', 2.6) + '</button>' : '') + '</label><button class="scancel" data-act="back">Отмена</button></div>';
    if (found.length) body += '<div class="sec-h">Главы и события <span class="meta">' + found.length + '</span></div><div class="elist" style="padding-top:0">' + found.slice(0, 8).map(function (x) { return '<button class="erow" data-act="' + (x.a || 'goverse') + '" data-id="' + x.v + '"' + (x.c ? ' data-ch="' + x.c + '"' : '') + '><span class="evi">' + I('book', 20) + '</span><span class="t"><b>' + hl(x.t) + '</b><span>' + esc(x.s) + '</span></span></button>'; }).join('') + '</div>';
    if (people.length) body += '<div class="sec-h">Персонажи</div>' + erows(people);
    if (places.length) body += '<div class="sec-h">Места</div>' + erows(places);
    if (fm.length) body += '<div class="sec-h">Форматы</div><div class="elist" style="padding-top:0">' + fm.join('') + '</div>';
    if (verses.length) body += '<div class="sec-h">В тексте <span class="meta">' + verses.length + '</span></div>' + verses.slice(0, sqAll === sq ? 200 : 12).map(function (v) { return '<button class="vres" data-act="goverse" data-id="' + v.id + '"><span class="mono">' + esc(ref(v.id)) + '</span><span>' + hl(v.t) + '</span></button>'; }).join('') + (verses.length > 12 && sqAll !== sq ? '<button class="smore" data-sq="more">Показать все ' + Math.min(verses.length, 200) + '</button>' : '');
    function tries() { return '<div class="sqex">' + ['Воскрешение Лазаря', 'Никодим', 'колодец', 'Самария', 'хлеб жизни'].map(function (w) { return '<button data-act="sqex" data-id="' + w + '">' + w + '</button>'; }).join('') + '</div>'; }
    if (q.length > 1 && !fm.length && !people.length && !places.length && !found.length && !verses.length) body += '<div class="snone"><b>По запросу «' + esc(sq.trim()) + '» ничего не нашлось</b><span>Проверьте слово или попробуйте так:</span></div>' + tries();
    if (q.length < 2) body += (rq().length ? '<div class="sec-h">Недавние</div><div class="sqex">' + rq().map(function (w) { return '<button data-act="sqex" data-id="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="sec-h">Что можно найти</div><div class="show">' + [['3:16', 'Ссылка на стих', 'сразу откроется в тексте', 'ftext'], ['Никодим', 'Человек', 'карточка и все стихи о нём', 'fperson'], ['Кана', 'Место', 'на карте и в тексте', 'fmap'], ['свет миру', 'Слова из текста', 'все стихи, где они встречаются', 'search'], ['Карта', 'Формат или сборка', 'из Мастерской', 'fws']].map(function (x) { return '<button data-act="sqex" data-id="' + x[0] + '"><i>' + I(x[3], 20, 'currentColor', 1.8) + '</i><span><b>' + x[1] + ' · «' + x[0] + '»</b><span>' + x[2] + '</span></span></button>'; }).join('') + '</div>' +
      '<div class="sec-h">Попробуйте</div>' + tries() + bookPath((ui.bm && ui.bm.ch) || ui.ch, 'Главы книги');
    return '<div class="screen"><div class="scroll">' + body + '<div class="pad-nav"></div></div></div>';
  }

