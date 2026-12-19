/* BSA лендинг v2 — поведение страницы. Сцена миссии и карусель «Как это работает» — код из reel-live,
   здесь они только запускаются лениво (когда блок подходит к экрану). */
(function () {
  var d = document, H = d.documentElement;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  H.classList.add('js');
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }
  function io(els, fn, opt) { var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { fn(e.target); o.unobserve(e.target); } }); }, opt); els.forEach(function (e) { o.observe(e); }); }

  // кадр из спрайта экранов прототипа (img/hc/scr.webp: сетка 5×4, экран 390×844)
  var SCR = 'img/hc/scr.webp';
  function frame(el, k) { el.style.backgroundImage = 'url(' + SCR + ')'; el.style.backgroundPosition = (k % 5) * 25 + '% ' + (Math.floor(k / 5) * 100 / 3) + '%'; }

  // ---- шапка: непрозрачная после начала прокрутки; меню на телефоне ----
  var bar = $('#bar'), nav = $('#nav'), menu = $('.menu');
  function onBar() { bar.classList.toggle('solid', scrollY > 24); }
  addEventListener('scroll', onBar, { passive: true }); onBar();
  menu.addEventListener('click', function () { var o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.focus(); } });

  // ---- появление при прокрутке (одно на всю страницу) ----
  if (RM) $$('[data-reveal]').forEach(function (e) { e.classList.add('in'); });
  else io($$('[data-reveal]'), function (e) { e.classList.add('in'); }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });

  // ---- главы «проблема → решение»: связи решения прорисовываются один раз ----
  $$('.ch .s-con.d').forEach(function (p) { try { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 1); } catch (e) {} });
  if (RM) $$('.ch').forEach(function (c) { c.classList.add('play'); });
  else io($$('.ch .pn-now'), function (e) { e.closest('.ch').classList.add('play'); }, { threshold: .35 });

  // ---- инструменты: строка списка меняет экран в телефоне ----
  var fimg = $('#fmt-img'), rows = $$('.fmt-row'), cur = rows[0];
  function pick(b) {
    if (b === cur) return; cur = b;
    rows.forEach(function (r) { r.setAttribute('aria-pressed', r === b ? 'true' : 'false'); });
    fimg.setAttribute('aria-label', b.dataset.alt);
    if (RM) { frame(fimg, +b.dataset.f); return; }
    fimg.classList.add('swap'); setTimeout(function () { frame(fimg, +b.dataset.f); fimg.classList.remove('swap'); }, 160);
  }
  rows.forEach(function (b) { b.addEventListener('click', function () { pick(b); }); b.addEventListener('mouseenter', function () { pick(b); }); b.addEventListener('focus', function () { pick(b); }); });
  io([$('#formats')], function () { frame(fimg, +rows[0].dataset.f); }, { rootMargin: '600px 0px' });
  io([$('#final')], function () { frame($('.fin-img'), 16); }, { rootMargin: '600px 0px' });
  io([$('#trust')], function () { frame($('.tr-img'), 1); }, { rootMargin: '600px 0px' });

  // ---- пример Мастерской: «Подключить» → «Подключено» ----
  $$('.ui-btn').forEach(function (b) { b.addEventListener('click', function () { if (b.getAttribute('aria-pressed') === 'true') return; b.setAttribute('aria-pressed', 'true'); b.textContent = 'Подключено'; }); });

  // ---- заглушка партнёрского контакта (см. TODO.md) ----
  $$('[data-todo="partner-contact"]').forEach(function (a) { a.addEventListener('click', function () { var n = $('#partner-note'); if (n) n.hidden = false; }); });

  // ---- первый экран: 3D-сцена (масштаб под место, вход окон, наклон за курсором, пауза вне экрана) ----
  (function () {
    var st = $('#st'); if (!st) return;
    var k = $('.st-k', st), ptr = $('.st-ptr', st);
    function fit() {
      // размер «холста» сцены (в px до масштаба); на телефоне окна сжаты, а при повороте выходят за край — берём запас по ширине
      var m = innerWidth < 700, DW = m ? 720 : 860, DH = m ? 840 : 920;
      var s = Math.min(st.clientWidth / DW, st.clientHeight / DH);
      k.style.setProperty('--DW', DW + 'px'); k.style.setProperty('--DH', DH + 'px');
      k.style.setProperty('--k', Math.max(.3, Math.min(1, s)).toFixed(4));
    }
    fit(); addEventListener('resize', fit);
    requestAnimationFrame(function () { requestAnimationFrame(function () { st.classList.add('go'); }); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { st.classList.toggle('off', !es[0].isIntersecting); }).observe(st);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;
    var tx = 0, ty = 0, cx = 0, cy = 0, run = 0;
    function loop() {
      cx += (tx - cx) * .06; cy += (ty - cy) * .06;
      ptr.style.transform = 'rotateY(' + (cx * 7).toFixed(3) + 'deg) rotateX(' + (-cy * 5).toFixed(3) + 'deg)';
      run = Math.abs(tx - cx) + Math.abs(ty - cy) > .001 ? requestAnimationFrame(loop) : 0;
    }
    addEventListener('pointermove', function (e) {
      if (st.classList.contains('off')) return;
      tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1;
      if (!run) run = requestAnimationFrame(loop);
    }, { passive: true });
  })();

  // ---- неоновая линия: выходит из телефона, обнимает блок проблем, заканчивается у кнопки в финале ----
  var NS = 'http://www.w3.org/2000/svg', G = $('#guide'), segs = [];
  function el(t, c) { var e = d.createElementNS(NS, t); if (c) e.setAttribute('class', c); return e; }
  function R(e) { var r = e.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height }; }
  function build() {
    var W = d.documentElement.clientWidth, DH = Math.max(d.body.scrollHeight, d.documentElement.scrollHeight);
    G.style.height = DH + 'px'; G.setAttribute('width', W); G.setAttribute('height', DH);
    G.textContent = ''; segs = [];
    var r = 26, ds = [];
    var ph = R($('#hero-phone')), sp = R($('#problem .spine')), h2 = R($('#prob-h')), pr = R($('#problem'));
    var sx = ph.l + ph.w / 2, sy = ph.b + 28, lx = sp.l, ty = h2.t - (W < 900 ? 40 : 64), ey = pr.b - 30;
    if (ty - sy > 2 * r && sx - lx > 2 * r) ds.push('M' + sx + ' ' + sy + 'V' + (ty - r) + 'Q' + sx + ' ' + ty + ' ' + (sx - r) + ' ' + ty + 'H' + (lx + r) + 'Q' + lx + ' ' + ty + ' ' + lx + ' ' + (ty + r) + 'V' + ey);
    else ds.push('M' + lx + ' ' + ty + 'V' + ey);
    var fs = R($('#final .spine')), fn = R($('#final')), cta = R($('#final-cta'));
    // в финале линия входит сверху, от края секции, и проявляется из темноты (а не начинается обрубком в пустоте)
    var fx = fs.l, fy = fn.t, cy = cta.t + cta.h / 2;
    ds.push('M' + fx + ' ' + fy + 'V' + (cy - r) + 'Q' + fx + ' ' + cy + ' ' + (fx + r) + ' ' + cy + 'H' + (cta.l - 12));
    var defs = el('defs'); G.appendChild(defs);
    function fade(id, c1, c2) {
      var g = el('linearGradient'); g.id = id; g.setAttribute('gradientUnits', 'userSpaceOnUse');
      g.setAttribute('x1', fx); g.setAttribute('x2', fx); g.setAttribute('y1', fy); g.setAttribute('y2', fy + 220);
      [[0, c1, 0], [1, c2, 1]].forEach(function (q) { var st = el('stop'); st.setAttribute('offset', q[0]); st.setAttribute('stop-color', q[1]); st.setAttribute('stop-opacity', q[2]); g.appendChild(st); });
      defs.appendChild(g);
    }
    fade('gf-core', '#D6FF3A', '#D6FF3A'); fade('gf-soft', '#B8E026', '#B8E026'); fade('gf-track', '#82979F', '#82979F');
    ds.forEach(function (dd, k) {
      var tr = el('path', 'g-track'), so = el('path', 'g-soft'), co = el('path', 'g-core'), hd = el('circle', 'g-head'), en = el('circle', 'g-end');
      [tr, so, co].forEach(function (p) { p.setAttribute('d', dd); G.appendChild(p); });
      if (k === 1) { co.style.stroke = 'url(#gf-core)'; so.style.stroke = 'url(#gf-soft)'; so.style.strokeOpacity = .2; tr.style.stroke = 'url(#gf-track)'; tr.style.strokeOpacity = .22; }
      hd.setAttribute('r', 4.5); en.setAttribute('r', 4); G.appendChild(en); G.appendChild(hd);
      var L = co.getTotalLength(), tab = [], N = Math.max(60, Math.round(L / 12));
      for (var i = 0; i <= N; i++) { var q = co.getPointAtLength(L * i / N); tab.push([L * i / N, q.y]); }
      var e = co.getPointAtLength(L); en.setAttribute('cx', e.x); en.setAttribute('cy', e.y);
      [so, co].forEach(function (p) { p.style.strokeDasharray = L + ' ' + (L + 10); });
      segs.push({ L: L, tab: tab, so: so, co: co, hd: hd, en: en });
    });
    nodes = $$('.ch-node').map(function (n) { var q = R(n); return [n, q.t + q.h / 2]; });
    draw();
  }
  var nodes = [];
  function draw() {
    var y = scrollY + innerHeight * (RM ? 99 : .82);
    segs.forEach(function (s) {
      var len = 0, t = s.tab;
      if (y >= t[t.length - 1][1]) len = s.L;
      else for (var i = 0; i < t.length; i++) { if (t[i][1] <= y) len = t[i][0]; else break; }
      var off = s.L - len;
      s.so.style.strokeDashoffset = off; s.co.style.strokeDashoffset = off;
      var p = s.co.getPointAtLength(len);
      s.hd.setAttribute('cx', p.x); s.hd.setAttribute('cy', p.y);
      s.hd.style.opacity = len > 0 && len < s.L - 1 ? 1 : 0;
      s.en.style.opacity = len >= s.L - 1 ? 1 : 0;
    });
    nodes.forEach(function (n) { n[0].classList.toggle('lit', n[1] < y); });
  }
  var rq = 0; function onS() { if (!rq) rq = requestAnimationFrame(function () { rq = 0; draw(); }); }
  addEventListener('scroll', onS, { passive: true });
  var bt = 0; function rebuild() { clearTimeout(bt); bt = setTimeout(build, 120); }
  addEventListener('resize', rebuild);
  if (window.ResizeObserver) new ResizeObserver(rebuild).observe(d.body);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(rebuild);
  addEventListener('load', rebuild);
  build(); setTimeout(rebuild, 2200);

  // ---- ленивый запуск тяжёлых блоков ----
  window.BSA_START = function () {
    var I = window.BSA_INIT || {};
    io([$('#stagewrap')], function () { try { I.mission && I.mission(); } catch (e) { console.warn(e); } rebuild(); }, { rootMargin: '120% 0px' });
    io([$('#hct')], function () { try { I.carousel && I.carousel(); } catch (e) { console.warn(e); } }, { rootMargin: '100% 0px' });
  };
})();
