  /* ---------- Главная «Первый свет»: карусель крупных баннеров и лаунчер форматов ---------- */
  // Живые форматы лаунчера и ~15 идей «скоро» (демо-каталог без пакетов; список ждёт утверждения Самуила)
  var LIVE2 = [['bsa.map', 'fmap', 'Карта'], ['bsa.dossier', 'fperson', 'Персонажи'], ['bsa.research', 'fguide', 'Путеводитель'], ['bsa.illustrations', 'fill', 'Иллюстрации']];
  var SOON2 = [['faudio', 'Вслух'], ['fchrono', 'Хронология'], ['flex', 'Оригинал'], ['fmusic', 'Музыка'], ['fquiz', 'Квиз'], ['fnotes', 'Заметки'], ['fcards', 'Открытки'], ['ffeast', 'Праздники'], ['ftree', 'Родословие'], ['ftr', 'Переводы'], ['fpod', 'Подкаст'], ['ffriend', 'Вдвоём'], ['fjournal', 'Дневник'], ['fcomic', 'Комиксы'], ['fmem', 'Запомнить']];
  function soonMsg(n) { return '«' + n + '» пока только идея. Отметка «Хочу» сохраняется на этом устройстве.'; }
  // Имя главы: из данных путеводителя; свой список — на случай, если названия там нет
  var CH_NAMES = ['Слово и первые ученики', 'Вино и храм', 'Ночной разговор', 'Через Самарию', 'Исцеление у Вифезды', 'Хлеб с неба', 'Праздник и споры', 'Свет и свобода', 'Слепорождённый и свет', 'Пастырь и дверь', 'Друг Лазарь', 'Помазание и вход в Иерусалим', 'Вечеря и умывание ног', 'Путь, Отец и Утешитель', 'Лоза, ветви и друзья', 'Печаль станет радостью', 'Молитва Иисуса', 'Арест и два суда', 'Приговор и крест', 'Пустой гроб и встречи', 'Завтрак у моря'];
  function chName(n) { var m = (window.BSA_CHAPTER_META || {})[n]; return (m && m.title) || CH_NAMES[n - 1] || 'Глава ' + n; }
  function chWhen(n) { var m = (window.BSA_CHAPTER_META || {})[n]; return (m && m.when) || chMeta(n); }
  // Стих дня: случайный по дате из ключевых стихов (в течение дня не меняется)
  function verseOfDay(date) {
    var kv = window.BSA_KEYVERSES || {}, list = [];
    Object.keys(kv).forEach(function (n) { kv[n].forEach(function (k) { var id = 'JHN.' + n + '.' + k[0], v = VERSE[id]; if (v && v.t.length <= 150 && !/[:,;]$|\[/.test(v.t)) list.push(v); }); });
    if (!list.length) return VERSE['JHN.3.16'];
    var d = date || new Date(), s = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    s = Math.imul(s ^ (s >>> 7), 2654435761) >>> 0;
    return list[(s >>> 8) % list.length];
  }
  // Один баннер: картинка на всю плоскость, подпись внизу, одна кнопка во всю ширину
  function banner(cls, art, cap, extra) { return '<article class="hm-bn ' + cls + '">' + art + (extra || '') + '<div class="hm-cap">' + cap + '</div></article>'; }
  function cta(attrs, label, main) { return '<button class="hm-cta' + (main ? ' main' : '') + '" ' + attrs + '><span>' + label + '</span>' + I('arrow', 18, 'currentColor', 2.4) + '</button>'; }
  function banners(n) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, bm = ui.bm && ui.bm.ch === n ? ui.bm : { ch: n, v: 1 }, total = CH[n].verses.length, out = [];
    var started = bm.v > 1, cont = started || H.readCount(), pct = Math.round(100 * (bm.v - 1) / total);
    var left = Math.max(1, Math.round(words(n) * (1 - (bm.v - 1) / total) / 150));
    var done = !started && H.readCount() >= LAST, fin = done && G();
    if (done) { n = LAST; b = H.on('bsa.illustrations') ? ill(n) : null; img = b && b.image; }
    var go = !done ? cta('data-act="continue"', started ? 'Продолжить чтение' : cont ? 'Читать главу ' + n : 'Начать читать', true)
      : fin ? cta('data-act="open" data-open="page:research" data-params="' + esc(JSON.stringify({ page: 'scene', scene: 'finale' })) + '"', 'Оглянуться на книгу', true)
      : cta('data-act="read" data-ch="1"', 'Читать снова с главы 1', true);
    out.push(banner('hm-hero' + (img ? '' : ' typo') + (done ? ' hm-done' : ''),
      '<button class="hm-art" data-act="' + (done ? 'read' : 'continue') + '" data-ch="1" tabindex="-1" aria-hidden="true">' + (img ? '<img src="' + img + '" alt="" data-inset="0.12,0.42">' : '<span class="hm-bignum">' + n + '</span>') + '</button>',
      '<p class="hm-kick">' + (done ? 'Вся книга позади' : started ? 'Закладка · стих ' + bm.v + ' · ещё ' + left + ' мин' : cont ? 'Следующая глава · ' + chMeta(n) : 'Начало книги · ' + chMeta(n)) + '</p>' +
      '<div class="hm-id"><b class="hm-num">' + n + '</b><h2><em>Евангелие от Иоанна</em>' + (done ? 'Все главы прочитаны' : esc(chName(n))) + '</h2></div>' +
      '<p class="hm-when">' + (done ? 'Последняя: ' + esc(chName(LAST)) : esc(chWhen(n))) + '</p>' + (started ? '<span class="hm-bar" role="progressbar" aria-label="Прочитано в главе" aria-valuenow="' + pct + '"><i style="transform:scaleX(' + pct / 100 + ')"></i></span>' : '') + go,
      img ? '<button class="hm-style" data-act="nextstyle" data-ch="' + n + '" aria-label="Стиль иллюстрации: ' + esc(styleName(b)) + ', сменить">' + I('style', 15) + esc(styleName(b)) + '</button>' : ''));
    var vd = verseOfDay(), vc = chOf(vd.id);
    out.push(banner('hm-verse', '<div class="hm-art"><img src="assets/home/verse.webp" alt="" loading="lazy"></div>',
      '<p class="hm-kick">Стих дня · ' + ref(vd.id) + ' · ' + esc(chName(vc)) + '</p><blockquote' + (vd.t.length > 100 ? ' class="long"' : '') + '>«' + esc(vd.t) + '»</blockquote>' + cta('data-act="goverse" data-id="' + vd.id + '"', 'Открыть в тексте')));
    var gb = !done && gz('home.banners')[0];
    if (gb) out.push(banner('hm-guide', '<div class="hm-art"><img src="assets/home/guide.webp" alt="" loading="lazy"></div>',
      '<p class="hm-kick">Путеводитель</p><h3>' + esc(gb.title) + '</h3><p class="hm-sub">' + esc(gb.subtitle || '') + '</p>' + cta('data-act="open" data-open="' + esc(gb.open) + '" data-params="' + esc(JSON.stringify(gb.params || {})) + '"', esc(gb.cta || 'Открыть')),
      '<span class="hm-mas" aria-hidden="true">' + MASCOT(96, 'joy') + '</span>'));
    if (H.on('bsa.game')) out.push(banner('hm-game', '<div class="hm-art"><img src="formats/game/assets/cover.webp" alt="" loading="lazy"></div>',
      '<p class="hm-kick">Игра по Ин 18 · 16+</p><h3>Заместитель Пилата</h3><p class="hm-sub">Кесария, 29 год. У каждого решения есть цена</p>' + cta('data-act="fmtopen" data-id="bsa.game"', 'Играть')));
    else out.push(banner('hm-ws', '<div class="hm-art"><img src="assets/home/chrono.webp" alt="" loading="lazy"></div>',
      '<p class="hm-kick">Мастерская сообщества</p><h3>Новые слои к тексту</h3><p class="hm-sub">Форматы от команды и читателей</p>' + cta('data-act="ws" data-id="shop"', 'Открыть Мастерскую')));
    return out;
  }
  // Живые плитки показывают, что формат даёт прямо сейчас, а не только своё имя
  var SOFT = { 'Путеводитель': 'Путе&shy;водитель', 'Иллюстрации': 'Иллю&shy;страции', 'Ключевые стихи': 'Ключевые стихи' };
  function liveStatus(fid, n) {
    var st = H.status(fid); if (!st.enabled) return st.wanted ? 'ждёт' : 'выключен';
    if (fid === 'bsa.map' || fid === 'bsa.dossier') {
      var t = chapterTabs(n).filter(function (x) { return x.id === (fid === 'bsa.map' ? 'places' : 'people'); })[0], k = t ? t.items.length : 0;
      return !k ? 'вся книга' : fid === 'bsa.map' ? k + ' ' + plural(k, 'место', 'места', 'мест') : k + ' ' + plural(k, 'человек', 'человека', 'человек');
    }
    if (fid === 'bsa.research') { var p = gPlan(), c = p && p.chapters && p.chapters[n - 1], ev = (c && c.events) || []; return ev.length ? ev.filter(function (e) { return e.state === 'done'; }).length + ' из ' + ev.length : H.readCount() + ' из ' + LAST; }
    if (fid === 'bsa.illustrations') { var b = ill(n); return b ? styleName(b).split(' ')[0] : 'обложки'; }
    if (fid === 'bsa.keyverses') { var q = ((window.BSA_KEYVERSES || {})[n] || []).length; return q + ' ' + plural(q, 'стих', 'стиха', 'стихов'); }
    return 'Ин 18 · 16+';
  }
  function liveIcon(fid, ic) {
    if (fid === 'bsa.game') return '<img src="assets/thumbs/game.webp" alt="">';
    if (fid === 'bsa.map') return '<img src="assets/thumbs/map.svg" alt="">';
    if (fid === 'bsa.keyverses') return I('star', 28, 'currentColor', 1.8);
    return FMT[fid] ? fthumb(fid) : I(ic, 24);
  }
  function launcher(n) {
    var act = LIVE2.concat([['bsa.game', 'fgame', 'Игры']]); if (H.status('bsa.keyverses').installed) act.push(['bsa.keyverses', 'star', 'Ключевые стихи']);
    var k = 0, live = act.map(function (x) { var on = H.status(x[0]).enabled; return '<button class="hm-tile' + (on ? '' : ' off') + '" style="--i:' + (k++) + '" data-act="' + (x[0] === 'bsa.game' && !on ? 'fmtopen' : 'fmtlib') + '" data-id="' + x[0] + '"><i class="f-' + x[0].slice(4) + '">' + liveIcon(x[0], x[1]) + '</i><b>' + (SOFT[x[2]] || x[2]) + '</b><span>' + esc(liveStatus(x[0], n)) + '</span></button>'; });
    return '<section class="hm-fmt" aria-labelledby="hmFmt"><div class="hm-h"><h2 id="hmFmt">Форматы к главе ' + n + '</h2><button data-act="ws" data-id="mine">Настроить</button></div><div class="hm-grid">' + live.join('') + '</div></section>';
  }
  /* Путь по книге: 21 обложка подряд. Прочитанные отмечены, текущая — в рамке, нажатие открывает главу */
  function bookPath(n, title) {
    var read = H.readCount(), pics = H.on('bsa.illustrations'), h = '';
    for (var i = 1; i <= LAST; i++) {
      var b = pics ? ill(i) : null, done = H.isRead(i), now = i === n && !done;
      h += '<button class="hm-ch' + (done ? ' done' : '') + (now ? ' now' : '') + '" data-act="read" data-ch="' + i + '" aria-label="Глава ' + i + ': ' + esc(chName(i)) + (done ? ', прочитана' : now ? ', сейчас' : '') + '"' + (now ? ' aria-current="true"' : '') + '>' +
        '<span class="pic" style="' + tintVars(i) + '">' + (b && b.image ? thumbHtml(b.image) : '') + '<em>' + i + '</em>' + (done ? '<i>' + I('check', 11, 'currentColor', 3.4) + '</i>' : '') + '</span><b>' + hyName(chName(i)) + '</b></button>';
    }
    return '<section class="hm-path" aria-labelledby="hmPath"><div class="hm-h"><h2 id="hmPath">' + (title || 'Путь по книге') + '</h2><span>' + (read ? 'Прочитано ' + read + ' из ' + LAST : LAST + ' глава') + '</span></div><div class="hm-rail" id="hrail">' + h + '</div></section>';
  }
  /* Глава вблизи: вопрос путеводителя, место и человек главы, за чем следить. Только то, что есть в данных; всё нажимается */
  function chLead(tab, skip) {
    return ((tab && tab.items) || []).filter(function (x) { return x.entityId !== skip && ent(x.entityId).type !== 'group'; })
      .map(function (x, i) { return [x, (x.verses || []).length, i]; }).sort(function (a, b) { return b[1] - a[1] || a[2] - b[2]; }).map(function (x) { return x[0]; });
  }
  function nearWho(x, kind) {
    if (!x) return '';
    var id = x.entityId, e = ent(id), pic = '', v = (x.verses || [])[0];
    if (kind === 'place') { var pl = placeBlock(id), src = pl && fl(pl.flat || pl.avatar || pl.image); if (src) pic = '<img src="' + src + '" alt="" loading="lazy" decoding="async">'; else pic = I('pin', 34, 'currentColor', 1.6); }
    else { var p = personBlock(id), im = p && (p.image || p.avatar); pic = im ? '<img src="' + fl(im) + '" alt="" loading="lazy" decoding="async">' : SILH; }
    return '<button class="hm-who ' + kind + '" data-act="ent" data-id="' + esc(id) + '"><span class="pic">' + pic + '</span><span class="t"><em>' + (kind === 'place' ? 'Место' : 'Человек') + '</em><b>' + esc(e.name) + '</b>' + (v ? '<span>' + ref(v) + '</span>' : '') + '</span></button>';
  }
  // Вопрос путеводителя — всегда с его лицом: он говорит на «ты», приложение — на «вы»
  function guideQuestion(q) {
    return '<button class="hm-q" data-act="hmg" data-g="q" data-id="' + esc(q.id) + '" data-v="' + q.verseId + '"><span class="who">' + MASCOT(36) + '<em><b>Путеводитель спрашивает</b>' + ref(q.verseId) + '</em></span><span class="tx">' + esc(q.text) + '</span><span class="go">' + (q.answered ? 'Ответ записан · открыть' : 'Ответить в тексте') + I('arrow', 16, 'currentColor', 2.4) + '</span></button>';
  }
  function nearChapter(n) {
    var tabs = chapterTabs(n), get = function (id) { return tabs.filter(function (t) { return t.id === id; })[0]; };
    var places = chLead(get('places')), people = chLead(get('people'), 'person:jesus-christ');
    var withPic = people.filter(function (x) { var p = personBlock(x.entityId); return p && (p.image || p.avatar); });
    var placePic = places.filter(function (x) { var p = placeBlock(x.entityId); return p && (p.flat || p.avatar || p.image); });
    var book = G() ? gBook(n) : null, h = '';
    var q = book && (book.questions.filter(function (x) { return !x.answered; })[0] || book.questions[0]);
    if (q) h += guideQuestion(q);
    var who = nearWho(placePic[0] || places[0], 'place') + nearWho(withPic[0] || people[0], 'person');
    if (who) h += '<div class="hm-whos">' + who + '</div>';
    var watch = book ? book.watch.map(function (id) { return book.stops.filter(function (s) { return s.id === id; })[0]; }).filter(Boolean) : [];
    if (watch.length) h += '<div class="hm-watch"><h3>За чем следить</h3>' + watch.map(function (s) {
      return '<button data-act="hmg" data-g="f" data-id="' + esc(s.id) + '" data-v="' + s.verseId + '">' + gSign(s.dir, 20) + '<span><b>' + esc(s.title) + '</b><em>' + esc(FDIR[s.dir] ? FDIR[s.dir].name : '') + ' · ' + ref(s.verseId) + '</em></span>' + (s.open ? '<i aria-label="найдено">' + I('check', 14, 'currentColor', 3) + '</i>' : I('right', 16, 'currentColor', 2)) + '</button>';
    }).join('') + '</div>';
    return h ? '<section class="hm-near" aria-labelledby="hmNear"><div class="hm-h"><h2 id="hmNear">Глава ' + n + ' вблизи</h2></div>' + h + '</section>' : '';
  }
  function soonStrip() {
    return '<button class="hm-soon" data-act="wsideas"><span class="ics" aria-hidden="true">' + ['faudio', 'fchrono', 'fcards', 'flex'].map(function (k) { return '<i style="--c:' + SOONINFO[k][4] + '">' + I(k, 18, 'currentColor', 1.8) + '</i>'; }).join('') + '</span>' +
      '<span class="t"><b>' + SOON2.length + ' идей от сообщества</b><span>Отметьте, какие нужны вам</span></span>' + I('right', 18, 'currentColor', 2) + '</button>';
  }
  function renderHome() {
    var n = (ui.bm && ui.bm.ch) || ui.ch, bs = banners(n);
    var intro = !ui.homeSeen; ui.homeSeen = true;
    return '<div class="screen hm' + (intro ? ' intro' : '') + '"><div class="scroll" id="hscroll"><header class="hm-head"><img src="assets/brand/logo.webp" alt="Bible Super App"><button class="hm-search" data-act="search" aria-label="Поиск">' + I('search', 19, 'currentColor', 2) + '</button></header>' +
      '<div class="hm-car"><div class="hm-tr" id="htr">' + bs.join('') + '</div></div><div class="hm-dots" id="hdots">' + bs.map(function (x, i) { return '<button class="' + (i ? '' : 'on') + '" data-i="' + i + '" aria-label="Баннер ' + (i + 1) + ' из ' + bs.length + '"></button>'; }).join('') + '</div>' +
      '<div class="hm-low"><div>' + launcher(n) + bookPath(n) + '</div><div>' + nearChapter(n) + soonStrip() + '</div></div><p class="hm-promise">Текст Библии неизменен. Форматы работают вокруг него.</p><div class="pad-nav"></div></div></div>';
  }
  // Карусель: листается пальцем (scroll-snap) и мышью (перетаскивание), точки следят за прокруткой, клик по точке листает
  function wireCar(tr, dots, onIdx) {
    if (!tr || !tr.firstElementChild) return;
    var items = [].slice.call(tr.children), ds = dots ? [].slice.call(dots.children) : [], pad = parseFloat(getComputedStyle(tr).scrollPaddingLeft) || 0;
    function pos(i) { return items[i].getBoundingClientRect().left - tr.getBoundingClientRect().left - pad + tr.scrollLeft; }
    function idx() { var k = 0, m = 1e9; items.forEach(function (c, i) { var d = Math.abs(c.getBoundingClientRect().left - tr.getBoundingClientRect().left - pad); if (d < m) { m = d; k = i; } }); return k; }
    function go(i, smooth) { tr.scrollTo({ left: pos(Math.max(0, Math.min(items.length - 1, i))), behavior: smooth ? 'smooth' : 'auto' }); }
    function upd() { var k = idx(); ds.forEach(function (d, i) { d.classList.toggle('on', i === k); }); if (onIdx) onIdx(k); }
    tr.addEventListener('scroll', upd, { passive: true });
    if (dots) dots.addEventListener('click', function (e) { var bt = e.target.closest('button[data-i]'); if (bt) return go(+bt.dataset.i, true); var best = 0, m = 1e9; ds.forEach(function (d, i) { var r = d.getBoundingClientRect(), dd = Math.abs(e.clientX - (r.left + r.width / 2)); if (dd < m) { m = dd; best = i; } }); go(best, true); });
    var x0 = null, s0 = 0, i0 = 0, moved = false, just = false;
    tr.addEventListener('click', function (ev) { if (just) { ev.stopPropagation(); ev.preventDefault(); } }, true);
    tr.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) { x0 = e.clientX; s0 = tr.scrollLeft; i0 = idx(); moved = false; } });
    tr.addEventListener('pointermove', function (e) {
      if (x0 == null) return;
      if (!moved && Math.abs(e.clientX - x0) > 6) { moved = true; tr.style.scrollSnapType = 'none'; tr.classList.add('drag'); tr.setPointerCapture(e.pointerId); }
      if (moved) tr.scrollLeft = s0 - (e.clientX - x0);
    });
    function end(e) {
      if (x0 == null) return; var dx = e.clientX - x0; x0 = null;
      if (!moved) return;
      var k = idx(); if (k === i0 && Math.abs(dx) > 40) k = i0 + (dx < 0 ? 1 : -1);
      tr.classList.remove('drag'); tr.style.scrollSnapType = ''; go(k, true);
      just = true; setTimeout(function () { just = false; }, 0);
    }
    tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
    upd(); return { go: go };
  }
  function afterHome() {
    var sc = document.getElementById('hscroll'); if (!sc) return;
    sc.addEventListener('scroll', function () { var nav = document.getElementById('nav'), dy = sc.scrollTop - (sc._y || 0); if (nav && Date.now() < navCalm) { sc._y = sc.scrollTop; return; } if (nav && Math.abs(dy) > 6) { nav.classList.toggle('hide', dy > 0 && sc.scrollTop > 80); sc._y = sc.scrollTop; navBack(); } }, { passive: true });
    wireCar(document.getElementById('htr'), document.getElementById('hdots'));
    var rail = document.getElementById('hrail'), now = rail && rail.querySelector('.now');
    if (now) rail.scrollLeft = now.offsetLeft - 16;
  }

  /* Стили иллюстрации: какие стили дают главе свою картинку (картинка «<глава>-<стиль>.webp»), без своего списка в интерфейсе */
  var STY_CACHE = {};
  function styleSet(n) {
    var b = ill(n); if (!b) return null;
    if (!STY_CACHE[n]) {
      var orig = b.styleId, list = [];
      (b.styles || []).forEach(function (s) { BSA.settings.set('bsa.illustrations', 'styleId', s.id); var x = ill(n); if (x && x.image && x.image.indexOf('-' + s.id + '.webp') > 0) list.push({ id: s.id, name: s.name, image: x.image }); });
      BSA.settings.set('bsa.illustrations', 'styleId', orig);
      STY_CACHE[n] = list;
    }
    var l = STY_CACHE[n], k = Math.max(0, l.map(function (s) { return s.image; }).indexOf(b.image));  // стиль той картинки, что видна
    return { list: l, k: k };
  }
  function styleBtn(n, b, s) {
    var nmx = esc((s.list[s.k] || {}).name || styleName(b));
    return '<div class="sbtn3" role="group" aria-label="Стиль иллюстрации"><button class="ar" data-act="nextstyle" data-ch="' + n + '" data-dir="-1" aria-label="Предыдущий стиль">' + I('left', 14, 'currentColor', 2.4) + '</button><button class="mid" data-act="nextstyle" data-ch="' + n + '" aria-label="Стиль иллюстрации: ' + nmx + '. Следующий"><span class="nm">' + nmx + '</span><span class="ct" aria-hidden="true">' + s.list.map(function (x, i) { return '<i' + (i === s.k ? ' class="on"' : '') + '></i>'; }).join('') + '</span></button><button class="ar" data-act="nextstyle" data-ch="' + n + '" data-dir="1" aria-label="Следующий стиль">' + I('right', 14, 'currentColor', 2.4) + '</button></div>';
  }
  // Смена обложки: старая картинка рассыпается плитками 6×12 по диагонали, под ней проявляется новая (≤450 мс, transform/opacity)
  function tileSwap(c, im, swap) {
    var old = c.querySelector('.tiles'); if (old) old.remove();
    var cw = im.clientWidth, ch = im.clientHeight, nw = im.naturalWidth, nh = im.naturalHeight;
    if ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !cw || !nw) return swap();
    var sc = Math.max(cw / nw, ch / nh), dw = nw * sc, dh = nh * sc, pos = (im.style.objectPosition || '50% 26%').split(' ').map(parseFloat);
    var ox = (cw - dw) * pos[0] / 100, oy = (ch - dh) * pos[1] / 100, R = 12, C = 6, tw = cw / C, th = ch / R, h = '';
    for (var r = 0; r < R; r++) for (var k = 0; k < C; k++) h += '<i style="left:' + (k * tw).toFixed(1) + 'px;top:' + (r * th).toFixed(1) + 'px;width:' + (tw + 1).toFixed(1) + 'px;height:' + (th + 1).toFixed(1) + 'px;background-position:' + (ox - k * tw).toFixed(1) + 'px ' + (oy - r * th).toFixed(1) + 'px;animation-delay:' + (r + k) * 13 + 'ms"></i>';
    var ov = document.createElement('div'); ov.className = 'tiles'; ov.setAttribute('aria-hidden', 'true');
    ov.style.setProperty('--o', 'url("' + im.src + '")'); ov.style.setProperty('--bs', dw.toFixed(1) + 'px ' + dh.toFixed(1) + 'px'); ov.innerHTML = h; ov.style.transform = im.style.transform;
    im.after(ov); swap(); im.classList.remove('tin'); void im.offsetWidth; im.classList.add('tin');
    setTimeout(function () { ov.remove(); im.classList.remove('tin'); }, 460);
  }
  // Кнопка стиля: меняем текст на месте, ширина плавно подстраивается (~250 мс)
  function styleBtnSwap(bt, n, b, s) {
    var w0 = bt.offsetWidth, nm = bt.querySelector('.nm'), ct = bt.querySelector('.ct'), name = (s.list[s.k] || {}).name || styleName(b);
    if (!nm || !ct) { bt.outerHTML = styleBtn(n, b, s); return; }
    nm.textContent = name; [].forEach.call(ct.children, function (d, i) { d.classList.toggle('on', i === s.k); }); bt.querySelector('.mid').setAttribute('aria-label', 'Стиль иллюстрации: ' + name + '. Следующий');
    var w1 = bt.offsetWidth; if (!bt.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || w0 === w1) return;
    bt.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], { duration: 250, easing: 'cubic-bezier(.2,.7,.2,1)' });
    nm.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: 'ease-out' });
  }
  function nextStyle(n, pick, dir, ready) {   // ready — картинка уже на экране (смена из полной иллюстрации)
    var s = styleSet(n); if (!s || !s.list.length) return;
    if (!ui.styleHint) { ui.styleHint = true; saveUi(); }
    pick = pick || s.list[(s.k + (dir || 1) + s.list.length) % s.list.length].id;
    BSA.settings.set('bsa.illustrations', 'styleId', pick);
    if (ui.tab === 'bible' && !ui.stack.length) {  // в читалке — только картинка и кнопка, без перерисовки и прокрутки
      app.querySelectorAll('.sty').forEach(function (r) { var on = r.dataset.id === pick; r.classList.toggle('on', on); r.setAttribute('aria-pressed', on); r.querySelector('.ck').innerHTML = on ? I('check', 16, 'currentColor', 2.6) : ''; r.querySelector('.t span').textContent = on ? 'Сейчас на обложке' : 'Показать на обложке'; });
      var c = app.querySelector('.cover.rc'), b = ill(n), im = c && c.querySelector('img.ill'), bt = c && c.querySelector('.sbtn3');
      if (im && b) {
        if (ready) { im.src = b.image; im.dataset.focus = coverFocus(b); frame(im, ready); } else {
        var pre = new Image(), swap = function () { im.src = b.image; im.dataset.focus = coverFocus(b); im.onload = function () { frame(im); }; };
        pre.onload = pre.onerror = function () { tileSwap(c, im, swap); }; pre.src = b.image; }
      }
      if (bt) styleBtnSwap(bt, n, b, styleSet(n));
      return;
    }
    render();
  }

  // Свайп по обложке: влево — следующий стиль, вправо — предыдущий (порог 50 px; направление по первым 10 px; мышью — перетаскивание)
  var sw0 = null, swAt = 0;
  app.addEventListener('pointerdown', function (e) {
    var c = e.target.closest('.cover.rc'); if (!c || e.target.closest('button,a') || !c.querySelector('.sbtn3') || (e.pointerType === 'mouse' && e.button)) return;
    sw0 = { x: e.clientX, y: e.clientY, lock: 0 };
  });
  app.addEventListener('pointermove', function (e) {
    if (!sw0 || sw0.lock) return;
    var dx = e.clientX - sw0.x, dy = e.clientY - sw0.y; if (Math.max(Math.abs(dx), Math.abs(dy)) >= 10) sw0.lock = Math.abs(dx) > Math.abs(dy) ? 1 : -1;
  });
  app.addEventListener('pointerup', function (e) {
    var s = sw0; sw0 = null; if (!s || s.lock !== 1) return;
    var dx = e.clientX - s.x; if (Math.abs(dx) < 50) return;
    swAt = Date.now(); nextStyle(ui.ch, null, dx < 0 ? 1 : -1);
  });
  app.addEventListener('pointercancel', function () { sw0 = null; });
  app.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('.cover.rc')) e.preventDefault(); });
  app.addEventListener('click', function (e) { if (Date.now() - swAt < 400 && e.target.closest('.cover.rc')) { swAt = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  // Очередь подсказок читалки: видна одна из — облако, подсказка стиля, плашка шага, чип-подсказка, зацепка. Задача возвращает true (показала/снята) или false (ещё рано)
  var hintQ = [], hintT = null;
  function hintBusy() { return !!app.querySelector('.gcl,.gbub:not(.wait):not(.out),.shint,.gpq,.gchip.hint'); }
  function hintAdd(fn) { hintQ.push(fn); hintPump(); }
  function hintPump() {
    clearTimeout(hintT); hintT = null;
    for (var i = 0; i < hintQ.length && !hintBusy();) { if (hintQ[i]()) hintQ.splice(i, 1); else i++; }
    if (hintQ.length) hintT = setTimeout(hintPump, 600);
  }
  /* свайп, начатый на плашке плана или меню (вне прокручиваемого слоя), прокручивает текст */
  var fwd = null, fwdMoved = false;
  app.addEventListener('touchstart', function (e) { var t = e.target.closest && e.target.closest('.gchip,.nav'); fwd = t ? { y: e.touches[0].clientY, x: e.touches[0].clientX, on: false } : null; fwdMoved = false; }, { passive: true });
  app.addEventListener('touchmove', function (e) {
    if (!fwd) return; var y = e.touches[0].clientY, dy = y - fwd.y;
    if (!fwd.on && (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(e.touches[0].clientX - fwd.x))) return;
    var sc = document.getElementById('rscroll') || app.querySelector('.scroll'); if (!sc) return;
    fwd.on = fwdMoved = true; sc.scrollTop -= dy; fwd.y = y; e.preventDefault();
  }, { passive: false });
  app.addEventListener('click', function (e) { if (fwdMoved) { fwdMoved = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('scroll', function (e) { var t = e.target; if (t && t.id === 'rscroll' && t.scrollTop > 160) app.querySelectorAll('.shint').forEach(function (x) { x.remove(); }); }, true);
  function styleHintOnce() {
    if (ui.styleHint || !app.querySelector('.cover.rc .sbtn3')) return;
    hintAdd(function () {
      var sc = document.getElementById('rscroll'); if (!sc || ui.styleHint || !app.querySelector('.cover.rc .sbtn3')) return true;
      if (sc.scrollTop > 120 || sheetOn || app.querySelector('#layer .sheet,.gmo,.qwin,.viewer')) return false;  // не время (текст, лист, оверлей) — отложить
      ui.styleHint = true; saveUi();
      // подсказка живёт внутри самой кнопки стиля: ни картинку, ни плакат главы ничто не накрывает
      var d = document.createElement('span'); d.className = 'shint'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite'); d.innerHTML = '<span aria-hidden="true">← свайп →</span><span class="sr-only">Свайп по картинке — другой стиль</span>';
      var mid = app.querySelector('.cover.rc .sbtn3 .mid'); if (!mid) return true; mid.appendChild(d);
      setTimeout(function () { d.classList.add('out'); setTimeout(function () { d.remove(); }, 320); }, 2800);
      return true;
    });
  }

  /* Лента форматов в читалке: стеклянные плитки на нижнем крае иллюстрации; выбранная — белая */
  function chEvents(n) { return (ENT.events || []).filter(function (e) { return chOf(e.ref) === n; }); }
  function ribbon(n) {
    var it = [['text', 'ftext', 'Текст', '']];
    chapterTabs(n).forEach(function (t) { it.push([t.id, t.id === 'people' ? 'fperson' : 'fmap', t.id === 'people' ? 'Персонажи' : 'Места', t.items.length]); });
    var ev = (H.on('bsa.map') || H.on('bsa.dossier')) ? chEvents(n).length : 0; if (ev) it.push(['events', 'fevent', 'События', ev]);
    var h = it.map(function (x) { var on = ui.chTab === x[0]; return '<button class="' + (on ? 'on' : '') + '" data-act="chtab" data-id="' + x[0] + '" aria-pressed="' + on + '"><i>' + I(x[1], 19) + (x[3] ? '<em>' + x[3] + '</em>' : '') + '</i><span>' + x[2] + '</span></button>'; }).join('');
    function tb(id, ic, nm) { var on = ui.chTab === id; return '<button class="' + (on ? 'on' : '') + '" data-act="chtab" data-id="' + id + '" aria-pressed="' + on + '"><i>' + I(ic, 19) + '</i><span>' + nm + '</span></button>'; }
    if (G()) h += tb('plan', 'fguide', 'План');
    if (H.on('bsa.illustrations') && ill(n) && ill(n).image) h += tb('ill', 'fill', 'Картины');
    h += SOON2.slice(0, 3).map(function (x) { return '<button class="soon" data-act="toast" data-msg="' + esc(soonMsg(x[1])) + '"><i>' + I(x[0], 19) + '</i><span>' + x[1] + '</span></button>'; }).join('');
    h += '<button class="soon" data-act="ws" data-id="shop"><i>' + I('plus', 19) + '</i><span>Ещё ' + (SOON2.length - 3) + '</span></button>';
    return '<nav class="rib" aria-label="Форматы главы"><div class="tr" id="ribtr">' + h + '</div><div class="trk" id="ribth"></div></nav>';
  }
  function wireRibbon() {
    var tr = document.getElementById('ribtr'), dt = document.getElementById('ribth'); if (!tr || !dt) return;
    // точки-страницы: следят за прокруткой, клик по точке листает
    var pg = Math.max(1, Math.ceil(tr.scrollWidth / Math.max(1, tr.clientWidth) - 0.05)), maxS = tr.scrollWidth - tr.clientWidth;
    dt.innerHTML = Array.apply(null, Array(pg)).map(function (x, i) { return '<button data-i="' + i + '" aria-label="Лента, страница ' + (i + 1) + '"></button>'; }).join('');
    dt.style.visibility = pg > 1 && maxS > 4 ? '' : 'hidden';
    function upd() { var k = maxS > 0 ? Math.round((pg - 1) * tr.scrollLeft / maxS) : 0; dt.querySelectorAll('button').forEach(function (d, i) { d.classList.toggle('on', i === k); }); }
    tr.addEventListener('scroll', upd, { passive: true }); upd();
    dt.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) tr.scrollTo({ left: maxS * (+b.dataset.i) / Math.max(1, pg - 1), behavior: 'smooth' }); });
    // мышь листает перетаскиванием (палец листает сам)
    var x0 = null, s0 = 0, moved = false;
    tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; x0 = e.clientX; s0 = tr.scrollLeft; moved = false; });
    tr.addEventListener('pointermove', function (e) { if (x0 == null) return; var d = e.clientX - x0; if (Math.abs(d) > 5 && !moved) { moved = true; tr.setPointerCapture(e.pointerId); tr.classList.add('drag'); } if (moved) tr.scrollLeft = s0 - d; });
    function end() { if (x0 == null) return; x0 = null; tr.classList.remove('drag'); if (moved) swallowClick(); }
    tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
    var on = tr.querySelector('.on'); if (on && on.offsetLeft > tr.clientWidth - 60) tr.scrollLeft = on.offsetLeft - 20;
  }
  function chHead(n) {
    return '<div class="chh"><button class="ar" data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' disabled' : '') + ' aria-label="Предыдущая глава">' + I('left', 18, 'currentColor', 2) + '</button><button class="md" data-act="chpick" aria-label="Все главы"><em>Евангелие от Иоанна</em><b>Глава ' + n + '</b></button><button class="ar" data-act="read" data-ch="' + (n + 1) + '"' + (n === LAST ? ' disabled' : '') + ' aria-label="Следующая глава">' + I('right', 18, 'currentColor', 2) + '</button><i class="cprog" id="cbar" role="progressbar" aria-label="Прогресс главы"></i></div>';
  }
  /* Вкладки ленты: строки одной системы (trow — в 02-cover-reader.js) */
  function namesOf(ids, max) {
    var p = (ids || []).filter(function (x) { return x.indexOf('person:') === 0 || x.indexOf('group:') === 0; });
    return p.slice(0, max || 3).map(function (x) { return ent(x).name; }).join(', ') + (p.length > (max || 3) ? ' и ещё ' + (p.length - (max || 3)) : '');
  }
  // Картинка события — место (нажатие на неё открывает карту), а без места — значок
  function placeThumb(id) {
    if (!id) return tileIc('fevent', 'ev');
    return '<span class="pthumb" role="link" tabindex="0" aria-label="' + esc(ent(id).name) + ': на карте" ' + (H.on('bsa.map') ? 'data-act="page" data-id="map" data-p="' : 'data-act="ent" data-id="') + esc(id) + '">' + avatarOf(id, 's48') + '</span>';
  }
  function eventsTab(n) {
    var evs = chEvents(n);
    if (!evs.length) return '<div class="tempty">' + tileIc('fevent') + '<b>Событий в хронике нет</b><p>В Ин ' + n + ' хроника не выделяет отдельных событий. ' + esc(chWhen(n)) + '.</p></div>';
    return '<div class="trows">' + evs.map(function (e) {
      var who = (e.participants || []).filter(function (x) { return x !== 'person:jesus-christ'; });
      var sub = [e.place ? ent(e.place).name : '', namesOf(who.length ? who : e.participants, 1)].filter(Boolean).join(' · ');
      var row = trow({ act: 'goverse', id: e.ref.split('-')[0], cls: 'ev', thumb: e.place ? '' : placeThumb(e.place), title: e.title, sub: sub, tail: esc(shortRef(e.ref)) });
      if (!e.place) return row;
      // картинка места — отдельная кнопка: по ней на карту (без Карты — в карточку места), по строке — к стиху
      return '<div class="trowx"><button class="tmap" ' + (H.on('bsa.map') ? 'data-act="page" data-id="map" data-p="' : 'data-act="ent" data-id="') + esc(e.place) + '" aria-label="' + esc(ent(e.place).name) + ': на карте">' + placeThumb(e.place) + '</button>' + row + '</div>';
    }).join('') + '</div>';
  }
  // План главы: события, образы и новые персонажи по порядку стихов
  var FIRSTCH = null;
  function firstCh(id) {
    if (!FIRSTCH) { FIRSTCH = {}; Object.keys(MENT).forEach(function (v) { var c = chOf(v); MENT[v].forEach(function (m) { if (!(FIRSTCH[m.e] <= c)) FIRSTCH[m.e] = c; }); }); }
    return FIRSTCH[id] || 99;
  }
  function planTab(n) {
    var p = gPlan(), c = p && p.chapters[n - 1], pts = [], seen = {};
    function vn(v) { return vOf(v); }
    ((c && c.events) || []).forEach(function (e) {
      var v = String(e.ref).split('-')[0], done = e.state === 'done';
      pts.push({ n: vn(v), h: trow({ act: 'goverse', id: v, cls: 'ev' + (done ? ' done' : e.state === 'current' ? ' now' : ''), thumb: tileIc(done ? 'check' : 'fevent', done ? 'done' : 'ev'), title: e.title, sub: 'Событие' + (done ? ' · прочитано' : ''), tail: esc(shortRef(e.ref)) }) });
    });
    ((p && p.images && p.images.items) || []).forEach(function (t) {
      var tv = t.verseId; if (!tv || chOf(tv) !== n) return;
      pts.push({ n: vn(tv) + 0.5, h: trow({ act: 'goverse', id: tv, cls: 'tr', thumb: tileIc('star', t.open ? 'done' : ''), title: t.open ? t.line : 'Образ ' + t.n, sub: t.open ? 'Образ' : 'Откроется в тексте', tail: esc(shortRef(tv)) }) });
    });
    chapterTabs(n).filter(function (t) { return t.id === 'people'; }).forEach(function (t) { t.items.forEach(function (it) {
      var first = it.verses.slice().sort(function (a, b) { return vn(a) - vn(b); })[0], e = ent(it.entityId);
      if (!first || e.type !== 'person' || firstCh(it.entityId) < n) return;
      pts.push({ n: vn(first) + 0.2, h: trow({ act: 'ent', id: it.entityId, cls: 'person', thumb: avatarOf(it.entityId, 's48'), title: e.name, sub: 'Новое лицо в книге', tail: esc(shortRef(first)) }) });
    }); });
    pts.sort(function (a, b) { return a.n - b.n; });
    var mine = G() ? gMarks(n).filter(function (g) { return g.mark.kind === 'question' && g.mark.answered; }) : [];
    var mh = mine.length ? '<div class="myans"><h4>Мои ответы</h4>' + mine.map(function (g) { var a = g.mark.answered; return '<button data-act="goverse" data-id="' + g.verseId + '"><b>' + esc(g.mark.text) + '</b><span>' + esc(a.text || a.label || '') + ' · ' + esc(ref(g.verseId)) + '</span></button>'; }).join('') + '</div>' : '';
    return mh + (pts.length ? '<div class="trows">' + pts.map(function (x) { return x.h; }).join('') + '</div>' : '<div class="tempty">' + tileIc('fguide') + '<b>Плана этой главы пока нет</b></div>') + '<button class="link-card wide" data-act="rguide">План всей книги' + I('right', 18, 'var(--accent)', 2) + '</button>';
  }
  // Иллюстрации: стили теми же строками — своя картинка главы в каждом стиле
  function stylesTab(n) {
    var s = styleSet(n); if (!s || !s.list.length) return '';
    return '<div class="trows">' + s.list.map(function (x, i) {
      var on = i === s.k;
      return '<button class="trow sty' + (on ? ' on' : '') + '" data-act="nextstyle" data-ch="' + n + '" data-id="' + x.id + '" aria-pressed="' + on + '">' + thumbHtml(x.image) + '<span class="t"><b>' + esc(x.name) + '</b><span>' + (on ? 'Сейчас на обложке' : 'Показать на обложке') + '</span></span><span class="ck">' + (on ? I('check', 16, 'currentColor', 2.6) : '') + '</span></button>';
    }).join('') + '</div>';
  }

  /* Шторка «Слои»: что подключено к тексту главы */
  function openLayers(instant) {
    var rows = LIVE2.concat([['bsa.game', 'fgame', 'Игры']], H.status('bsa.keyverses').installed ? [['bsa.keyverses', 'star', 'Ключевые стихи']] : []).map(function (x) {
      var st = H.status(x[0]), f = FMT[x[0]];
      return '<button class="lrow" data-act="lswitch" data-id="' + x[0] + '"><span class="li">' + I(x[1], 20) + '</span><span class="t"><b>' + x[2] + '</b><span>' + esc(!st.enabled && st.wanted ? 'Ждёт: ' + (st.blockedBy || []).map(function (b) { return b.label; }).join(', ') : f.sub()) + '</span></span><span class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '"></span></button>';
    }).join('');
    openSheet('<div class="pad"><div><h2>Слои главы</h2><span class="meta">Форматы поверх текста. Сам текст не меняется.</span></div><div class="lrows">' + rows +
      '<button class="lrow" data-act="lmarks"><span class="li">' + I('ftext', 20) + '</span><span class="t"><b>Разметка в тексте</b><span>Подчёркивания и значки на поле</span></span><span class="switch' + (ui.marks ? ' on' : '') + '" role="switch" aria-checked="' + ui.marks + '"></span></button></div>' +
      '<button class="link-card" style="justify-content:space-between" data-act="meet">Материал к встрече' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="link-card" style="justify-content:space-between" data-act="aa">Размер текста и тема' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="link-card" style="justify-content:space-between" data-act="ws" data-id="shop">Ещё ' + SOON2.length + ' форматов в Мастерской' + I('right', 18, 'var(--accent)', 2) + '</button></div>', { label: 'Слои', instant: instant });
  }
  /* Материал к встрече группы: данные data/meeting-v1.js, текст стихов — из текста главы */
  function meetData(n) {
    var m = (window.BSA_MEETING || {})['JHN.' + n]; if (!m) return null;
    var vs = ((window.BSA_KEYVERSES || {})[n] || []).map(function (k) {
      var id = 'JHN.' + n + '.' + k[0], t = VERSE[id].t, r = 'Ин ' + n + ':' + k[0], nx = VERSE['JHN.' + n + '.' + (k[0] + 1)];
      if (/[:,]$/.test(t) && nx) { t += ' ' + nx.t; r += '–' + (k[0] + 1); }  // стих оборван на двоеточии/запятой — берём продолжение
      return { id: id, r: r, t: t, why: k[1] };
    });
    var src = m.s.map(function (s) { var a = s.split('-'); return { id: 'JHN.' + n + '.' + a[0], r: 'Ин ' + n + ':' + a[0] + (a[1] ? '–' + a[1] : '') }; });
    var ev = chEvents(n).map(function (e) { return { id: e.ref.split('-')[0], ref: rangeRef(e.ref), t: e.title }; });
    return { m: m, vs: vs, src: src, ev: ev };
  }
  function meetText(n) {
    var d = meetData(n); if (!d) return '';
    return 'Ин ' + n + ' — материал к встрече\n\nО главе\n' + d.m.sum + (d.m.ctx ? '\n\nКонтекст эпохи\n' + d.m.ctx + ' (' + d.m.ctxSrc + ')' : '') + '\n\nВопросы\n' + d.m.q.map(function (q, i) { return (i + 1) + '. ' + q; }).join('\n') +
      '\n\nКлючевые стихи\n' + d.vs.map(function (v) { return v.r + ' — «' + v.t + '»\n' + v.why; }).join('\n') + '\n\nИсточники\n' + (d.ev.length ? d.ev.map(function (e) { return e.ref + ' — ' + e.t; }) : d.src.map(function (s) { return s.r; })).join('\n') +
      '\n\n(Черновик редакции BSA — требует проверки служителем)';
  }
  var meetCur = 0, meetBack = null;
  function meetBtn(n) { return (window.BSA_MEETING || {})['JHN.' + n] ? '<button class="link-card" style="justify-content:space-between;margin:12px 16px 0;width:calc(100% - 32px)" data-act="meet" data-ch="' + n + '"><span class="t"><b>Материал к встрече</b><span class="s">Вопросы и ключевые стихи для группы</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>' : ''; }
  function openMeeting(n, y) {
    n = n || ui.ch; var d = meetData(n), h; meetCur = n;
    if (!d) { toast('Материал к этой главе ещё готовится'); return; }
    function go(x) { return '<button class="link-card" data-act="mgo" data-id="' + x.id + '"><span class="t"><b>' + esc(x.r) + '</b></span>' + I('right', 16, 'var(--accent)', 2) + '</button>'; }
    // шапка листа одна и всегда на месте: заголовок и соседние главы; под неё ничего не «заезжает» и заголовок не повторяется
    function nb(k, dir) { return '<button data-act="mnav" data-ch="' + k + '"' + (meetData(k) ? ' aria-label="Материал к Ин ' + k + '"' : ' disabled aria-hidden="true"') + '>' + I(dir, 18, 'currentColor', 2.2) + '</button>'; }
    h = '<div class="mthead"><div><h2>Ин ' + n + ' · к встрече</h2><span>Материал для разговора</span></div>' + nb(n - 1, 'left') + nb(n + 1, 'right') + '</div>' +
      '<div class="pad mtpad"><p class="meta">Черновик редакции BSA — требует проверки служителем</p>' +
      '<div class="sh3" style="margin:0"><b>О главе</b></div><p style="margin:0;font:400 15px/1.5 var(--f);color:var(--ink)">' + esc(d.m.sum) + '</p>' +
      (d.m.note ? '<p class="meta">' + esc(d.m.note) + '</p>' : '') + (d.m.ctx ? '<div class="sh3" style="margin:6px 0 0"><b>Контекст эпохи</b></div><p style="margin:0;font:400 15px/1.5 var(--f);color:var(--ink)">' + esc(d.m.ctx) + '</p><p class="meta">' + esc(d.m.ctxSrc) + '</p>' : '') +
      '<div class="sh3" style="margin:6px 0 0"><b>Вопросы</b></div><ol class="mtq">' + d.m.q.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>' +
      '<div class="sh3" style="margin:6px 0 0"><b>Ключевые стихи</b></div>' + d.vs.map(function (v) { return '<button class="link-card mtv" data-act="mgo" data-id="' + v.id + '"><span class="t"><b>' + v.r + '</b><span class="s">' + esc(v.t) + '</span><span class="s" style="opacity:.7">' + esc(v.why) + '</span></span></button>'; }).join('') +
      '<div class="sh3" style="margin:6px 0 0"><b>Источники</b></div>' + (d.ev.length ? '' : d.src.map(go).join('')) + d.ev.map(function (e) { return go({ id: e.id, r: e.ref + ' — ' + e.t }); }).join('') +
      '<div class="mtbar"><button class="btn" data-act="mcopy">Копировать</button><button class="btn" data-act="mshare">Поделиться</button></div></div>';
    openSheet(h, { label: 'Материал к встрече' });
    if (y) { var mb = document.querySelector('#layer .body'); if (mb) mb.scrollTop = y; }
  }
  /* Папка «Игры» на главной */
  function openGames() {
    var gs = H.status('bsa.game'), r = H.readCount();
    openSheet('<div class="pad"><div><h2>Игры</h2><span class="meta">Игры по событиям Евангелия</span></div><div class="lrows">' +
      '<button class="lrow" data-act="fmtopen" data-id="bsa.game"><span class="li">' + I('fgame', 20) + '</span><span class="t"><b>Заместитель Пилата</b><span>' + (gs.enabled ? 'Решения и последствия · 16+' : 'Формат выключен') + '</span></span>' + I(gs.enabled ? 'right' : 'lock', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Квиз для группы')) + '"><span class="li">' + I('fquiz', 20) + '</span><span class="t"><b>Квиз для группы</b><span>Идея · скоро</span></span></button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Запомнить стих')) + '"><span class="li">' + I('fmem', 20) + '</span><span class="t"><b>Запомнить стих</b><span>Идея · скоро</span></span></button></div></div>', { label: 'Игры' });
  }


  /* Десктоп: слева от телефона — о чём приложение, для жюри и показа (на узких экранах скрыто) */
  function showcase() {
    var st = document.querySelector('.stage'); if (!st || st.querySelector('.showcase')) return;
    var verses = TEXT.chapters.reduce(function (s, c) { return s + c.verses.length; }, 0), k = Object.keys(ENT.entities), cnt = function (t) { return k.filter(function (x) { return ENT.entities[x].type === t; }).length; };
    var pics = ''; for (var n = 1; n <= LAST; n++) { var b = ill(n); if (b && b.image) pics += '<button data-act="showch" data-ch="' + n + '" aria-label="Глава ' + n + ': ' + esc(chName(n)) + '" title="' + n + '. ' + esc(chName(n)) + '"><img src="' + b.image + '" alt="" loading="lazy" decoding="async"></button>'; }
    var el = document.createElement('aside'); el.className = 'showcase'; el.setAttribute('aria-label', 'О приложении');
    el.innerHTML = '<img class="sc-logo" src="assets/brand/logo.webp" alt="Bible Super App"><h1>Текст не меняется.<br>Слои — ваши.</h1><p>Евангелие от Иоанна целиком. Карта, люди, путеводитель, картины и игра ложатся поверх текста — и убираются одним нажатием.</p>' +
      '<dl>' + [[LAST, 'глава'], [verses, plural(verses, 'стих', 'стиха', 'стихов')], [cnt('person'), 'в досье людей'], [cnt('place'), 'на карте мест']].map(function (x) { return '<div><dt>' + x[1] + '</dt><dd>' + x[0] + '</dd></div>'; }).join('') + '</dl><div class="sc-pics">' + pics + '</div>';
    st.appendChild(el);
    if (window.BSA_ART) window.BSA_ART.scan(el);
    el.addEventListener('click', function (e) { var t = e.target.closest('[data-act="showch"]'); if (!t) return; closeSheet(true); ui.stack = []; ui.onboarded = true; var d = app.querySelector('.onb'); if (d) d.remove(); goRead(+t.dataset.ch); });
  }
  setTimeout(showcase, 0);
