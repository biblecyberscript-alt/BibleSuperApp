  /* ---------- «Интерфейс расходится» (общий жест: иллюстрация, карта, вход в игру) ---------- */
  // part(root, splitY) — всё выше splitY уезжает вверх, всё ниже — вниз; join() — точный обратный ход с любого места
  var parted = null;
  function part(root, splitY, opts) {
    if (parted) parted.drop();
    opts = opts || {}; root = root || app;
    var R = app.getBoundingClientRect(), H = R.height, top = [], bot = [], through = opts.through || [], skip = opts.skip || [], down = opts.down || [], still = reduced();
    if (splitY == null) splitY = Math.round(H / 2);
    function visit(el) {
      if (skip.indexOf(el) >= 0) return;
      var s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden') return;
      var r = el.getBoundingClientRect(), y0 = r.top - R.top, y1 = r.bottom - R.top, kids = [].slice.call(el.children);
      if (s.display === 'contents' || !r.width || !r.height) return kids.forEach(visit);
      if (y1 <= 0 || y0 >= H) return;
      // крупный прозрачный блок, лежащий по обе стороны разреза, разбираем на части; цельные куски и карточки едут целиком
      var straddle = y0 < splitY - 96 && y1 > splitY + 1 && s.backgroundColor === 'rgba(0, 0, 0, 0)' && ![].some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
      if ((through.indexOf(el) >= 0 || straddle) && kids.length) return kids.forEach(visit);
      (down.indexOf(el) < 0 && (y0 + y1) / 2 < splitY ? top : bot).push({ el: el, y0: y0, y1: y1 });
    }
    [].slice.call(root.children).forEach(visit);
    var dT = Math.ceil(Math.max.apply(null, [splitY].concat(top.map(function (p) { return p.y1; }))) + 8);
    var dB = Math.ceil(Math.max.apply(null, [H - splitY].concat(bot.map(function (p) { return H - p.y0; }))) + 24);
    var D = opts.duration || 520, T = still ? 150 : opts.total || D, anims = [], timer = null;
    var locked = [].slice.call(app.children).filter(function (c) { return !c.inert && top.concat(bot).some(function (p) { return c === p.el || c.contains(p.el); }); });
    var h = {
      splitY: splitY, dT: dT, dB: dB, D: D, T: T, H: H, still: still, anims: anims,
      // все анимации жеста имеют одну общую длину T — поэтому обратный ход повторяет прямой в обратном порядке
      add: function (el, frames, dur, ease, delay) {
        if (still) { dur = 150; delay = 0; ease = 'linear'; }
        var a = el.animate(frames, { duration: dur, delay: delay || 0, endDelay: Math.max(0, T - dur - (delay || 0)), easing: ease || EASE_MOVE, fill: 'both' });
        anims.push(a); return a;
      },
      seek: function (t) { clearTimeout(timer); anims.forEach(function (a) { a.onfinish = null; a.pause(); a.currentTime = t; }); },
      time: function () { return anims.length ? +anims[0].currentTime || 0 : 0; },
      play: function (rate, done) {
        clearTimeout(timer);
        var t = h.time(), left = (rate < 0 ? t : T - t) / Math.abs(rate || 1), once = false;
        var end = function () { if (once) return; once = true; clearTimeout(timer); if (done) done(); };
        if (!anims.length || left < 1) { if (done) timer = setTimeout(end, 0); return; }
        anims.forEach(function (a) { a.onfinish = null; a.playbackRate = rate; a.play(); });
        anims[0].onfinish = end; timer = setTimeout(end, left + 300);
      },
      join: function (done) { h.play(-1.25, function () { h.drop(); if (done) done(); }); },
      drop: function () {
        clearTimeout(timer); clearTimeout(lockT); anims.forEach(function (a) { a.onfinish = null; a.cancel(); }); anims.length = 0;
        locked.forEach(function (c) { c.inert = false; }); if (parted === h) parted = null;
      }
    };
    // inert пересчитывает стили всего экрана — делаем это, когда куски уже уехали: первый кадр жеста остаётся лёгким.
    // Нажатия на время движения и так перекрыты тем, что лежит сверху
    var lockT = setTimeout(function () { if (parted === h) locked.forEach(function (c) { c.inert = true; }); }, T + 40);
    if (!still) {
      top.forEach(function (p) { h.add(p.el, [{ translate: '0px 0px' }, { translate: '0px ' + -dT + 'px' }], D); });
      bot.forEach(function (p) { h.add(p.el, [{ translate: '0px 0px' }, { translate: '0px ' + dB + 'px' }], D); });
    }
    return (parted = h);
  }
  function join(done) { if (parted) parted.join(done); else if (done) done(); }
  // доля времени, на которой кривая EASE_MOVE проходит долю пути y: палец двигает сами куски, а не часы анимации
  function moveTime(y) {
    var lo = 0, hi = 1, u = 0.5;
    for (var i = 0; i < 20; i++) { u = (lo + hi) / 2; if (u * u * (3 - 2 * u) < y) lo = u; else hi = u; }
    return 3 * (1 - u) * (1 - u) * u * 0.65 + 3 * (1 - u) * u * u * 0.35 + u * u * u;
  }

  /* ---------- Полная иллюстрация ---------- */
  function openViewer() {
    var b = ill(ui.ch); if (!b || !b.image) return;
    var styles = b.styles || [], cur = Math.max(0, styles.map(function (s) { return s.id; }).indexOf(b.styleId));
    var d = document.createElement('div'); d.className = 'viewer'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Иллюстрация главы ' + ui.ch);
    function draw(showLabel) {
      var bb = ill(ui.ch), name = styleName(bb), len = name.length, fs = len <= 9 ? 38 : len <= 14 ? 30 : 26;
      d.innerHTML = '<img src="' + bb.image + '" alt="Иллюстрация к главе ' + ui.ch + ', стиль ' + esc(name) + '"><div class="vshade"></div>' +
        '<button class="glass back" data-act="vclose" aria-label="К главе ' + ui.ch + '">' + I('left', 20, 'currentColor', 2) + '</button>' +
        '<button class="glass vshare" data-act="vimg" aria-label="Поделиться картинкой">' + I('share', 20, 'currentColor', 2) + '</button>' +
        '<div class="vtitle"><span class="mono">Евангелие от Иоанна</span><b>Глава ' + ui.ch + '</b></div>' +
        '<div class="slabel' + (showLabel ? ' show' : '') + '"><b style="font-size:' + fs + 'px">' + esc(name) + '</b><span class="mono">СТИЛЬ ' + (cur + 1) + ' / ' + styles.length + '</span></div>' +
        '<button class="sbtn" data-act="vnext" aria-label="Следующий стиль иллюстрации">' + segRing(styles.length, cur, 40, 92, 4, 'var(--lime)', 'rgba(242,246,248,.35)') + '<span class="c">' + I('style', 30) + '</span></button>';
    }
    var hideT = null;
    d.next = function (dir) {
      cur = (cur + (dir || 1) + styles.length) % styles.length;
      BSA.settings.set('bsa.illustrations', 'styleId', styles[cur].id);
      draw(true); clearTimeout(hideT); hideT = setTimeout(function () { var l = d.querySelector('.slabel'); if (l) l.classList.remove('show'); }, 2000);
    };
    var x0 = null; d.addEventListener('pointerdown', function (e) { x0 = e.clientX; }); d.addEventListener('pointerup', function (e) { if (x0 != null && Math.abs(e.clientX - x0) > 60 && !e.target.closest('button')) d.next(e.clientX < x0 ? 1 : -1); x0 = null; });
    draw(false); app.appendChild(d); viewer = d;
  }
  var viewer = null;
  function closeViewer() { if (viewer) { viewer.remove(); viewer = null; render(); } }
  function dropViewer() { if (viewer) { viewer.remove(); viewer = null; } }

