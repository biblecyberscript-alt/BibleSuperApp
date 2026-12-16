/* BSA · шоу-рил для лендинга.
   Этот файл подключается в reel.html (копия app/index.html, её собирает build.py) и сам «нажимает» настоящее приложение:
   персонаж → родословное древо → место → карта (две области) → вопрос путеводителя и плашка прогресса → иллюстрации → игра.
   Палец — кружок поверх экрана. Нажатия — настоящие click по кнопкам приложения, поэтому все анимации родные.
   В конце круга страница перезагружается и всё начинается заново (хранилище в reel.html — в памяти, данные не копятся). */
(function () {
  'use strict';
  var U = window.BSA_UI; if (!U || !window.BSA) return;
  var SLOW = 1;  // общий темп: 1 — как задумано, больше — медленнее
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms * SLOW); }); }
  function $(s, root) { return (root || document).querySelector(s); }
  function until(fn, max) { var t = Date.now(); return new Promise(function (res) { (function tick() { var v = fn(); if (v || Date.now() - t > (max || 4000)) res(v); else setTimeout(tick, 60); })(); }); }
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  function tween(ms, fn, ef) { ms *= SLOW; return new Promise(function (res) { var t0 = performance.now(); (function f(now) { var k = Math.min(1, (now - t0) / ms); fn((ef || ease)(k)); if (k < 1) requestAnimationFrame(f); else res(); })(t0); }); }

  // синтетический палец не настоящий указатель: захват указателя для него молча пропускаем
  var spc = Element.prototype.setPointerCapture; Element.prototype.setPointerCapture = function (id) { try { return spc.call(this, id); } catch (e) {} };

  /* ---------- палец ---------- */
  var css = document.createElement('style');
  css.textContent =
    '#reel-f{position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;pointer-events:none;z-index:2147483000;opacity:0;' +
    'background:radial-gradient(circle,rgba(255,255,255,.55) 0,rgba(255,255,255,.32) 55%,rgba(255,255,255,.18) 100%);box-shadow:0 0 0 1.5px rgba(255,255,255,.75),0 6px 18px rgba(0,0,0,.35);will-change:transform,opacity}' +
    '.reel-rip{position:fixed;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;border:2px solid rgba(255,255,255,.8);pointer-events:none;z-index:2147482999;animation:reelrip .5s ease-out forwards}' +
    '@keyframes reelrip{from{transform:scale(.6);opacity:.9}to{transform:scale(1.9);opacity:0}}' +
    '#reel-veil{position:fixed;inset:0;background:#0b1114;z-index:2147483001;pointer-events:none;transition:opacity .55s ease}';
  document.head.appendChild(css);
  var F = document.createElement('div'); F.id = 'reel-f'; document.body.appendChild(F);
  var veil = document.createElement('div'); veil.id = 'reel-veil'; document.body.appendChild(veil);
  var fx = 195, fy = 620, fsc = 1, fop = 0, liftT = null;
  function fdraw() { F.style.transform = 'translate(' + fx + 'px,' + fy + 'px) scale(' + fsc + ')'; F.style.opacity = fop; }
  async function show(x, y) {
    clearTimeout(liftT);
    if (fop > .5) { var x0 = fx, y0 = fy, d = Math.hypot(x - x0, y - y0); await tween(Math.min(520, 240 + d * .7), function (k) { fx = x0 + (x - x0) * k; fy = y0 + (y - y0) * k; fdraw(); }); return; }
    fx = x; fy = y; await tween(190, function (k) { fop = k; fsc = 1.35 - .35 * k; fdraw(); }, easeOut);
  }
  function lift(after) { clearTimeout(liftT); liftT = setTimeout(function () { tween(220, function (k) { fop = 1 - k; fsc = 1 + .25 * k; fdraw(); }); }, after == null ? 260 : after); }
  function ripple() { var r = document.createElement('div'); r.className = 'reel-rip'; r.style.left = fx + 'px'; r.style.top = fy + 'px'; document.body.appendChild(r); setTimeout(function () { r.remove(); }, 600); }
  async function press() { await tween(90, function (k) { fsc = 1 - .2 * k; fdraw(); }); ripple(); }
  async function release() { await tween(120, function (k) { fsc = .8 + .2 * k; fdraw(); }); }
  // первый видимый элемент: в DOM бывают спрятанные копии кнопок (например, «закрыть» у закрытой шторки)
  function seen(e) { if (!e || !e.isConnected) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && getComputedStyle(e).visibility !== 'hidden'; }
  function el(q) { if (typeof q !== 'string') return seen(q) ? q : null; var a = document.querySelectorAll(q); for (var i = 0; i < a.length; i++) if (seen(a[i])) return a[i]; return null; }
  function centre(e, dx, dy) { var r = e.getBoundingClientRect(); return [r.left + r.width / 2 + (dx || 0), r.top + r.height / 2 + (dy || 0)]; }

  // нажать на элемент: палец подлетает, нажимает, приложение получает настоящий click
  async function tap(q, opt) {
    opt = opt || {}; if (window.REEL_LOG) console.warn('tap', String(q).slice(0, 60), Math.round(performance.now()));
    var e = await until(function () { return el(q); }, 3000); if (!e) { console.warn('reel: нет', q); return false; }
    var c = centre(e, opt.dx, opt.dy); await show(c[0], c[1]); await wait(opt.aim || 70); await press();
    (opt.fn || function () { e.click(); })(); await release(); lift(opt.hold); return true;
  }
  // «нажатие» по точке без кнопки (карта): палец + действие
  async function tapAt(x, y, fn) { await show(x, y); await wait(60); await press(); if (fn) fn(); await release(); lift(); }

  // прокрутка пальцем: палец тянет вверх/вниз, текст едет с мягким замедлением
  async function drag(sc, to, ms) {
    var from = sc.scrollTop; to = Math.max(0, Math.min(to, sc.scrollHeight - sc.clientHeight)); var d = to - from; if (Math.abs(d) < 4) return;
    var up = d > 0, x = 250, y0 = up ? 640 : 300, y1 = up ? 360 : 600;
    await show(x, y0); await press();
    var fingerDone = false;
    var p = tween(ms || 1100, function (k) { sc.scrollTop = from + d * k; }, easeOut);
    tween(300, function (k) { fy = y0 + (y1 - y0) * k; fdraw(); }, ease).then(function () { fingerDone = true; release(); lift(0); });
    await p;
  }
  function inView(e, top, bottom) { var r = e.getBoundingClientRect(); return r.top > (top || 130) && r.bottom < (bottom || innerHeight - 110); }
  function sc() { return document.getElementById('rscroll'); }
  function toVerse(vid, y) { var s = sc(), v = s && s.querySelector('.v[data-vid="' + vid + '"]'); if (!v) return 0; return s.scrollTop + v.getBoundingClientRect().top - s.getBoundingClientRect().top - (y || 200); }
  function pick(sel, ok) { var a = document.querySelectorAll(sel); for (var i = 0; i < a.length; i++) if (!ok || ok(a[i])) return a[i]; return null; }

  // свайп карточки игры: настоящие pointer-события, палец едет вместе с карточкой
  async function swipe(dir) {
    var c = $('#spcard'); if (!c) return false;
    var p = centre(c, 0, 30), x = p[0], y = p[1], o = { bubbles: true, pointerId: 7, isPrimary: true, pointerType: 'touch' };
    await show(x, y); await press();
    c.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ clientX: x, clientY: y }, o)));
    var dist = 170;
    await tween(420, function (k) { fx = x + dir * dist * k; fy = y + 10 * k; fdraw(); c.dispatchEvent(new PointerEvent('pointermove', Object.assign({ clientX: fx, clientY: fy }, o))); }, ease);
    await wait(80);
    c.dispatchEvent(new PointerEvent('pointerup', Object.assign({ clientX: fx, clientY: fy }, o)));
    await release(); lift(0); return true;
  }
  function swipable() { var c = $('#spcard'); return c && !$('.sp-win.ord') && !$('.sp .ledger'); }

  // заранее: картинки сцен (декодированные) и файлы карты в кэше браузера — без видимых подгрузок
  function preload() {
    var list = window.REEL_PRELOAD || [];
    var imgs = list.map(function (u) { var i = new Image(); i.src = u; return (i.decode ? i.decode() : Promise.resolve()).catch(function () {}); });
    ['map/index.html', 'map/data/mapdata-v25.js', 'map/data/contours-cabdc49d.js'].forEach(function (u) { try { fetch(u).catch(function () {}); } catch (e) {} });
    return Promise.race([Promise.all(imgs).then(function () { return wait(900); }), wait(4000)]);
  }

  /* ---------- сценарий ---------- */
  async function reel() {
    // исходное состояние: онбординг пройден, форматы включены, главы 1–3 прочитаны (путеводитель ведёт по главе 4)
    U.ui.onboarded = true; BSA.demo.enableAll();
    ['JHN.1', 'JHN.2', 'JHN.3'].forEach(function (c) { BSA.progress.markRead(c); });
    U.gReset(); U.goRead(4);
    await preload(); veil.style.opacity = 0; await wait(1300);

    // 1 · персонаж → родословное древо
    await drag(sc(), toVerse('JHN.4.5', 150), 1200); await wait(500);
    await tap(pick('.v[data-vid="JHN.4.6"] [data-act=ent][data-id="person:jesus-christ"]') || '[data-act=ent][data-id="person:jesus-christ"]', { hold: 120 });
    await wait(1600);
    await tap('[data-act=page][data-id=pfamily]'); await wait(2000);
    await tap('[data-act=back]'); await wait(800);   // «Назад» возвращает в шторку персонажа — закрываем её крестиком
    var px = el('button[data-act=sclose]'); if (px) { await tap(px); await wait(500); }

    // 2 · место → карта: подлёт, две области по очереди
    await tap(pick('.v[data-vid="JHN.4.5"] [data-act=ent][data-id="place:sychar"]') || '[data-act=ent][data-id="place:sychar"]');
    await wait(1800);
    await tap('[data-act=page][data-id=map]'); await wait(1500);
    var mf = $('.app iframe'), post = function (k) { if (mf && mf.contentWindow) mf.contentWindow.postMessage({ bsaMap: { place: k } }, '*'); };
    await tapAt(205, 360, function () { post('region:galilee'); }); await wait(2400);
    await tapAt(190, 470, function () { post('region:samaria'); }); await wait(2300);
    await tap('[data-act=back]'); await wait(700);   // карта закрывается в шторку места — закрываем и её
    var x = el('button[data-act=sclose]'); if (x) { await tap(x); await wait(500); }

    // 3 · вопрос путеводителя → ответ → плашка прогресса снизу
    var s = sc(); if (s) { var q = $('.v[data-vid="JHN.4.9"]'); if (!q || !inView(q, 200, 600)) { await drag(s, toVerse('JHN.4.9', 380), 900); await wait(300); } }
    await tap('[data-act=g][data-id="q:4-9"]'); await wait(1400);
    await tap('.gcl .gopt'); await wait(2300);
    await tap('.gcl .gcx'); await wait(500);
    s = sc();
    for (var i = 0; i < 4 && s && !$('.gpq'); i++) { await drag(s, s.scrollTop + (i ? 600 : 1500), i ? 900 : 1500); await wait(200); }
    await until(function () { return $('.gpq'); }, 1500); await wait(1700);

    // 4 · иллюстрация на весь экран, смена стилей
    s = sc(); if (s) { await drag(s, 0, 1100); await wait(500); }
    await tap('[data-act=viewer]'); await wait(1500);
    for (var j = 0; j < 3; j++) { await tap('[data-act=vnext]', { hold: 400 }); await wait(1300); }
    await tap('[data-act=vclose]'); await wait(700);

    // 5 · игровой режим: пара свайпов
    BSA.demo.readAll();
    await tap('[data-act=tab][data-id=home]'); await wait(1000);
    await tap('[data-act=fmtlib][data-id="bsa.game"]'); await wait(900);
    await tap('[data-act=fmtopen][data-id="bsa.game"]'); await wait(1600);
    await tap('[data-act=spmenu][data-id=new]'); await wait(1400);
    var dirs = [1, -1, 1];
    for (var n = 0; n < dirs.length; n++) { if (!swipable()) break; await swipe(dirs[n]); await wait(n ? 1300 : 1000); }
    await wait(700);

    // круг заново
    veil.style.opacity = 1; await wait(650);
    location.reload();
  }
  // ждём шрифты и картинку обложки, потом запускаем
  (document.fonts && document.fonts.ready || Promise.resolve()).then(function () { setTimeout(function () { reel().catch(function (e) { console.error('reel', e); setTimeout(function () { location.reload(); }, 1500); }); }, 200); });
})();
