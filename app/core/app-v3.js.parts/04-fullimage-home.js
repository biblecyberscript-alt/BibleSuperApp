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

  /* ---------- Главная ---------- */
  /* ---------- Бриф ядра v2 (2026-11-28): масштаб экосистемы — лаунчер форматов, баннеры, лента читалки, каталог ---------- */
  // Живые форматы лаунчера и ~15 идей «скоро» (демо-каталог без пакетов; список ждёт утверждения Самуила)
  var LIVE2 = [['bsa.map', 'fmap', 'Карта'], ['bsa.dossier', 'fperson', 'Персонажи'], ['bsa.research', 'fguide', 'Путеводитель'], ['bsa.illustrations', 'fill', 'Иллюстрации']];
  var SOON2 = [['faudio', 'Вслух'], ['fchrono', 'Хронология'], ['flex', 'Оригинал'], ['fmusic', 'Музыка'], ['fquiz', 'Квиз'], ['fnotes', 'Заметки'], ['fcards', 'Открытки'], ['ffeast', 'Праздники'], ['ftree', 'Родословие'], ['ftr', 'Переводы'], ['fpod', 'Подкаст'], ['ffriend', 'Вдвоём'], ['fjournal', 'Дневник'], ['fcomic', 'Комиксы'], ['fmem', 'Запомнить']];
  function soonMsg(n) { return 'В полной версии: «' + n + '» — формат от сообщества.'; }
  function fold() { return '<i class="fold"><b></b><b></b><b></b><b></b></i>'; }
  // Главная «Первый свет»: сетка всех форматов 5×N — первый ряд действующие (художественные плитки), ниже идеи сообщества
  var SOFT = { 'Путеводитель': 'Путе&shy;водитель', 'Иллюстрации': 'Иллю&shy;страции', 'Хронология': 'Хроно&shy;логия', 'Родословие': 'Родо&shy;словие', 'Праздники': 'Празд&shy;ники', 'Ключевые стихи': 'Ключевые стихи' };
  var SOON_TONE = { faudio: 'c', fchrono: 'c', flex: 'c', fmusic: 'w', fquiz: 'v', fnotes: 'c', fcards: 'w', ffeast: 'w', ftree: 'c', ftr: 'c', fpod: 'v', ffriend: 'v', fjournal: 'w', fcomic: 'w', fmem: 'c' };
  function launcher() {
    var act = LIVE2.slice(); if (H.status('bsa.keyverses').installed) act.push(['bsa.keyverses', 'star', 'Ключевые стихи']);
    var lab = function (t) { return SOFT[t] || esc(t); }, k = 0, cell = function (cls, attrs, ic, t) { var c = k % 5, r = Math.floor(k / 5); k++; return '<button class="wc ' + cls + '" style="--c:' + c + ';--r:' + r + '" ' + attrs + '><i>' + ic + '</i><span>' + lab(t) + '</span></button>'; };
    var live = act.map(function (x) { return cell('live' + (H.status(x[0]).enabled ? '' : ' off'), 'data-act="fmtlib" data-id="' + x[0] + '"', FMT[x[0]] ? fthumb(x[0]) : I(x[1], 24), x[2]); });
    live.push(cell('live' + (H.status('bsa.game').enabled ? '' : ' off'), 'data-act="fmtlib" data-id="bsa.game"', '<img src="assets/thumbs/game.webp" alt="">', 'Игры'));
    k = Math.ceil(k / 5) * 5;
    var soon = SOON2.map(function (x) { return cell('soon t-' + (SOON_TONE[x[0]] || 'c'), 'data-act="toast" data-msg="' + esc(soonMsg(x[1])) + '"', I(x[0], 23, 'currentColor', 1.75), x[1]); });
    var on = act.filter(function (x) { return H.status(x[0]).enabled; }).length + (H.status('bsa.game').enabled ? 1 : 0), all = act.length + 1 + SOON2.length;
    return '<section class="wow" aria-label="Форматы"><div class="wglow" aria-hidden="true"></div><div class="wh"><b>Форматы</b><span class="cnt"><em>' + on + '</em> из ' + all + '</span><button class="wplus" data-act="ws" data-id="shop" aria-label="Мастерская: добавить формат">' + I('plus', 18, 'currentColor', 2.4) + '</button></div>' +
      '<div class="wgrid">' + live.join('') + '</div><div class="wsep"><span>Скоро в Мастерской</span><i></i><em>' + SOON2.length + '</em></div><div class="wgrid soon">' + soon.join('') + '</div></section>';
  }
  function banners(n) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, bm = ui.bm && ui.bm.ch === n ? ui.bm : { ch: n, v: 1 }, total = CH[n].verses.length;
    var left = Math.max(1, Math.round(words(n) * (1 - (bm.v - 1) / total) / 150));
    var pct = Math.round(100 * (bm.v - 1) / total), cont = bm.v > 1 || H.readCount();
    var go = '<span class="go3"><span class="t"><span class="m">' + (cont ? 'Продолжить · стих ' + bm.v : 'Начать чтение') + '</span><span class="idt"><b>' + n + '</b><span><em>Глава</em>Евангелие от Иоанна</span></span><span class="s">' + (bm.v > 1 ? 'ещё ' + left + ' мин · ' + pct + '%' : chMeta(n)) + '</span><span class="bar"><i style="width:' + pct + '%"></i></span></span><span class="go">' + I('arrow', 22, 'currentColor', 2.2) + '</span></span>', out = [];
    out.push('<div class="bn hero' + (img ? '' : ' typo') + '"><button class="pic" data-act="continue" aria-label="' + (cont ? 'Продолжить' : 'Начать') + ' чтение главы ' + n + '">' + (img ? '<img src="' + img + '" alt="" data-focus="' + (b.focus || 0.5) + '" data-safe="' + (b.safe || [b.focus - 0.11, b.focus + 0.11]).join(',') + '">' : '') + '</button>' +
      (img ? '<button class="stn" data-act="nextstyle" data-ch="' + n + '" aria-label="Стиль иллюстрации: ' + esc(styleName(b)) + ', сменить">' + I('fill', 14) + esc(styleName(b)) + '</button>' : '') + '<button class="gob" data-act="continue">' + go + '</button></div>');
    var vd = VERSE['JHN.4.24'];
    if (vd) out.push('<div class="bn txt pic" style="background-image:linear-gradient(180deg,rgba(25,37,42,0) 28%,rgba(25,37,42,.82) 62%,#19252A 100%),url(assets/home/verse.webp)"><span class="m">Стих дня · ' + ref(vd.id) + '</span><q>' + esc(vd.t) + '</q><button class="cta" data-act="goverse" data-id="' + vd.id + '">Открыть в тексте</button></div>');
    var gb = gz('home.banners')[0];
    if (gb) out.push('<div class="bn txt pic" style="background-image:linear-gradient(180deg,rgba(25,37,42,0) 28%,rgba(25,37,42,.82) 62%,#19252A 100%),url(assets/home/guide.webp)"><span class="mas">' + MASCOT(104, 'joy') + '</span><span class="m">Путеводитель</span><b>' + esc(gb.title) + '</b><span class="s">' + esc(gb.subtitle || '') + '</span><button class="cta" data-act="open" data-open="' + esc(gb.open) + '" data-params="' + esc(JSON.stringify(gb.params || {})) + '">' + esc(gb.cta || 'Открыть') + '</button></div>');
    out.push('<div class="bn txt pic" style="background-image:linear-gradient(180deg,rgba(25,37,42,0) 28%,rgba(25,37,42,.82) 62%,#19252A 100%),url(assets/home/chrono.webp)"><span class="m">Скоро в Мастерской</span><b>Хронология</b><span class="s">События четырёх Евангелий на одной линии · ждут 1,2 тыс.</span><button class="cta" data-act="ws" data-id="shop">Смотреть идеи</button></div>');
    return out;
  }
  function renderHome() {
    var n = (ui.bm && ui.bm.ch) || ui.ch, bs = banners(n);
    var intro = !ui.homeSeen; ui.homeSeen = true;
    return '<div class="screen home-wow' + (intro ? ' intro' : '') + '"><div class="scroll" id="hscroll"><header class="hhd"><img src="assets/brand/logo.webp" alt="Bible Super App"><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 18, 'currentColor', 2) + '</button></header>' +
      '<div class="hcar"><div class="htr" id="htr">' + bs.join('') + '</div><div class="hdots" id="hdots" aria-hidden="true">' + bs.map(function (x, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('') + '</div></div>' +
      '<div class="hfade" aria-hidden="true"></div>' + launcher() + '<p class="hpromise">Текст Библии неизменен. Форматы работают вокруг него.</p>' + '<div class="pad-nav"></div></div></div>';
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
    if (dots) dots.addEventListener('click', function (e) { var best = 0, m = 1e9; ds.forEach(function (d, i) { var r = d.getBoundingClientRect(), dd = Math.abs(e.clientX - (r.left + r.width / 2)); if (dd < m) { m = dd; best = i; } }); go(best, true); });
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
    chapterLight(sc);
  }
  // Свет главы: два цвета из обложки (тёплый — из светлых участков, глубокий — из низа) продолжаются под сеткой форматов
  var LIGHT = {};
  function chapterLight(sc) {
    var img = sc.querySelector('.bn.hero .pic img'), box = sc.closest('.screen'); if (!img || !box) return;
    function put(c) { box.style.setProperty('--gA', c[0]); box.style.setProperty('--gB', c[1]); box.classList.add('lit'); }
    if (LIGHT[img.src]) return put(LIGHT[img.src]);
    function go() {
      try {
        var cv = document.createElement('canvas'), w = 12, h = 16; cv.width = w; cv.height = h; var x = cv.getContext('2d'); x.drawImage(img, 0, 0, w, h);
        var d = x.getImageData(0, 0, w, h).data, best = null, bl = -1, lo = [0, 0, 0], n = 0;
        for (var i = 0; i < d.length; i += 4) { var r = d[i], g = d[i + 1], b = d[i + 2], l = r + g + b, sat = Math.max(r, g, b) - Math.min(r, g, b); if (l + sat * 2 > bl && l < 700) { bl = l + sat * 2; best = [r, g, b]; } if (i / 4 >= w * h * 0.6) { lo[0] += r; lo[1] += g; lo[2] += b; n++; } }
        var c = ['rgb(' + best.join(',') + ')', 'rgb(' + lo.map(function (v) { return Math.round(v / n); }).join(',') + ')']; LIGHT[img.src] = c; put(c);
      } catch (e) {}
    }
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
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
    return '<div class="sbtn3" role="group" aria-label="Стиль иллюстрации"><button class="ar" data-act="nextstyle" data-ch="' + n + '" data-dir="-1" aria-label="Предыдущий стиль">' + I('left', 14, 'currentColor', 2.4) + '</button><button class="mid" data-act="nextstyle" data-ch="' + n + '" aria-label="Стиль иллюстрации: ' + nmx + '. Следующий"><span class="sw">' + s.list.slice(0, 4).map(function (x) { return '<img src="' + x.image + '" alt="">'; }).join('') + '</span><span class="nm">' + nmx + '</span><span class="ct" aria-hidden="true">' + s.list.map(function (x, i) { return '<i' + (i === s.k ? ' class="on"' : '') + '></i>'; }).join('') + '</span></button><button class="ar" data-act="nextstyle" data-ch="' + n + '" data-dir="1" aria-label="Следующий стиль">' + I('right', 14, 'currentColor', 2.4) + '</button></div>';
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
    ov.style.setProperty('--o', 'url("' + im.src + '")'); ov.style.setProperty('--bs', dw.toFixed(1) + 'px ' + dh.toFixed(1) + 'px'); ov.innerHTML = h;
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
  function nextStyle(n, pick, dir) {
    var s = styleSet(n); if (!s || !s.list.length) return;
    if (!ui.styleHint) { ui.styleHint = true; saveUi(); }
    pick = pick || s.list[(s.k + (dir || 1) + s.list.length) % s.list.length].id;
    BSA.settings.set('bsa.illustrations', 'styleId', pick);
    if (ui.tab === 'bible' && !ui.stack.length) {  // в читалке — только картинка и кнопка, без перерисовки и прокрутки
      app.querySelectorAll('.sty').forEach(function (r) { var on = r.dataset.id === pick; r.classList.toggle('on', on); r.setAttribute('aria-pressed', on); r.querySelector('.ck').innerHTML = on ? I('check', 16, 'currentColor', 2.6) : ''; r.querySelector('.t span').textContent = on ? 'Сейчас на обложке' : 'Показать на обложке'; });
      var c = app.querySelector('.cover.rc'), b = ill(n), im = c && c.querySelector('img.ill'), bt = c && c.querySelector('.sbtn3');
      if (im && b) {
        var pre = new Image(), swap = function () { im.src = b.image; im.dataset.focus = b.focus || 0.5; im.onload = function () { frame(im); }; };
        pre.onload = pre.onerror = function () { tileSwap(c, im, swap); }; pre.src = b.image;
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
      if (sc.scrollTop > 120 || sheetOn || app.querySelector('#layer .sheet,.gmo,.qwin')) return false;  // не время (текст, лист, оверлей) — отложить
      ui.styleHint = true; saveUi();
      var d = document.createElement('div'); d.className = 'toast shint'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite'); d.textContent = 'Листайте картинку, чтобы сменить стиль'; app.appendChild(d);
      setTimeout(function () { d.style.transition = 'opacity .3s'; d.style.opacity = 0; setTimeout(function () { d.remove(); }, 320); }, 3000);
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
    if (H.on('bsa.illustrations') && ill(n) && ill(n).image) h += tb('ill', 'fill', 'Иллюстрации');
    h += SOON2.slice(0, 3).map(function (x) { return '<button class="soon" data-act="toast" data-msg="' + esc(soonMsg(x[1])) + '"><i>' + I(x[0], 19) + '</i><span>' + x[1] + '</span></button>'; }).join('');
    h += '<button class="soon" data-act="ws" data-id="shop"><i>' + I('plus', 19) + '</i><span>Ещё ' + (SOON2.length - 3) + '</span></button>';
    return '<nav class="rib" aria-label="Форматы главы"><div class="tr" id="ribtr">' + h + '</div><div class="trk" id="ribth"></div></nav>';
  }
  function wireRibbon() {
    var tr = document.getElementById('ribtr'), dt = document.getElementById('ribth'); if (!tr || !dt) return;
    // точки-страницы: следят за прокруткой, клик по точке листает
    var pg = Math.max(1, Math.ceil(tr.scrollWidth / Math.max(1, tr.clientWidth - 40))), maxS = tr.scrollWidth - tr.clientWidth;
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
  /* Вкладки ленты — хроника главы: вертикальная линия с точками, превью людей, место, адрес стиха */
  function tlRow(kind, act, id, title, meta, extra) {
    return '<button class="cev ' + kind + '" data-act="' + act + '" data-id="' + esc(id) + '"><span class="n"><i></i></span><span class="x"><b>' + esc(title) + '</b><span class="m">' + esc(meta) + '</span>' + (extra || '') + '</span>' + I('right', 16, 'var(--accent)', 2) + '</button>';
  }
  function whoRow(ids, max) {
    var p = (ids || []).filter(function (x) { return x.indexOf('person:') === 0 || x.indexOf('group:') === 0; });
    return p.length ? '<span class="who"><span class="mini">' + p.slice(0, max || 4).map(function (x) { return avatarOf(x, 's22'); }).join('') + '</span><span class="nm">' + esc(p.slice(0, 3).map(function (x) { return ent(x).name; }).join(', ') + (p.length > 3 ? ' +' + (p.length - 3) : '')) + '</span></span>' : '';
  }
  function placeChip(id) { return id ? '<span class="plc" role="link" aria-label="' + esc(ent(id).name) + ': на карте" ' + (H.on('bsa.map') ? 'data-act="page" data-id="map" data-p="' : 'data-act="ent" data-id="') + esc(id) + '">' + I('pin', 13, 'currentColor', 2) + esc(ent(id).name) + '</span>' : ''; }
  function eventsTab(n) {
    var evs = chEvents(n);
    return '<div class="rail rd">' + evs.map(function (e, i) {
      return tlRow('ev', 'goverse', e.ref.split('-')[0], e.title, rangeRef(e.ref), placeChip(e.place) + whoRow(e.participants, 5));
    }).join('') + '</div>';
  }
  // План главы: события, истины и новые персонажи по порядку стихов
  var TRUTH_AT = { 'truth:love': 'JHN.3.16', 'truth:sin': 'JHN.8.34', 'truth:cross': 'JHN.19.30', 'truth:choice': 'JHN.20.31' }, FIRSTCH = null;
  function firstCh(id) {
    if (!FIRSTCH) { FIRSTCH = {}; Object.keys(MENT).forEach(function (v) { var c = chOf(v); MENT[v].forEach(function (m) { if (!(FIRSTCH[m.e] <= c)) FIRSTCH[m.e] = c; }); }); }
    return FIRSTCH[id] || 99;
  }
  function planTab(n) {
    var p = gPlan(), c = p && p.chapters[n - 1], pts = [], seen = {};
    function vn(v) { return vOf(v); }
    ((c && c.events) || []).forEach(function (e) { var v = String(e.ref).split('-')[0]; pts.push({ n: vn(v), h: tlRow('ev' + (e.state === 'done' ? ' done' : e.state === 'current' ? ' now' : ''), 'goverse', v, e.title, rangeRef(e.ref) + (e.state === 'done' ? ' · прочитано' : '')) }); });
    ((p && p.truths && p.truths.items) || []).forEach(function (t) {
      var tv = TRUTH_AT[t.id]; if (!tv || chOf(tv) !== n) return;
      pts.push({ n: vn(tv) + 0.5, h: tlRow('tr' + (t.open ? ' done' : ''), 'goverse', tv, t.open ? (t.line || 'Истина ' + t.n) : 'Истина ' + t.n + ' · откроется в тексте', rangeRef(tv)) });
    });
    chapterTabs(n).filter(function (t) { return t.id === 'people'; }).forEach(function (t) { t.items.forEach(function (it) {
      var first = it.verses.slice().sort(function (a, b) { return vn(a) - vn(b); })[0], e = ent(it.entityId), pb = personBlock(it.entityId);
      if (!first || e.type !== 'person' || firstCh(it.entityId) < n) return;
      pts.push({ n: vn(first) + 0.2, h: tlRow('pe', 'ent', it.entityId, e.name, 'Новое лицо · ' + rangeRef(first), '<span class="who"><span class="mini">' + avatarOf(it.entityId, 's22') + '</span><span class="nm">' + esc((pb && pb.subtitle) || e.short || '') + '</span></span>') });
    }); });
    pts.sort(function (a, b) { return a.n - b.n; });
    var mine = G() ? gMarks(n).filter(function (g) { return g.mark.kind === 'question' && g.mark.answered; }) : [];
    var mh = mine.length ? '<div class="myans"><h4>Мои ответы</h4>' + mine.map(function (g) { var a = g.mark.answered; return '<button data-act="goverse" data-id="' + g.verseId + '"><b>' + esc(g.mark.text) + '</b><span>' + esc(a.text || a.label || '') + ' · ' + esc(ref(g.verseId)) + '</span></button>'; }).join('') + '</div>' : '';
    return mh + '<div class="rail rd">' + (pts.length ? pts.map(function (x) { return x.h; }).join('') : '<p class="meta lmore">План этой главы появится позже</p>') + '</div><button class="link-card" style="margin:6px 18px 0;width:calc(100% - 36px);justify-content:space-between" data-act="rguide">План всей книги' + I('right', 18, 'var(--accent)', 2) + '</button>';
  }
  // Иллюстрации: стили списком — превью картинки главы в этом стиле и название
  function stylesTab(n) {
    var s = styleSet(n); if (!s || !s.list.length) return '';
    return '<div class="stl">' + s.list.map(function (x, i) {
      var on = i === s.k;
      return '<button class="sty' + (on ? ' on' : '') + '" data-act="nextstyle" data-ch="' + n + '" data-id="' + x.id + '" aria-pressed="' + on + '"><img loading="lazy" decoding="async" src="' + x.image + '" alt=""><span class="t"><b>' + esc(x.name) + '</b><span>' + (on ? 'Сейчас на обложке' : 'Показать на обложке') + '</span></span><span class="ck">' + (on ? I('check', 16, 'currentColor', 2.6) : '') + '</span></button>';
    }).join('') + '</div>';
  }

  /* Шторка «Слои»: что подключено к тексту главы */
  function openLayers() {
    var rows = LIVE2.concat([['bsa.game', 'fgame', 'Игровой режим']], H.status('bsa.keyverses').installed ? [['bsa.keyverses', 'star', 'Ключевые стихи']] : []).map(function (x) {
      var st = H.status(x[0]), f = FMT[x[0]];
      return '<button class="lrow" data-act="lswitch" data-id="' + x[0] + '"><span class="li">' + I(x[1], 20) + '</span><span class="t"><b>' + x[2] + '</b><span>' + esc(!st.enabled && st.wanted ? 'Ждёт: ' + (st.blockedBy || []).map(function (b) { return b.label; }).join(', ') : f.sub()) + '</span></span><span class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '"></span></button>';
    }).join('');
    openSheet('<div class="pad"><div><h2>Слои главы</h2><span class="meta">Форматы поверх текста. Сам текст не меняется.</span></div><div class="lrows">' + rows +
      '<button class="lrow" data-act="lmarks"><span class="li">' + I('ftext', 20) + '</span><span class="t"><b>Разметка в тексте</b><span>Подчёркивания и значки на поле</span></span><span class="switch' + (ui.marks ? ' on' : '') + '" role="switch" aria-checked="' + ui.marks + '"></span></button></div>' +
      '<button class="link-card" style="justify-content:space-between" data-act="meet">Материал к встрече' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="link-card" style="justify-content:space-between" data-act="aa">Размер текста и тема' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="link-card" style="justify-content:space-between" data-act="ws" data-id="shop">Ещё ' + SOON2.length + ' форматов в Мастерской' + I('right', 18, 'var(--accent)', 2) + '</button></div>', { label: 'Слои' });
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
    return 'Ин ' + n + ' — материал к встрече\n\nО главе\n' + d.m.sum + '\n\nВопросы\n' + d.m.q.map(function (q, i) { return (i + 1) + '. ' + q; }).join('\n') +
      '\n\nКлючевые стихи\n' + d.vs.map(function (v) { return v.r + ' — «' + v.t + '»\n' + v.why; }).join('\n') + '\n\nИсточники\n' + (d.ev.length ? d.ev.map(function (e) { return e.ref + ' — ' + e.t; }) : d.src.map(function (s) { return s.r; })).join('\n') +
      '\n\n(Черновик редакции BSA — требует проверки служителем)';
  }
  var meetCur = 0, meetBack = null;
  function meetBtn(n) { return (window.BSA_MEETING || {})['JHN.' + n] ? '<button class="link-card" style="justify-content:space-between;margin:0 16px 14px;width:auto" data-act="meet" data-ch="' + n + '"><span class="t"><b>Материал к встрече</b><span class="s">Вопросы и ключевые стихи для группы</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>' : ''; }
  function openMeeting(n, y) {
    n = n || ui.ch; var d = meetData(n), h; meetCur = n;
    if (!d) { toast('Материал к этой главе ещё готовится'); return; }
    function go(x) { return '<button class="link-card" data-act="mgo" data-id="' + x.id + '"><span class="t"><b>' + esc(x.r) + '</b></span>' + I('right', 16, 'var(--accent)', 2) + '</button>'; }
    function nb(k, l) { return meetData(k) ? '<button class="btn ghost" data-act="mnav" data-ch="' + k + '" style="flex:1">' + l + '</button>' : '<span style="flex:1"></span>'; }
    h = '<div class="pad"><div class="mtbar" style="position:static;padding:0">' + nb(n - 1, '‹ Ин ' + (n - 1)) + nb(n + 1, 'Ин ' + (n + 1) + ' ›') + '</div><div><h2>Ин ' + n + ' — материал к встрече</h2><span class="meta">Черновик редакции BSA — требует проверки служителем</span></div>' +
      '<div class="sh3" style="margin:0"><b>О главе</b></div><p style="margin:0;font:400 15px/1.5 var(--f);color:var(--ink)">' + esc(d.m.sum) + '</p>' +
      (d.m.note ? '<p class="meta">' + esc(d.m.note) + '</p>' : '') +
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
      '<button class="lrow" data-act="fmtopen" data-id="bsa.game"><span class="li">' + I('fgame', 20) + '</span><span class="t"><b>Заместитель Пилата</b><span>' + (gs.enabled ? 'Игровой режим · 16+' : 'Формат выключен') + '</span></span>' + I(gs.enabled ? 'right' : 'lock', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Квиз для группы')) + '"><span class="li">' + I('fquiz', 20) + '</span><span class="t"><b>Квиз для группы</b><span>Идея · скоро</span></span></button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Запомнить стих')) + '"><span class="li">' + I('fmem', 20) + '</span><span class="t"><b>Запомнить стих</b><span>Идея · скоро</span></span></button></div></div>', { label: 'Игры' });
  }

