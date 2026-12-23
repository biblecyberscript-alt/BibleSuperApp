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
  var viewer = null, byKeys = false;
  var EASE_TINT = 'cubic-bezier(.3,.22,.7,.78)';  // подсветка обложки: почти ровно, только мягкие начало и конец
  // фокус-кольцо показываем только тем, кто ходит клавиатурой: после касания и мыши его не должно быть
  window.addEventListener('keydown', function () { byKeys = true; }, true);
  window.addEventListener('pointerdown', function () { byKeys = false; }, true);
  function openViewer(opts) {
    var n = ui.ch, b = ill(n), now = !!(opts && opts.instant); if (!b || !b.image || viewer) return;
    finishTrans(); closeAsk(true); if (sheetOn) closeSheet(true);
    var set = styleSet(n), list = set && set.list.length ? set.list : [{ id: b.styleId, name: styleName(b), image: b.image }], cur = set && set.list.length ? set.k : 0, count = list.length;
    var R = app.getBoundingClientRect(), W = R.width, H = R.height;
    var cover = app.querySelector(':scope > .screen .cover.rc'), cim = cover && cover.querySelector('img.ill'), cr = cim && cover.getBoundingClientRect();
    if (!cim || cr.bottom - R.top < 160 || !cim.naturalWidth) { cover = cim = null; }  // обложки не видно — расходимся посередине
    var still = reduced(), back = document.createElement('div'), d = document.createElement('div');
    var ret = document.activeElement && document.activeElement !== document.body && app.contains(document.activeElement) ? document.activeElement : null;

    // соседи по ленте не видны: декодируются в фоне и не задерживают первый кадр
    function img(k) { var i = (k + count) % count, mid = k === cur, im = new Image(); im.decoding = mid ? 'sync' : 'async'; im.alt = ''; im.draggable = false; im.src = list[i].image; return im; }
    // где лежит картинка на весь экран и где — в обложке (координаты экрана приложения)
    // На высоком телефоне картинка занимает весь экран. Если экран широкий (телефон боком, планшет) и при этом фигуры
    // не помещаются по высоте, картинка уменьшается до них, а по бокам остаётся фон: никого не обрезаем
    function fullBox(im) {
      var nw = im.naturalWidth || 720, nh = im.naturalHeight || 1600, cover = Math.max(W / nw, H / nh), s = cover;
      var m = window.BSA_ART && BSA_ART.of(im.getAttribute('src')), f = m && m.box;
      if (f) s = Math.max(Math.min(W / nw, H / nh), Math.min(cover, H / ((f[3] - f[1]) * nh * 1.12), W / ((f[2] - f[0]) * nw * 0.96)));
      var w = nw * s, h = nh * s, roomy = s > cover - 0.001;
      var y = roomy ? (H - h) * 0.3 : h <= H ? (H - h) / 2 : Math.max(H - h, Math.min(0, H / 2 - (f[1] + f[3]) / 2 * h));
      var x = w <= W || roomy ? (W - w) / 2 : Math.max(W - w, Math.min(0, W / 2 - (f[0] + f[2]) / 2 * w));
      return { w: w, h: h, x: x, y: y };
    }
    function coverBox(sample) {
      var r = cim.getBoundingClientRect(), a = app.getBoundingClientRect(), nw = sample.naturalWidth || 720, nh = sample.naturalHeight || 1600, s = Math.max(r.width / nw, r.height / nh);
      var pos = (cim.style.objectPosition || getComputedStyle(cim).objectPosition || '50% 26%').split(' ').map(parseFloat);
      return { w: nw * s, x: r.left - a.left + (r.width - nw * s) * pos[0] / 100, y: r.top - a.top + (r.height - nh * s) * pos[1] / 100 };
    }

    back.className = 'vback' + (still ? ' still' : '');
    back.innerHTML = '<div class="vw1"><div class="vw2"><div class="vpic"><div class="vflip"><div class="vstrip"></div></div></div></div></div><i class="vedge"></i>';
    var w1 = back.querySelector('.vw1'), w2 = back.querySelector('.vw2'), pic = back.querySelector('.vpic'), flip = back.querySelector('.vflip'), strip = back.querySelector('.vstrip');
    var ims = [img(cur - 1), img(cur), img(cur + 1)], box = fullBox(cim || ims[1]);
    function place() {
      box = fullBox(ims[1]);
      ims.forEach(function (im, i) { var b = i === 1 ? box : fullBox(im); im.style.cssText = 'left:' + (b.x + (i - 1) * W) + 'px;top:' + b.y + 'px;width:' + b.w + 'px;height:' + b.h + 'px'; im.className = i === 1 ? 'cur' : 'side'; });
      ims[1].alt = 'Иллюстрация к главе ' + n + ', стиль ' + list[cur].name;
    }
    function addSides() { if (count > 1 && !ims[0].parentNode) { strip.insertBefore(ims[0], ims[1]); strip.appendChild(ims[2]); [ims[0], ims[2]].forEach(function (im) { if (im.decode) im.decode().catch(function () {}); }); } }
    strip.appendChild(ims[1]); place();
    // путь картинки из обложки на весь экран. Окно раскрывается быстрее, чем едет сама картинка (особенно из прокрученной читалки),
    // поэтому средний кадр ставит её с опережением: нижний край картинки не отстаёт от нижней кромки окна
    function fromCover(splitY, dB) {
      var c = coverBox(ims[1]), k = c.w / box.w, b0 = c.y + box.h * k, b1 = box.y + box.h;
      var p = Math.max(0.01, Math.min(0.99, (H - splitY) / dB)), q = Math.max(p, Math.min(1, (H - b0) / (b1 - b0 || 1)));
      function at(q) { return 'translate3d(' + (c.x - box.x) * (1 - q) + 'px,' + (c.y - box.y) * (1 - q) + 'px,0) scale(' + (k + (1 - k) * q) + ')'; }
      return [{ transform: at(0), offset: 0 }, { transform: at(q), offset: p }, { transform: at(1), offset: 1 }];
    }

    d.className = 'viewer'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Иллюстрация главы ' + n);
    d.innerHTML = '<div class="vsh"><div class="vshade"></div></div>' +
      '<div class="vtop"><button class="glass back" data-act="vclose" aria-label="К главе ' + n + '">' + I('left', 20, 'currentColor', 2) + '</button>' +
      '<div class="vtitle"><span class="mono">Евангелие от Иоанна</span><b>Глава ' + n + '</b></div>' +
      '<button class="glass vshare" data-act="vimg" aria-label="Поделиться картинкой">' + I('share', 20, 'currentColor', 2) + '</button></div>' +
      '<div class="vbot"><div class="slabel" aria-live="polite"><b></b><span class="mono"></span></div>' +
      (count > 1 ? '<button class="sbtn" data-act="vnext" aria-label="Следующий стиль иллюстрации"></button>' : '') + '</div>';
    var label = d.querySelector('.slabel'), sbtn = d.querySelector('.sbtn');
    function caption(i) {
      var name = list[i].name, len = name.length;
      label.firstChild.textContent = name; label.firstChild.style.fontSize = (len <= 9 ? 38 : len <= 14 ? 28 : 24) + 'px';
      label.lastChild.textContent = count > 1 ? 'Стиль ' + (i + 1) + ' из ' + count : 'Иллюстрация главы';
      if (sbtn) sbtn.innerHTML = segRing(count, i, 40, 92, 4, 'var(--lime)', 'rgba(242,246,248,.35)') + '<span class="c">' + I('style', 30) + '</span>';
    }
    caption(cur);

    // — расхождение —
    var coverTop = cim ? cr.top - R.top : 0, splitY = cim ? cr.bottom - R.top : Math.round(H * 0.5);
    var h = part(app, splitY, { through: cover ? [cover] : [], skip: cover ? [cim, cover.querySelector('.shade'), cover.querySelector('.dust')].filter(Boolean) : [], down: cover ? [cover.querySelector('.poster')].filter(Boolean) : [], duration: 520, total: 680 });
    var y0a = cim ? Math.min(0, coverTop) : splitY, y0b = cim ? y0a : splitY - h.dT, y1a = splitY, y1b = splitY + h.dB, anchor = null;
    function ty(v) { return 'translate3d(0,' + v + 'px,0)'; }
    // «пиксели света» лежат над картинкой и под кнопками; проявляются, когда интерфейс уже почти ушёл
    var glow = document.createElement('div'); glow.className = 'vglow'; d.insertBefore(glow, d.firstChild);
    function sprinkle() {
      var p = dust(n, faceZone(ims[1].getAttribute('src'), box, W, H)); glow.textContent = ''; if (!p) return;
      glow.appendChild(p); if (p.animate) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'linear' });
    }
    app.insertBefore(back, app.firstChild); app.appendChild(d);
    h.add(glow, [{ opacity: 0 }, { opacity: 1 }], 320, 'linear', 360);
    if (still) {
      w1.style.transform = ty(-H); w2.style.transform = ty(H);
      h.add(back, [{ opacity: 0 }, { opacity: 1 }]); h.add(d, [{ opacity: 0 }, { opacity: 1 }]);
    } else {
      // окно картинки: верхняя и нижняя кромки идут вместе с кусками интерфейса, сама картинка стоит в экранных координатах
      h.add(w1, [{ transform: ty(y1a - 2 * H) }, { transform: ty(y1b - 2 * H) }], 520);
      h.add(w2, [{ transform: ty(y0a - y1a + 2 * H) }, { transform: ty(y0b - y1b + 2 * H) }], 520);
      h.add(pic, [{ transform: ty(-y0a) }, { transform: ty(-y0b) }], 520);
      anchor = h.add(flip, cim ? fromCover(splitY, h.dB) : [{ transform: 'translate3d(' + -W * 0.04 + 'px,' + -H * 0.04 + 'px,0) scale(1.08)' }, { transform: 'translate3d(0px,0px,0) scale(1)' }], 520);
      var edge = back.querySelector('.vedge');
      // мягкий край нижней части: едет вместе с ней всю дорогу и гаснет только у самого низа экрана
      h.add(edge, [{ transform: ty(splitY) }, { transform: ty(splitY + h.dB) }], 520);
      // из обложки край проявляется постепенно, пока растворяется её подсветка: в первом кадре картинка та же, что в читалке
      var soft = cim ? .45 : 1;
      h.add(edge, [{ opacity: cim ? 0 : 1 }, { opacity: soft, offset: .5 }, { opacity: soft, offset: .62 }, { opacity: 0 }], 520, 'linear');
      if (cover) {
        cover.classList.add('parted');
        // подсветка обложки не пропадает разом: остаётся на месте и растворяется вместе с уходом интерфейса (и так же возвращается)
        var tint = cover.querySelector('.shade'), dots = cover.querySelector('.dust'), gone = [{ opacity: 1 }, { opacity: 0 }];
        var long = h.T - 2;  // на 2 мс короче жеста: при равной длине Chrome на обратном ходу сразу показывает подсветку непрозрачной
        h.add(tint, gone, long, EASE_TINT);
        var tail = document.createElement('i'); tail.className = 'vtail'; tail.style.top = splitY - 1 + 'px'; back.appendChild(tail);
        h.add(tail, gone, long, EASE_TINT);
        if (dots) h.add(dots, gone, long, EASE_TINT);
      }
      var from = function (el, y, delay, dur) { if (el) h.add(el, [{ translate: '0px ' + y + 'px', opacity: 0 }, { translate: '0px 0px', opacity: 1 }], dur || 240, EASE_IN, delay); };
      from(d.querySelector('.back'), -100, 400); from(d.querySelector('.vtitle'), -100, 420); from(d.querySelector('.vshare'), -100, 440);
      from(label, 140, 410); from(sbtn, 140, 440);
      h.add(d.querySelector('.vshade'), [{ opacity: 0 }, { opacity: 1 }], 320, 'linear', 360);
    }
    if (now) h.seek(h.T); else h.play(1);
    setTimeout(function () { if (viewer === d) { addSides(); sprinkle(); } }, h.T + 60);  // в документ — когда движение кончилось

    // — смена стиля: лента из трёх картинок едет за пальцем и доводится —
    var slide = null, stale = false;
    function sides(on) { if (on) addSides(); back.classList.toggle('sw', on); }
    function move(x) { strip.style.transform = x ? 'translate3d(' + x + 'px,0,0)' : ''; }
    function settle(x0, x1, done) {
      if (slide) slide.cancel();
      sides(true); move(x1);
      slide = strip.animate([{ transform: 'translate3d(' + x0 + 'px,0,0)' }, { transform: 'translate3d(' + x1 + 'px,0,0)' }], { duration: still ? 1 : 340, easing: EASE_IN });
      slide.onfinish = function () { slide = null; if (done) done(); move(0); sides(false); };
    }
    var pending = 0;
    function commit() {
      var dir = pending; if (!dir) return; pending = 0;
      cur = (cur + dir + count) % count;
      if (dir > 0) { var old = ims.shift(); old.src = list[(cur + 1) % count].image; ims.push(old); }
      else { var last = ims.pop(); last.src = list[(cur - 1 + count) % count].image; ims.unshift(last); }
      strip.textContent = ''; ims.forEach(function (im) { strip.appendChild(im); }); place();
      var next = dir > 0 ? ims[2] : ims[0]; if (next.decode) next.decode().catch(function () {});
      sprinkle();  // у новой картинки лица в других местах
      if (ui.tab === 'bible' && !ui.stack.length) nextStyle(n, list[cur].id, dir, ims[1]);  // обложка под нами обновляется на месте
      else { BSA.settings.set('bsa.illustrations', 'styleId', list[cur].id); stale = true; }
    }
    var labelT = null;
    function relabel(i) {
      clearTimeout(labelT);
      if (still || !label.animate) return caption(i);
      label.animate([{ translate: '0px 0px', opacity: 1 }, { translate: '0px 24px', opacity: 0 }], { duration: 140, easing: EASE_OUT, fill: 'forwards' });
      labelT = setTimeout(function () {
        caption(i); label.getAnimations().forEach(function (a) { if (h.anims.indexOf(a) < 0) a.cancel(); });
        label.animate([{ translate: '0px 24px', opacity: 0 }, { translate: '0px 0px', opacity: 1 }], { duration: 260, easing: EASE_IN });
      }, 140);
    }
    function step(dir, x) {
      if (count < 2 || d.closing) return;
      if (slide) { slide.cancel(); slide = null; commit(); x = 0; }  // быстрые тапы: прошлый сдвиг засчитываем сразу
      pending = dir;
      relabel((cur + dir + count) % count);
      settle(x || 0, -dir * W, commit);
    }
    d.next = function (dir) { step(dir || 1); };

    // — жесты —
    var g = null;
    d.addEventListener('pointerdown', function (e) {
      // передумали: касание картинки, пока она закрывается, разворачивает жест обратно с того же места
      if (d.closing) { if (!e.button && !e.target.closest('button')) { d.closing = false; d.classList.remove('bare'); hSync(); h.play(1); } return; }
      if (g || e.button || e.target.closest('button')) return;
      if (slide) { slide.cancel(); slide = null; commit(); move(0); sides(false); }
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, lock: '', dx: 0, dy: 0, vx: 0, vy: 0, px: e.clientX, py: e.clientY, pt: e.timeStamp };
      try { d.setPointerCapture(e.pointerId); } catch (x) {}
    });
    d.addEventListener('pointermove', function (e) {
      if (!g || e.pointerId !== g.id) return;
      g.dx = e.clientX - g.x; g.dy = e.clientY - g.y;
      var dt = e.timeStamp - g.pt; if (dt > 0) { g.vx = (e.clientX - g.px) / dt; g.vy = (e.clientY - g.py) / dt; g.px = e.clientX; g.py = e.clientY; g.pt = e.timeStamp; }
      if (!g.lock && Math.max(Math.abs(g.dx), Math.abs(g.dy)) > 8) g.lock = Math.abs(g.dx) > Math.abs(g.dy) ? 'x' : g.dy > 0 ? 'y' : 'no';
      if (g.lock === 'x') { sides(true); move(count > 1 ? g.dx : g.dx * 0.25); }
      else if (g.lock === 'y' && !still) {  // тянем вниз — сначала уходят кнопки, дальше интерфейс возвращается под пальцем
        var out = Math.max(0, Math.min(1, g.dy / 70)), k = Math.max(0, Math.min(1, (g.dy - 40) / (H * 0.6)));
        h.seek(k ? h.D * moveTime(1 - k) : h.T - (h.T - h.D) * out);
      }
    });
    function up(e) {
      if (!g || e.pointerId !== g.id) return;
      var s = g; g = null; var cancel = e.type === 'pointercancel', idle = e.timeStamp - s.pt > 90;
      if (idle) s.vx = s.vy = 0;
      if (s.lock === 'x') {
        if (!cancel && count > 1 && (Math.abs(s.dx) > W * 0.22 || Math.abs(s.vx) > 0.45)) step((Math.abs(s.vx) > 0.45 ? s.vx : s.dx) < 0 ? 1 : -1, s.dx);
        else settle(count > 1 ? s.dx : s.dx * 0.25, 0);
      } else if (s.lock === 'y') {
        if (!cancel && (s.dy > 120 || s.vy > 0.55)) closeViewer(); else if (!still) h.play(1);
      } else if (!cancel && !s.lock && e.timeStamp - s.t < 500 && (still || h.time() >= h.T - 1)) d.classList.toggle('bare');  // пока раскрывается — тап ничего не прячет
    }
    d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
    d.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); });

    function cleanup() {
      h.drop(); d.remove(); back.remove(); if (cover) cover.classList.remove('parted');
      if (viewer === d) viewer = null;
    }
    d.close = function () {
      if (d.closing) return;
      d.closing = true; hSync(); clearTimeout(labelT);
      if (slide) { slide.cancel(); slide = null; commit(); move(0); sides(false); }
      if (anchor && cim) anchor.effect.setKeyframes(fromCover(splitY, h.dB));
      // чуть медленнее общего обратного хода: подсветка обложки возвращается около 600 мс
      h.play(-1.1, function () {
        cleanup();
        if (stale) render();
        var f = ret && ret.isConnected ? ret : cim ? app.querySelector('.cover.rc img.ill') : null;
        if (f && byKeys) f.focus({ preventScroll: true });
      });
    };
    d.drop = cleanup;
    viewer = d; hSync();
    d.tabIndex = -1;
    (byKeys ? d.querySelector('.back') : d).focus({ preventScroll: true });
  }
  // Поворот или новый размер окна при открытой картинке: собираем заново в тех же координатах, без анимации
  var vsT = null;
  window.addEventListener('resize', function () {
    if (!viewer || viewer.closing) return;
    clearTimeout(vsT); vsT = setTimeout(function () {
      if (!viewer || viewer.closing) return;
      var bare = viewer.classList.contains('bare');
      viewer.drop(); app.querySelectorAll(':scope > .screen .cover.rc img[data-focus]').forEach(function (im) { frame(im); });
      openViewer({ instant: true });
      if (bare && viewer) viewer.classList.add('bare');
    }, 140);
  });
  function closeViewer() { if (viewer) viewer.close(); }
  function dropViewer() { if (viewer) viewer.drop(); }
  app.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('img[data-act="viewer"]')) { e.preventDefault(); openViewer(); } });
