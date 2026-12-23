  /* ---------- Форматы: данные для интерфейса ---------- */
  var OFFICIAL = ['bsa.illustrations', 'bsa.map', 'bsa.dossier', 'bsa.research', 'bsa.game'];
  var FMT = {
    'bsa.illustrations': { name: 'Иллюстрации', sub: function () { var b = ill(ui.ch); return b ? 'Стиль: ' + styleName(b) : 'Обложки глав'; }, icon: 'image', page: 'illustrations' },
    'bsa.map': { name: 'Карта', sub: function () { return 'Места и маршруты в тексте'; }, icon: 'map', thumb: 'assets/thumbs/map.svg', cover: 'assets/thumbs/map-cover.webp', page: 'map' },
    'bsa.dossier': { name: 'Персонажи', sub: function () { return 'Люди и их связи'; }, icon: 'person', thumb: 'assets/chars/jesus-christ.webp', page: 'dossier' },
    'bsa.research': { name: 'Путеводитель', sub: function () { var p = gPlan(); return p ? 'План · ' + H.readCount() + ' из ' + LAST : 'План чтения с маскотом'; }, icon: 'mascot', page: 'research' },
    'bsa.keyverses': { name: 'Ключевые стихи', sub: function () { return 'Главные стихи глав выделены в тексте'; }, icon: 'star', page: 'keyverses' },
    'bsa.game': { name: 'Заместитель Пилата', sub: function () { return 'Игра по Ин 18 · 16+'; }, icon: 'game', page: 'game', thumb: 'assets/thumbs/game.webp', cover: 'formats/game/assets/cover.webp' }
  };
  function fthumb(fid) { var f = FMT[fid], b = fid === 'bsa.illustrations' && ill(ui.ch); if (b && b.image) return '<img loading="lazy" decoding="async" src="' + b.image + '" alt="">'; if (f.icon === 'mascot') return MASCOT(40, 'calm'); if (f.thumb) return '<img loading="lazy" decoding="async" src="' + f.thumb + '" alt="">'; return I(f.icon, 24, 'var(--ink)'); }
  function ill(n) { var row = H.zone('chapter.header', { chapterId: 'JHN.' + n }).filter(function (x) { return (x.block || {}).type === 'illustration'; })[0]; return row ? row.block : null; }
  function styleName(b) { return ((b.styles || []).filter(function (s) { return s.id === b.styleId; })[0] || {}).name || ''; }
  function chapterTabs(n) {
    return H.zone('chapter.header', { chapterId: 'JHN.' + n }).filter(function (x) { return x.tab && (x.block || {}).type === 'entityList'; })
      .sort(function (a, b) { return a.tab.id === 'people' ? -1 : 1; })
      .map(function (x) { return { id: x.tab.id, label: x.tab.id === 'people' ? 'Персонажи' : 'Локации', items: x.block.items || [] }; });
  }
  function gutterMarks(n) { return H.on('bsa.research') ? H.zone('reader.gutter', { chapterId: 'JHN.' + n }) : []; }
  function markOf(fid) { var out = null; for (var n = 1; n <= LAST && !out; n++) gutterMarks(n).forEach(function (g) { if (g.mark && g.mark.id === fid) out = g; }); return out; }
  var NOPORT = new Set(["adoniram", "ahijah-scribe", "ahijah-shiloh", "ahishar", "amos-prophet", "angels-tomb", "archelaus", "asenath", "augustus", "azariah-son-nathan", "balaam", "balak", "basemath-solomon", "ben-hadad-ahab", "blind-parents", "chuza", "eldad", "elihoreph", "gamaliel", "hadad-edom", "hanun-ammon", "hiram-artisan", "hiram-tyre", "hosea", "jehoram-judah", "jehoshaphat-judah", "jehu", "jeroboam", "jether-ishmaelite", "jotham-judah", "lysanias", "medad", "merodach-baladan", "micah-moresheth", "micaiah-imlah", "mother-sister", "naamah-ammonite", "nabal", "naboth", "other-baptist-disciple", "others-crucified", "pekah", "pharaoh-daughter-solomon", "pharaoh-solomon", "philip-tetrarch", "poti-phera", "potiphar", "queen-sheba", "quirinius", "rabshakeh", "rehoboam", "rezin", "rezon", "sargon", "sennacherib", "shalmaneser", "stephen", "talmai-geshur", "taphath", "tiberius", "tiglath-pileser", "unnamed-disciples", "uzziah", "zabud", "zelophehad"]);
  var FLATDUP = {
"assets/map/flat/place-lazarus-tomb.webp": "assets/map/flat/place-bethany.webp",
"assets/map/flat/place-bethesda.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-gabbatha.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-golgotha.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-high-priest-courtyard.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-jerusalem-temple.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-jesus-tomb.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-kidron-garden.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-kidron.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-mt-olives.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-praetorium.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-sheep-gate.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-siloam.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-solomons-portico.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-temple-treasury.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-zion.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-gabbatha-golgotha-jhn-19-17.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-jerusalem-jerusalem-temple-jhn-7-14.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-jerusalem-kidron-garden-jhn-18-1.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-jerusalem-praetorium-jhn-18-28.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-jerusalem-siloam-jhn-9-7.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-kidron-garden-high-priest-courtyard-jhn-18-15.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-praetorium-gabbatha-jhn-19-13.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-capernaum.webp": "assets/map/flat/place-capernaum-synagogue.webp",
"assets/map/flat/route-cana-capernaum-jhn-4-50.webp": "assets/map/flat/route-cana-capernaum-jhn-2-12.webp",
"assets/map/flat/route-galilee-jerusalem-jhn-7-10.webp": "assets/map/flat/route-galilee-jerusalem-jhn-4-45.webp",
"assets/map/flat/route-jacobs-well-sychar-jhn-4-8.webp": "assets/map/flat/route-jacobs-well-sychar-jhn-4-28.webp",
"assets/map/flat/route-jerusalem-bethabara-jhn-10-40.webp": "assets/map/flat/route-jerusalem-bethabara-jhn-1-19.webp",
"assets/map/flat/route-mt-olives-jerusalem-temple-jhn-8-2.webp": "assets/map/flat/route-jerusalem-mt-olives-jhn-8-1.webp",
"assets/map/flat/route-judea-galilee-jhn-4-47.webp": "assets/map/flat/route-judea-galilee-jhn-4-3.webp",
"assets/map/flat/route-judea-galilee-jhn-4-54.webp": "assets/map/flat/route-judea-galilee-jhn-4-3.webp",
"assets/map/flat/route-tiberias-outskirts-capernaum-jhn-6-24.webp": "assets/map/flat/route-tiberias-outskirts-capernaum-jhn-6-17.webp"
};
  function fl(s) { return FLATDUP[s] || s; }
  function noPort(id) { return NOPORT.has(String(id).split(':')[1]); }
  var SILH = '<svg class="silh" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="9" r="4.2"/><path d="M3.5 24a8.5 8.5 0 0 1 17 0z"/></svg>';
  function personBlock(id) { var r = H.zone('reader.entity', { entityId: id }).filter(function (f) { return (f.types || []).indexOf('person') >= 0; })[0]; return r ? (noPort(id) && r.block.image ? Object.assign({}, r.block, { image: null }) : r.block) : null; }
  function placeBlock(id) { var r = H.zone('reader.entity', { entityId: id }).filter(function (f) { return (f.types || []).indexOf('place') >= 0; })[0]; return r ? r.block : null; }
  // Рамки портретов по альфе (data/portrait-frames-v1.js): [x0,y0,x1,y1 фигуры, cx,cy,d круга лица, ширина/высота]
  function frameOf(src) { return (window.BSA_FRAMES || {})[String(src || '').split('/').pop().replace(/\.webp$/, '')]; }
  function faceImg(src) {
    var f = frameOf(src); if (!f) return '<img loading="lazy" decoding="async" src="' + src + '" alt="">';
    var w = 100 * f[7] / f[6], h = 100 / f[6];
    return '<img loading="lazy" decoding="async" src="' + src + '" alt="" style="width:' + w.toFixed(1) + '%;height:' + h.toFixed(1) + '%;left:' + (50 - f[4] * w).toFixed(1) + '%;top:' + (50 - f[5] * h).toFixed(1) + '%">';
  }
  // Бюст: фигура одной высоты, лицо по центру зоны справа, низ фигуры на нижней кромке шапки
  function bustImg(src, alt, boxW, boxH, pad) {
    var f = frameOf(src); if (!f) return '<div class="bwrap"><img class="bust" src="' + src + '" alt="' + esc(alt) + '" style="right:' + pad + 'px;bottom:0;height:' + boxH + 'px"></div>';
    var ih = boxH / (f[3] - f[1]), iw = ih * f[7], fw = (f[2] - f[0]) * iw;
    if (fw > boxW * 1.2) { ih *= boxW * 1.2 / fw; iw = ih * f[7]; }
    return '<div class="bwrap"><img class="ph" src="assets/brand/logo-mark.webp" alt="" aria-hidden="true"><img class="bust" src="' + src + '" alt="' + esc(alt) + '" style="width:' + iw.toFixed(0) + 'px;height:' + ih.toFixed(0) + 'px;right:' + (pad + boxW / 2 - (1 - f[4]) * iw).toFixed(0) + 'px;bottom:' + (-(1 - f[3]) * ih).toFixed(0) + 'px"></div>';
  }
  function avatarOf(id, cls) {
    var e = ent(id), p = e.type === 'person' && H.on('bsa.dossier') ? personBlock(id) : null, pl = e.type === 'place' ? placeBlock(id) : null;
    var src = (p && p.avatar) || (pl && (pl.avatar || pl.flat || pl.image)), bg = (p && (p.avatarBg || (p.color && p.color[0]))) || (e.type === 'place' ? '#23383F' : '#2E464E');
    if (p && p.ring) bg += ';--ring:' + p.ring;
    src = fl(src);
    if (src) return '<img loading="lazy" decoding="async" class="av ' + (cls || '') + '" src="' + src + '" alt="" style="background:' + bg + '">';
    if (p && p.image) return '<span class="av crop ' + (cls || '') + '" style="background:' + bg + '">' + faceImg(p.image) + '</span>';
    if (e.type === 'place') return '<span class="av place ' + (cls || '') + '">' + I('pin', 20, 'currentColor') + '</span>';
    if (e.type === 'group') return '<span class="av group ' + (cls || '') + '">' + I('group', 20, 'currentColor') + '</span>';
    if (p && noPort(id)) return '<span class="av sil ' + (cls || '') + '" style="background:' + bg + '">' + SILH + '</span>';
    return '<span class="av ' + (cls || '') + '" style="background:' + bg + '">' + esc(initials(e.name)) + '</span>';
  }

  /* =====================================================================
     Рендер
     ===================================================================== */
  /* ---------- Переходы между экранами ----------
     render() остаётся синхронным: старый .screen никуда не переносится — остаётся на месте инертным «призраком»
     (класс ghost, без id и data-act), новый встаёт перед ним в документе и сразу доступен коду; анимируем обоих
     через WAAPI и призрак удаляем. Нажатие, которое меняет экран, сначала трогает его с места (lead, ниже),
     а сборку нового отдаёт следующему кадру: движение идёт на композиторе и не замирает, пока экран собирается.
     Вид перехода выводится из того, что изменилось; transition(kind, fn, dir) задаёт его явно:
     'push' | 'pop' | 'tab' | 'chapter' | 'fade' | 'chtab' | 'none' */
  var EASE_IN = 'cubic-bezier(.16,1,.3,1)', EASE_OUT = 'cubic-bezier(.7,0,.84,0)', EASE_MOVE = 'cubic-bezier(.65,0,.35,1)';
  var TABS = ['home', 'bible', 'workshop', 'profile'];
  var navAt = null, trans = null, kindNext = null, goneSheet = null;
  var reduceMq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(reduceMq && reduceMq.matches); }
  function transition(kind, fn, dir) { var prev = kindNext; kindNext = { kind: kind, dir: dir || 1 }; try { if (fn) fn(); else render(); } finally { kindNext = prev; } }
  function navKind(a, b) {
    if (!a) return { kind: 'none' };
    if (kindNext) return kindNext;
    if (a.key === b.key) return { kind: 'none' };
    if (a.tab !== b.tab) return { kind: 'tab', dir: TABS.indexOf(b.tab) > TABS.indexOf(a.tab) ? 1 : -1 };
    if (b.depth !== a.depth) return { kind: b.depth > a.depth ? 'push' : 'pop', dir: 1 };
    if (b.depth) return { kind: a.top === b.top ? 'none' : 'fade' };   // та же страница с другими параметрами — без мигания
    if (a.ch !== b.ch) return { kind: 'chapter', dir: b.ch > a.ch ? 1 : -1 };
    return { kind: 'chtab' };
  }
  function scrollsOf(root) {
    var out = [];
    [root].concat([].slice.call(root.querySelectorAll('*'))).forEach(function (el) { var t = el.scrollTop, l = el.scrollLeft; if (t || l) out.push([el, t, l]); });
    return out;
  }
  // призрак не должен отзываться на запросы кода: без id и data-act (внутри svg id нужны самому рисунку)
  function neuter(root) {
    [root].concat([].slice.call(root.querySelectorAll('[id],[data-act]'))).forEach(function (el) { if (!el.ownerSVGElement) el.removeAttribute('id'); el.removeAttribute('data-act'); });
  }
  // Призрак виден долю секунды и только в пределах экрана (им пользуется ещё «дверь», openDoor): всё, что за его краями,
  // убираем — меньше оформлять и красить. Выше экрана — пустой блок той же высоты (прокрутка не сдвигается), ниже — долой.
  // Сначала все замеры, потом все правки.
  function pruneScreen(scr) {
    var sc = scr.querySelector(':scope > .scroll'); if (!sc || sc.scrollHeight < sc.clientHeight * 1.5) return;
    var box = sc.getBoundingClientRect(), top = box.top - 60, bot = box.bottom + 60, hollow = [], cut = [];
    (function walk(el) {
      for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
        var r = c.getBoundingClientRect();
        if (!r.height) continue;
        if (r.bottom < top) hollow.push([c, c.offsetHeight]);
        else if (r.top > bot) cut.push(c);
        else if (r.height > box.height && c.childElementCount > 1) walk(c);
      }
    })(sc);
    hollow.forEach(function (x) { var c = x[0]; if (c.ownerSVGElement) return; c.textContent = ''; c.style.boxSizing = 'border-box'; c.style.height = c.style.minHeight = x[1] + 'px'; c.style.visibility = 'hidden'; });
    cut.forEach(function (c) { c.style.display = 'none'; c.textContent = ''; });
  }
  // меню остаётся на месте, а уходящий экран становится призраком без него — затухание под меню сохраняем классом
  function underNav(g) { if (app.querySelector(':scope > .nav:not(.hide)')) g.classList.add('undernav'); }
  // Уходящий экран остаётся там же, где стоял: ни переноса, ни нового оформления, ни потери прокрутки.
  // Меню и лист, которые уходят вместе с ним, переезжают внутрь него (они маленькие)
  function takeGhost(kind, keepNav) {
    var scr = app.querySelector(':scope > .screen:not(.ghost)'); if (!scr || scr.querySelector('iframe') || scr.classList.contains('mapscr')) return null;  // карте и превью нужен живой экран
    var nav = !keepNav && app.querySelector(':scope > .nav'), sheet = kind !== 'pop' && goneSheet, pos = [];
    underNav(scr);
    airStop();
    // движения внутри уходящего экрана замирают на конечном кадре; то, что повёл сам переход (lead), не трогаем
    if (scr.getAnimations) scr.getAnimations({ subtree: true }).forEach(function (a) { if (a.bsaLead) return; try { if (isFinite(a.effect.getComputedTiming().endTime)) a.finish(); else a.pause(); } catch (e) {} });
    scr.classList.add('ghost'); scr.setAttribute('aria-hidden', 'true'); scr.inert = true;
    if (nav) scr.appendChild(nav);
    if (sheet) { var l = document.createElement('div'); l.className = 'layer'; sheet.forEach(function (n) { n.querySelectorAll('iframe').forEach(function (f) { f.remove(); }); pos = pos.concat(scrollsOf(n)); l.appendChild(n); }); scr.appendChild(l); }
    neuter(scr);
    scr.addEventListener('scroll', function (e) { e.stopPropagation(); }, true);  // старые обработчики прокрутки молчат: закладка и меню не сдвинутся
    return { el: scr, pos: pos };
  }
  function putScrolls(pos) { pos.forEach(function (p) { p[0].scrollTop = p[1]; p[0].scrollLeft = p[2]; }); }
  function finishTrans() {
    var t = trans; if (!t) return; trans = null; clearTimeout(t.timer);
    t.anims.forEach(function (a) { a.onfinish = null; a.cancel(); });
    if (t.gh) t.gh.el.remove(); if (t.dim) t.dim.remove();
    t.touched.forEach(function (el) { el.style.willChange = ''; el.style.zIndex = ''; el.classList.remove('tin'); });
  }
  // ширина приложения: запоминаем, чтобы не пересчитывать раскладку посреди перехода
  var appW = 0, appH = 0;
  function appWidth() { if (!appW) { appW = app.clientWidth; appH = app.clientHeight; } return appW; }
  window.addEventListener('resize', function () { appW = 0; });
  /* ---------- Сначала первый экран ----------
     Длинная глава оформляется порциями: первые стихи сразу, остальные — по кадрам, пока идёт переход.
     Всё уже в документе (код находит любой стих), просто ещё не занимает места. Любое касание, колесо,
     клавиша или переход к стиху показывают остаток сразу. */
  var later = null;
  // что можно отложить: в тексте главы — стихи после восьмого и конец главы, в дневнике — разделы под первой карточкой
  function laterList() {
    var scr = document.getElementById('scr'), list = [], el;
    if (!scr) return [].slice.call(app.querySelectorAll(':scope > .screen.gdiary:not(.ghost) .gsec'));
    var first = appH > 900 ? 16 : 8;  // на высоком экране (планшет) первый экран длиннее
    var vs = scr.querySelectorAll(':scope > .v'); if (vs.length <= first + 4) return list;
    for (el = vs[first - 1].nextElementSibling; el; el = el.nextElementSibling) list.push(el);
    for (el = scr.nextElementSibling; el; el = el.nextElementSibling) list.push(el);
    return list;
  }
  function laterStart() {
    var list = laterList(); if (!list.length) return;
    list.forEach(function (x) { x.setAttribute('data-later', ''); });
    var body = document.getElementById('chbody'); if (body) body.classList.add('later');  // место под экран прокрутки есть сразу
    var L = later = { list: list, i: 0, after: [], body: body };
    L.timer = setTimeout(function () { if (later === L) laterFlush(); }, 1500);  // запас, если кадры не идут (вкладка скрыта)
    function step() {
      requestAnimationFrame(function () { setTimeout(function () {
        if (later !== L) return;
        if (L.i >= L.list.length) return laterFlush();
        var size = L.list[0].classList.contains('gsec') ? 1 : 10;
        for (var end = Math.min(L.list.length, L.i + size); L.i < end; L.i++) L.list[L.i].removeAttribute('data-later');
        step();
      }, 0); });
    }
    step();
  }
  function laterDrop() { if (later) { clearTimeout(later.timer); if (later.body) later.body.classList.remove('later'); later = null; } }
  function laterFlush() {
    var L = later; if (!L) return;
    laterDrop();
    for (; L.i < L.list.length; L.i++) L.list[L.i].removeAttribute('data-later');
    alignMarks();
    L.after.forEach(function (fn) { fn(); });
  }
  function laterThen(fn) { if (later) later.after.push(fn); }
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (t) { window.addEventListener(t, function () { if (later) laterFlush(); }, { capture: true, passive: true }); });

  /* ---------- Движение с первого кадра ----------
     Сборка целого экрана на слабом телефоне — 100–200 мс одной задачей. Поэтому нажатие сперва трогает с места то,
     что уже на экране (только transform/opacity — их ведёт композитор), а render() идёт следующим кадром. Пока он
     собирает новый экран, уходящий продолжает ехать; дальше переход подхватывает его с того же места.
     Медленное начало кривой тут не годится: нужно, чтобы движение было видно сразу и не останавливалось. */
  var LEAD = 'cubic-bezier(.2,.5,.45,1)', EASE_GO = 'cubic-bezier(.3,.5,.2,1)', SOFT_IN = 'cubic-bezier(.3,.3,.6,1)';
  var AHEAD = 32;   // первый же кадр показывает движение уже начавшимся, а не нулевое положение
  var pend = null, leading = null;
  function lead(kind, dir) {
    var scr = app.querySelector(':scope > .screen:not(.ghost)'); if (!scr || !scr.animate) return null;
    var w = appWidth(), list = [], layer = app.querySelector(':scope > #layer'), L = { el: scr, list: list, out: null };
    function go(el, frames, dur, ease) { var a = el.animate(frames, { duration: dur, easing: ease || LEAD, fill: 'forwards' }); a.currentTime = AHEAD; a.bsaLead = 1; list.push(a); return a; }
    function px(v) { return Math.round(v) + 'px 0px'; }
    // главное движение уходящего экрана и его непрозрачность в конце — чтобы переход продолжил с того же места
    function screen(dx, o, dur, ease) {
      var fr = [{ translate: '0px 0px', opacity: 1 }, { translate: px(dx), opacity: o }];
      L.out = { a: go(scr, fr, dur, ease), o: o };
      if (sheetOn && layer && layer.firstChild) go(layer, fr, dur, ease);  // открытый лист уходит вместе с экраном
    }
    if (kind === 'chapter') screen(-dir * w * .16, 1, 1000);
    else if (kind === 'push') screen(-w * .07, .55, 1000);
    else if (kind === 'pop') screen(w * .16, .6, 900);
    else if (kind === 'tab') screen(-dir * 14, 0, 380, SOFT_IN);   // «сквозь фон»: гаснет, следом проявится новая
    else if (kind === 'chtab') {   // содержимое под вкладками уходит в фон: гасим не его само (это вся глава), а накрываем
      var h = scr.querySelector('.chh'); if (!h) return null;
      var top = Math.max(0, Math.round(h.getBoundingClientRect().bottom - scr.getBoundingClientRect().top));
      var c = document.createElement('i'); c.className = 'tcover'; c.setAttribute('aria-hidden', 'true'); c.style.top = top + 'px'; scr.appendChild(c);
      go(c, [{ opacity: 0 }, { opacity: .92 }], 240, SOFT_IN);
      L.drop = function () { c.remove(); };
    } else if (kind === 'door') {   // «дверь» приподнимается, страница вокруг гаснет
      var face = scr.querySelector('#door.door .dface'); if (!face) return null;
      go(face, [{ translate: '0px 0px' }, { translate: '0px -22px' }], 700);
      var body = scr.querySelector('.scr'); if (body) go(body, [{ opacity: 1 }, { opacity: .25 }], 500);
      var end = scr.querySelector('#end'); if (end) go(end, [{ opacity: 1 }, { opacity: .25 }], 500);
    } else if (kind === 'sheet') {   // лист снизу: фон темнеет сразу, сам лист выезжает, как только собран
      if (sheetOn || !layer) return null;
      var v = document.createElement('i'); v.className = 'tveil'; v.setAttribute('aria-hidden', 'true'); app.insertBefore(v, layer);
      var va = go(v, [{ opacity: 0 }, { opacity: 1 }], 360, EASE_IN);
      L.drop = function () { v.remove(); };
      L.done = function () { veilToScrim(v, va); };
    } else if (kind === 'viewer') {   // интерфейс начинает расходиться: верх вверх, низ вниз (дальше подхватывает part() в 04-viewer)
      [['.cover.rc .top3', -8], ['.cover.rc .poster', 12], ['.cover.rc .vexp', 12], ['.rib', 14], ['.chh', 14]].forEach(function (x) { apart(scr.querySelector(x[0]), x[1]); });
      apart(app.querySelector(':scope > .nav:not(.hide)'), 16);
      L.done = function () {};   // сами доиграют и вернутся в ноль, пока куски уже далеко
    }
    // сдвиг через transform, чтобы не спорить с translate, которым куски ведёт part(); туда и обратно — следов не остаётся
    function apart(el, y) {
      if (!el) return;
      var base = getComputedStyle(el).transform; if (base === 'none') base = '';
      var a = el.animate([{ transform: base || 'none', easing: LEAD }, { transform: 'translateY(' + y + 'px) ' + base, offset: .4, easing: 'ease-in-out' }, { transform: base || 'none' }], { duration: 480 });
      a.currentTime = AHEAD; a.bsaLead = 1; list.push(a);
    }
    return list.length ? (leading = L) : null;
  }
  // затемнение, начатое до сборки листа, передаётся фону самого листа — без скачка и без двойной темноты
  function veilToScrim(v, va) {
    var sc = sheetOn && app.querySelector(':scope > #layer > .scrim'), p = va.effect.getComputedTiming().progress;
    if (p == null) p = 1;
    if (!sc) {   // лист не открылся — отпускаем
      va.cancel(); v.animate([{ opacity: p }, { opacity: 0 }], { duration: 140, easing: 'linear', fill: 'forwards' }).onfinish = function () { v.remove(); };
      return;
    }
    sc.style.transition = 'none'; sc.classList.add('in');
    sc.animate([{ opacity: p }, { opacity: 1 }], { duration: 240, easing: LEAD });
    v.remove();
    requestAnimationFrame(function () { requestAnimationFrame(function () { sc.style.transition = ''; }); });
  }
  // где сейчас уходящий экран (для того, кто подхватывает движение)
  function leadState() {
    var L = leading; if (!L || !L.out || !L.el.isConnected) return null;
    var p = L.out.a.effect.getComputedTiming().progress; if (p == null) p = 1;
    return { o: +(1 + (L.out.o - 1) * p).toFixed(3) };
  }
  // подсветка меню и переключателей трогается в тот же кадр, не дожидаясь нового экрана
  function tapMark(el) {
    var nav = el.closest('.nav');
    if (el.classList.contains('e')) return el.classList.add('on');   // имя или место в стихе
    if (nav) {
      var pill = nav.querySelector('.npill'), on = nav.querySelector('button.on');
      if (pill && on && on !== el && !reduced()) {
        var dx = el.offsetLeft + (el.offsetWidth - on.offsetWidth) / 2 - on.offsetLeft;
        pill.animate([{ translate: '0px 0px' }, { translate: Math.round(dx) + 'px 0px' }], { duration: 320, easing: EASE_GO, fill: 'forwards' });
      }
    } else if (el.parentElement && el.classList.contains('on') === false && el.parentElement.querySelector(':scope > .on')) {
      [].forEach.call(el.parentElement.children, function (x) { x.classList.toggle('on', x === el); });
    }
  }
  // сделать fn сразу после первого кадра движения; el — нажатая кнопка (ей подсветка в тот же кадр)
  function soon(kind, dir, fn, el) {
    flush();
    var L = !reduced() && !document.hidden && lead(kind, dir);
    if (el && !reduced()) tapMark(el);
    if (!L) return fn();
    var p = pend = { run: function () {
      if (pend !== p) return;
      pend = null; clearTimeout(p.guard); leading = L;
      try { fn(); } finally {
        leading = null;
        if (L.done) L.done();
        // экран не сменился (или остался жить) — возвращаем как было
        else if (L.el.isConnected && !L.el.classList.contains('ghost') && !L.el.closest('.tghost')) { L.list.forEach(function (a) { a.cancel(); }); if (L.drop) L.drop(); }
      }
    } };
    requestAnimationFrame(function () { setTimeout(p.run, 0); });
    p.guard = setTimeout(p.run, 250);   // кадры не идут — не ждём
  }
  function flush() { if (pend) pend.run(); }
  // Второе нажатие, пока первое ещё не выполнено: сначала выполняем первое, затем отдаём нажатие тому, что встало на это место
  window.addEventListener('click', function (e) {
    if (!pend) return;
    var t = e.target; flush();
    if (t.isConnected && !t.closest('.ghost,.tghost')) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (!e.clientX && !e.clientY) return;
    finishTrans();
    var n = document.elementFromPoint(e.clientX, e.clientY), a = n && n.closest && n.closest('[data-act]');
    if (a && app.contains(a)) a.click();
  }, true);
  window.addEventListener('keydown', function () { flush(); }, true);

  // Анимации перехода вешаются на то, что сейчас в документе; at — сколько уже прошло (повторный render того же экрана не обрывает движение)
  function playTrans(t, at) {
    var scr = app.querySelector(':scope > .screen:not(.ghost)'), nav = app.querySelector(':scope > .nav'), k = t.kind, d = t.dir, g = t.gh && t.gh.el, w = appWidth(), long = 0, o0 = t.o0;
    if (!scr) return finishTrans();
    t.anims = []; t.touched = [];
    function touch(el, z) { el.style.willChange = 'transform,opacity'; if (z != null) el.style.zIndex = z; t.touched.push(el); }
    function run(el, frames, dur, ease, delay) { var a = el.animate(frames, { duration: dur, easing: ease, delay: delay || 0, fill: 'both' }); a.currentTime = at; t.anims.push(a); if (dur + (delay || 0) > long) long = dur + (delay || 0); return a; }
    function x(v) { return 'translate3d(' + v + ',0,0)'; }
    if (g && t.dim) { touch(g); touch(t.dim); }
    scr.classList.add('tin'); touch(scr, 0);
    if (reduced()) { scr.style.zIndex = 2; run(scr, [{ opacity: 0 }, { opacity: 1 }], 150, 'linear'); }
    else if (k === 'chapter') {   // соседние главы едут лентой, без наложения текста на текст
      var ce = t.led ? EASE_GO : EASE_MOVE;   // уходящая страница уже в пути — продолжаем без остановки
      run(scr, [{ transform: x(d * 100 + '%') }, { transform: x('0') }], 380, ce);
      if (g) run(g, [{ transform: x('0') }, { transform: x(-d * 100 + '%') }], 380, ce);
    } else if (k === 'push') {
      scr.style.zIndex = 2;
      run(scr, [{ transform: x(d * 28 + '%') }, { transform: x('0') }], 360, EASE_IN); run(scr, [{ opacity: 0 }, { opacity: 1 }], 100, 'linear');
      if (g) { run(g, [{ transform: x('0') }, { transform: x(-d * 8 + '%') }], 360, EASE_IN); run(t.dim, [{ opacity: 0 }, { opacity: .4 }], 360, EASE_IN); }
    } else if (k === 'pop') {
      if (g) {
        g.style.zIndex = 2;
        run(g, [{ transform: x('0') }, { transform: x('28%') }], 260, t.led ? EASE_GO : EASE_OUT); run(g, [{ opacity: o0 }, { opacity: 0 }], 110, 'linear', t.led ? 0 : 50);
        run(t.dim, [{ opacity: .4 }, { opacity: 0 }], 320, EASE_IN);
        if (nav && g.querySelector('.nav') == null && !t.navStays) { nav.style.zIndex = 0; t.touched.push(nav); run(nav, [{ translate: -w * .08 + 'px 0' }, { translate: '0px 0' }], 320, EASE_IN); }
      }
      run(scr, g ? [{ transform: x('-8%') }, { transform: x('0') }] : [{ opacity: 0 }, { opacity: 1 }], 320, EASE_IN);
    } else if (k === 'tab') {
      scr.style.zIndex = 2;   // «сквозь фон»: старая вкладка гаснет, следом проявляется новая со сдвигом по направлению
      if (g) run(g, [{ opacity: o0 }, { opacity: 0 }], Math.round(30 + 60 * o0), 'linear');
      run(scr, [{ transform: x(d * 12 + 'px') }, { transform: x('0') }], 260, EASE_IN, t.led ? 10 : 40);
      run(scr, [{ opacity: 0 }, { opacity: 1 }], 180, 'linear', t.led ? Math.round(60 * o0) : 60);
    } else { scr.style.zIndex = 2; run(scr, [{ opacity: 0 }, { opacity: 1 }], 220, 'linear'); }
    var done = function () { if (trans === t) finishTrans(); };
    var len = function (a) { var o = a.effect.getTiming(); return o.duration + o.delay; }, last = t.anims.reduce(function (m, a) { return len(a) > len(m) ? a : m; }, t.anims[0]);
    last.onfinish = done; clearTimeout(t.timer); t.timer = setTimeout(done, long - at + 400);  // запас, если событие не пришло
  }
  // Смена вкладки главы («Текст», «Персонажи»…): обложка и лента на месте, проявляется только содержимое ниже
  function fadeBelow() {
    var h = app.querySelector('.screen .chh'); if (!h) return;
    for (var el = h.nextElementSibling; el; el = el.nextElementSibling) el.animate(reduced() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: reduced() ? 150 : 240, easing: EASE_IN });
  }
  // Нижнее меню не участвует в переходе: стоит на месте, переезжают подсветка и значки (FLIP), подпись проявляется
  function navRects() {
    var nav = app.querySelector(':scope > .nav'); if (!nav) return null;
    var x0 = nav.getBoundingClientRect().left, r = { hide: nav.classList.contains('hide'), on: null, i: {}, pill: null }, p = nav.querySelector('.npill'), on = nav.querySelector('button.on');
    nav.querySelectorAll('button').forEach(function (b) { r.i[b.dataset.id] = b.firstElementChild.getBoundingClientRect().left - x0; });
    if (on) r.on = on.dataset.id;
    if (p && p.offsetWidth) r.pill = p.getBoundingClientRect().left - x0;
    return r;
  }
  function navPlace(from, moving) {
    var nav = app.querySelector(':scope > .nav'); if (!nav) return;
    var pill = nav.querySelector('.npill'), on = nav.querySelector('button.on');
    if (on) { pill.style.width = on.offsetWidth + 'px'; pill.style.transform = 'translateX(' + on.offsetLeft + 'px)'; } else pill.style.display = 'none';
    if (!from) return;
    if (from.hide && moving) { nav.classList.add('hide'); nav.offsetWidth; requestAnimationFrame(function () { nav.classList.remove('hide'); }); }
    if (reduced()) return;
    var x0 = nav.getBoundingClientRect().left, o = { duration: 320, easing: EASE_MOVE };
    function move(el, was) { if (was == null) return; var dx = was - (el.getBoundingClientRect().left - x0); if (Math.abs(dx) > 1) el.animate([{ translate: dx + 'px 0' }, { translate: '0px 0' }], o); }
    if (on) move(pill, from.pill);
    nav.querySelectorAll('button').forEach(function (b) { move(b.firstElementChild, from.i[b.dataset.id]); });
    var label = on && on.querySelector('span');
    if (label && from.on !== on.dataset.id) label.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 120, easing: 'linear', fill: 'backwards' });
  }

  /* ---------- Фокус после перерисовки ----------
     render() заменяет экран целиком, и нажатая кнопка исчезает вместе с фокусом. Если фокус был в приложении
     (клавиатура, диктор), возвращаем его на осмысленное место. После касания кольцо фокуса браузер не рисует. */
  function focusKey(el) {
    if (!el || el === document.body || !app.contains(el)) return null;
    if (el.id) return '#' + el.id;
    var s = '';
    ['act', 'g', 'id', 'ch', 'v'].forEach(function (k) { var v = el.dataset && el.dataset[k]; if (v != null) s += '[data-' + k + '="' + String(v).replace(/["\\]/g, '') + '"]'; });
    return s || null;
  }
  function focusOn(el) { if (!el) return false; if (!el.matches('button,a,input,textarea,[tabindex]')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); return document.activeElement === el; }
  var backTo = [];  // с какой кнопки ушли на каждую следующую страницу
  function focusAfter(kind, key, top) {
    var scr = app.querySelector(':scope > .screen'); if (!scr) return;
    if (kind === 'tab') {  // из меню — остаёмся в меню; кнопкой на экране («Продолжить») — к заголовку главы
      if (key && key.indexOf('[data-act="tab"]') < 0 && ui.tab === 'bible' && focusOn(scr.querySelector('.cover.rc .pname'))) return;
      return focusOn(app.querySelector(':scope > .nav button.on'));
    }
    if (kind === 'pop') { var k = backTo[ui.stack.length]; if (k && focusOn(scr.querySelector(k))) return; }
    if (kind === 'chapter' || (kind === 'none' && !top && ui.tab === 'bible' && !(key && scr.querySelector(key)))) return focusOn(scr.querySelector('.cover.rc .pname'));
    if (kind === 'push') return focusOn(scr.querySelector('[data-act=back]') || scr.querySelector('h1'));
    if (key && focusOn(scr.querySelector(key) || app.querySelector(':scope > .nav ' + key))) return;
    focusOn(scr.querySelector('[data-act=back]') || scr.querySelector('h1'));
  }
  var scrollMem = {}, ancMem = {};
  var navCalm = 0, navHtml = '';
  function render() { navCalm = Date.now() + 600; laterDrop();
    var top = ui.stack[ui.stack.length - 1];
    var old = app.querySelector('.screen .scroll');
    if (old && old.dataset.key) scrollMem[old.dataset.key] = old.scrollTop;
    appWidth();  // пока раскладка чистая — потом её чтение стоило бы полного пересчёта
    var hadFocus = document.activeElement, fkey = focusKey(hadFocus), depth0 = navAt ? navAt.depth : 0;
    if (fkey && ui.stack.length > depth0) backTo[depth0] = fkey;
    var anc = null, noAnc = ui.noAnc; ui.noAnc = false;  // якорный стих: смена размера/темы/слоёв меняет высоты, пиксели прокрутки не годятся
    var okey = old && /^bible:\d+:text$/.test(old.dataset.key || '') ? old.dataset.key : null; if (okey) delete ancMem[okey];  // место в тексте помним по стиху: вкладки главы, листы и страницы не сбивают
    if (okey && !noAnc && old.scrollTop > 300) { var ot = old.getBoundingClientRect().top, av = old.querySelectorAll('.v'); for (var ai = 0; ai < av.length; ai++) { var ar = av[ai].getBoundingClientRect().top - ot; if (ar >= 100) { anc = ancMem[okey] = { id: av[ai].dataset.vid, d: ar, k: okey }; break; } } }
    app.setAttribute('data-theme', ui.theme === 'light' ? 'light' : 'dark');
    app.style.setProperty('--fs', ui.fs + 'px'); app.dataset.big = ui.fs >= 26 ? 2 : ui.fs >= 20 ? 1 : 0;
    var key = top ? 'p:' + top.id + JSON.stringify(top.params || {}) : ui.tab + (ui.tab === 'bible' ? ':' + ui.ch + ':' + ui.chTab : '');
    var html = top ? renderPage(top) : ui.tab === 'home' ? renderHome() : ui.tab === 'bible' ? renderReader() : ui.tab === 'workshop' ? renderWorkshop() : renderProfile();
    hintQ = []; sheetOn = false; hSync();
    // переход: что было и что стало
    var at = { key: key, depth: ui.stack.length, top: top && top.id, tab: ui.tab, ch: ui.ch }, tk = navKind(navAt, at), nav0 = navRects(), made = null, fresh = !navAt || navAt.key !== key; navAt = at;
    if (viewer) dropViewer();
    if (tk.kind !== 'none') {
      finishTrans();
      var mapNext = html.indexOf('class="mapfull"') >= 0;
      if (tk.kind !== 'chtab' && html.indexOf('class="onb') < 0) {
        var led = leadState(), keep = !top && !!nav0, gh = mapNext ? null : takeGhost(tk.kind, keep);
        made = { kind: mapNext ? 'fade' : tk.kind, dir: tk.dir || 1, gh: gh, navStays: keep, anims: [], touched: [], t0: 0, led: !!(gh && led), o0: gh && led ? led.o : 1 };
        if (gh) { made.dim = document.createElement('i'); made.dim.className = 'tdim'; made.dim.setAttribute('aria-hidden', 'true'); }
      }
    } else if (trans) trans.anims.forEach(function (a) { a.onfinish = null; a.cancel(); });
    goneSheet = null;
    var going = made ? made.gh : tk.kind === 'none' && trans ? trans.gh : null;
    swapScreen(html, top ? '' : renderNav(), going);
    if (going) putScrolls(going.pos);
    var sc = app.querySelector('.screen .scroll');
    if (sc) { sc.dataset.key = key; if (scrollMem[key]) sc.scrollTop = scrollMem[key]; }  // у нового блока прокрутка и так 0, лишняя запись заставила бы пересчитать раскладку
    if (fresh && !scrollMem[key] && !ancMem[key] && (top ? top.id === 'research' : ui.tab === 'bible' && ui.chTab === 'text')) laterStart();
    var ft = app.querySelector('.ftree'), fh = ft && ft.querySelector('.fnode.hero'); if (fh) ft.scrollLeft = fh.offsetLeft + fh.offsetWidth / 2 - ft.clientWidth / 2;
    gOpenNow = null;
    var rt = app.querySelector('.rib .tr'), ra = rt && rt.querySelector('button.on'); if (ra) rt.scrollLeft = ra.offsetLeft - (rt.clientWidth - ra.offsetWidth) / 2;
    if (!top && ui.tab === 'bible') { afterReader(); gWireReader(); styleHintOnce(); bmChip(); mtChip(); }
    if (!top && ui.tab === 'home') afterHome();
    if (top && top.id === 'research' && !(top.params || {}).page && G()) { setTimeout(gAfterPlan, 350); var gc = document.getElementById('gcar'); if (gc) { var rdy = 0, w = wireCar(gc, document.getElementById('gdots'), function (k) { if (rdy) ui.planCh = k + 1; }); w.go(+gc.dataset.start); rdy = 1; } }
    if (top && top.id === 'plfacts') plSwipe();
    if (top && top.id === 'game') spWire();
    revealImgs(app);
    artScan(app);
    if (!ui.onboarded) showOnboarding();
    if (coach) coachDraw();
    renderPresenter();
    anc = ancMem[key]; var ae = sc && anc && sc.querySelector('.v[data-vid="' + anc.id + '"]'); if (ae) sc.scrollTop += ae.getBoundingClientRect().top - sc.getBoundingClientRect().top - anc.d;
    navPlace(nav0, tk.kind !== 'none');
    if (fkey && (!hadFocus.isConnected || going && going.el.contains(hadFocus))) focusAfter(tk.kind, fkey, top);
    if (made) { trans = made; if (made.dim) app.appendChild(made.dim); made.t0 = performance.now(); playTrans(made, 0); }
    else if (tk.kind === 'chtab') fadeBelow();
    else if (trans) playTrans(trans, performance.now() - trans.t0);
  }
  // Меняем только то, что изменилось: экран — всегда, меню — если стало другим, слой листов — если в нём что-то было.
  // Призрак и его затемнение остаются на своих местах
  function swapScreen(html, nav, going) {
    var keepNav = null, keepLayer = null;
    [].slice.call(app.children).forEach(function (c) {
      if (going && (c === going.el || trans && c === trans.dim)) return;
      if (c.id === 'nav' && nav && nav === navHtml && !keepNav) { keepNav = c; c.classList.remove('hide'); return; }
      if (c.id === 'layer' && !c.firstChild && !c.className.replace('layer', '') && !keepLayer) { keepLayer = c; return; }
      c.remove();
    });
    navHtml = nav;
    app.insertAdjacentHTML('afterbegin', html);
    if (!keepLayer) app.insertAdjacentHTML('beforeend', '<div class="layer" id="layer"></div>');
    if (nav && !keepNav) (keepLayer || app.querySelector(':scope > #layer')).insertAdjacentHTML('beforebegin', nav);
  }
  /* ---------- Картинка главы в любой рамке ----------
     Все картинки глав 720×1600, рамки сюжета — window.BSA_ART (formats/illustrations). Правило:
     «все фигуры» (box) видны целиком, если позволяют пропорции кадра; иначе по центру лица (tight).
     Любой <img src="assets/ill/…"> с object-fit:cover ставится сам (наблюдатель ниже), до первой отрисовки.
     data-inset="сверху,снизу" — доли кадра, закрытые интерфейсом; data-noart — не трогать. */
  // поля кадра, закрытые интерфейсом (доли высоты: сверху, снизу)
  var ART_INSET = [['.cover.rc>img', .12, .2], ['.door>img', .1, .2], ['.bpv .bpi>img', 0, .14], ['.wfeat>img', 0, .3]];
  function artAxis(d, f, b0, b1, t0, t1, i0, i1) {   // d — размер картинки, f — кадра; возвращает сдвиг в px
    var room = d - f, o; if (room <= .5) return 0;
    var lo = b1 * d - f + i1, hi = b0 * d - i0;
    if (lo <= hi) o = Math.max(lo, Math.min(hi, (b0 + b1) / 2 * d - (i0 + f - i1) / 2));         // сюжет целиком в свободной части
    else if ((b1 - b0) * d <= f) o = Math.max(b1 * d - f, Math.min(b0 * d, hi));                  // целиком в кадре, верх — под верхним полем
    else if ((t1 - t0) * d <= f - i0 - i1) o = (t0 + t1) / 2 * d - (i0 + f - i1) / 2;            // не помещается: лица по центру
    else o = (t1 - t0) * d <= f ? (t0 + t1) / 2 * d - f / 2 : t0 * d;
    return Math.max(0, Math.min(room, o));
  }
  function artPos(src, w, h, i0, i1) {
    var art = window.BSA_ART, a = art && art.of(src); if (!a || !w || !h) return null;
    var s = Math.max(w / art.w, h / art.h), dw = art.w * s, dh = art.h * s;
    var ox = artAxis(dw, w, a.box[0], a.box[2], a.tight[0], a.tight[2], 0, 0), oy = artAxis(dh, h, a.box[1], a.box[3], a.tight[1], a.tight[3], (i0 || 0) * h, (i1 || 0) * h);
    return { ox: ox, oy: oy, dw: dw, dh: dh, x: dw - w > .5 ? 100 * ox / (dw - w) : 50, y: dh - h > .5 ? 100 * oy / (dh - h) : 50, box: a.box, tight: a.tight };
  }
  function frame(im, size) {
    if (im.hasAttribute('data-noart')) return;
    var w = size ? size[0] : im.clientWidth, h = size ? size[1] : im.clientHeight, ins = null, at = im.getAttribute('data-inset');
    if (at) ins = [''].concat(at.split(',').map(Number)); else ART_INSET.some(function (r) { if (im.matches(r[0])) { ins = r; return true; } return false; });
    var p = artPos(im.getAttribute('src'), w, h, ins ? ins[1] : 0, ins ? ins[2] : 0); if (!p) return;
    im.style.objectPosition = p.x.toFixed(2) + '% ' + p.y.toFixed(2) + '%';
    // совсем мелкий кадр (превью до 72 px): приблизить лица, если родитель обрезает ровно по картинке
    var par = im.parentElement, k = 1;
    if (Math.max(w, h) <= 72 && par && Math.abs(par.clientWidth - w) < 3 && getComputedStyle(par).overflow === 'hidden') {
      var t = p.tight; k = Math.max(1, Math.min(2.4, w / ((t[2] - t[0]) * p.dw), h / ((t[3] - t[1]) * p.dh)));
      if (k > 1.05) {
        var qx = (t[0] + t[2]) / 2 * p.dw - p.ox, qy = (t[1] + t[3]) / 2 * p.dh - p.oy;
        var px = Math.max(0, Math.min(w, (w / 2 - k * qx) / (1 - k))), py = Math.max(0, Math.min(h, (h / 2 - k * qy) / (1 - k)));
        im.style.transformOrigin = px.toFixed(1) + 'px ' + py.toFixed(1) + 'px'; im.style.transform = 'scale(' + k.toFixed(2) + ')';
      }
    }
  }
  var artRO = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { frame(e.target); }); }) : null;
  function artScan(root) {
    var list = root.tagName === 'IMG' ? [root] : [].slice.call(root.querySelectorAll ? root.querySelectorAll('img') : []);
    list = list.filter(function (im) { return (im.getAttribute('src') || '').indexOf('assets/ill/') >= 0 && !im.closest('.vback,.viewer'); });
    var sizes = list.map(function (im) { return [im.clientWidth, im.clientHeight]; });
    list.forEach(function (im, i) {
      if (!im._art) { im._art = 1; if (artRO) artRO.observe(im); }
      frame(im, sizes[i]);
    });
  }
  if (window.MutationObserver) new MutationObserver(function (ms) {
    ms.forEach(function (m) { if (m.type === 'attributes') artScan(m.target); else [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && !n.classList.contains('tghost')) artScan(n); }); });
  }).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  if (window.BSA_ART) { window.BSA_ART.pos = artPos; window.BSA_ART.place = frame; window.BSA_ART.scan = artScan; }
  function renderNav() {
    var t = ui.stack.length && !ui.stack[ui.stack.length - 1].keepNav ? '' : ui.tab;
    function b(id, ic, label) { return '<button data-act="tab" data-id="' + id + '" class="' + (t === id ? 'on' : '') + '" aria-label="' + label + '"' + (t === id ? ' aria-current="page"' : '') + '>' + I(ic, t === id ? 20 : 22) + (t === id ? '<span>' + label + '</span>' : '') + '</button>'; }
    return '<nav class="nav" id="nav" aria-label="Основное меню"><i class="npill" aria-hidden="true"></i>' + b('home', 'home', 'Главная') + b('bible', 'book', 'Библия') + b('workshop', 'ws', 'Мастерская') + b('profile', 'user', 'Профиль') + '</nav>';
  }

