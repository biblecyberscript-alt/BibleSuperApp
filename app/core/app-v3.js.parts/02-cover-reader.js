  /* ---------- Обложка главы (она же «дверь» следующей главы) ---------- */
  function tintVars(n) { var t = TINT[n] || TINT[1]; return '--tint:' + t[0] + ';--tint-hi:' + t[1]; }  // оттенок главы: переход обложки в страницу
  function coverHtml(n, mode) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, tabs = chapterTabs(n);
    var cls = mode === 'home' ? 'cover home-cover' : 'cover rc';
    var h = '<section class="' + cls + (img ? '' : ' typo') + '" aria-label="Обложка главы ' + n + '"' + (mode === 'home' ? '' : ' style="' + tintVars(n) + '"') + '>';
    if (img) h += '<img class="ill" src="' + img + '" alt="Иллюстрация к главе ' + n + '" data-act="viewer" tabindex="0" data-focus="' + (b.focus || 0.5) + '" data-t="' + (mode === 'home' ? 0.26 : 0.43) + '">';
    if (mode !== 'home') h += '<canvas class="air" aria-hidden="true"></canvas>';
    h += '<div class="shade"></div>';
    if (mode === 'home') {
      h += '<div class="top"><img src="assets/brand/logo.webp" alt="Bible Super App" style="height:28px"><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 19, 'currentColor', 2) + '</button></div>';
      var bm = ui.bm || { ch: n, v: 1 }, total = CH[n].verses.length, left = Math.max(1, Math.round(words(n) * (1 - (bm.v - 1) / total) / 170));
      h += '<div class="id"><div class="num">' + n + '</div><div><div class="book">Евангелие<br>от Иоанна</div><div class="meta">' + (bm.v > 1 ? 'Закладка ' + n + ':' + bm.v + ' · ещё ' + left + ' мин' : chMeta(n)) + '</div></div></div>';
      h += '<div class="prog"><i style="width:' + Math.round(100 * (bm.v - 1) / total) + '%"></i></div>';
      h += '<button class="btn go" data-act="continue">' + (bm.v > 1 || H.readCount() ? 'Продолжить' : 'Начать') + I('arrow', 18, 'currentColor', 2.4) + '</button>';
      return h + '</section>';
    }
    var sts = img ? styleSet(n) : null, on = OFFICIAL.concat('bsa.keyverses').filter(function (f) { return H.on(f); }).length;
    h += '<div class="top3">' + libBtn() + (sts && sts.list.length > 1 ? styleBtn(n, b, sts) : '<span></span>') + '<div class="rbt"><button class="glass" data-act="layers" aria-label="Слои: включено ' + on + '">' + I('layers', 17, 'currentColor', 1.9) + '<em>' + on + '</em></button>' + marksBtn() + '</div></div>';
    return h + (img ? '<span class="vexp" aria-hidden="true">' + I('expand', 15, 'currentColor', 2) + '</span>' : '') + '</section>';
  }

  /* Оттенок и частицы живого слоя у каждой главы: [тёмный, светлый, слой, частиц, цвет частиц] */
  var TINT = {
    1: ['#1E4750', '#BFE6DF', 'motes', 22, '255,226,170'], 2: ['#3C4A22', '#DDE9B8', 'embers', 18, '255,190,110'],
    3: ['#1F2C5A', '#C3CCFF', 'stars', 34, '214,224,255'], 4: ['#5A3D1C', '#F6DCA6', 'dust', 30, '255,232,190'],
    5: ['#14505A', '#B5ECE6', 'ripple', 6, '205,250,244'], 6: ['#0F3458', '#B4DAF5', 'spray', 36, '214,238,255'],
    7: ['#593621', '#F7CFAE', 'ripple', 5, '255,230,205'], 8: ['#4A343A', '#EFCFD2', 'embers', 14, '255,214,170'],
    9: ['#125358', '#BDF0E4', 'motes', 24, '220,255,240'], 10: ['#2F4A2C', '#CFE8B8', 'dust', 24, '230,245,200'],
    11: ['#4A4636', '#E8E0C2', 'motes', 14, '255,240,205'], 12: ['#23502F', '#C8EDB4', 'leaves', 9, '176,214,120'],
    13: ['#5A3318', '#FFD3A0', 'embers', 14, '255,196,120'], 14: ['#59281F', '#FFC6AE', 'embers', 14, '255,184,128'],
    15: ['#4A5220', '#E3EFA6', 'leaves', 9, '196,220,110'], 16: ['#46304E', '#E6CDEF', 'motes', 18, '236,214,255'],
    17: ['#1B2760', '#C0C8FF', 'stars', 38, '220,228,255'], 18: ['#4E2A1E', '#FFBE94', 'embers', 20, '255,160,90'],
    19: ['#2C3644', '#CBD6E4', 'dust', 10, '205,215,228'], 20: ['#3D2F5E', '#DCCBFF', 'motes', 20, '255,214,232'],
    21: ['#24476A', '#F8D5C4', 'ripple', 6, '255,222,200']
  };
  /* ---------- Живой слой обложки: один маленький холст (половина размера), 30 кадров/с, до 40 частиц ---------- */
  var air = null;
  function airStop() { if (air) { clearTimeout(air.t); cancelAnimationFrame(air.r); air = null; } }
  function airStart(cv, n) {
    airStop();
    if (!cv || reduced()) return;
    var w = Math.round(cv.clientWidth / 2), h = Math.round(cv.clientHeight / 2), cx = w && h ? cv.getContext('2d') : null;
    if (!cx) return;
    cv.width = w; cv.height = h;
    var t = TINT[n] || TINT[1], kind = t[2], col = t[4];
    var dot = document.createElement('canvas'); dot.width = dot.height = 16;
    var dx = dot.getContext('2d'), gr = dx.createRadialGradient(8, 8, 0, 8, 8, 8);
    gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(.35, 'rgba(' + col + ',.7)'); gr.addColorStop(1, 'rgba(' + col + ',0)');
    dx.fillStyle = gr; dx.fillRect(0, 0, 16, 16);
    function rnd(a, b) { return a + Math.random() * (b - a); }
    var list = [];
    for (var i = 0; i < t[3]; i++) list.push({ x: Math.random(), y: Math.random(), s: Math.random(), p: rnd(0, 6.28) });
    function sprite(x, y, r, a) { cx.globalAlpha = a; cx.drawImage(dot, x - r, y - r, r * 2, r * 2); }
    function draw(dt, time) {
      cx.clearRect(0, 0, w, h);
      list.forEach(function (p) {
        var x, y, k;
        if (kind === 'stars') {                       // небо: мерцание и еле заметный ветер
          p.x = (p.x + dt * .004) % 1;
          sprite(p.x * w, (.03 + p.y * .34) * h, 1 + p.s * 1.3, .18 + .4 * Math.pow(.5 + .5 * Math.sin(time * (.6 + p.s) + p.p), 3));
        } else if (kind === 'dust') {                 // зной и пыль: медленный снос вбок
          p.x = (p.x + dt * (.012 + p.s * .02)) % 1;
          sprite(p.x * w, (.26 + p.y * .48) * h + Math.sin(time * .7 + p.p) * 4, 1 + p.s * 1.6, .12 + .2 * Math.abs(Math.sin(time * .4 + p.p)));
        } else if (kind === 'motes') {                // свет: пылинки поднимаются
          p.y -= dt * (.008 + p.s * .014); if (p.y < 0) p.y = 1;
          sprite(p.x * w + Math.sin(time * .5 + p.p) * 6, (.12 + p.y * .72) * h, 1.2 + p.s * 2, .34 * Math.sin(Math.min(1, p.y) * Math.PI));
        } else if (kind === 'embers') {               // лампы и факелы: тёплые искры с дрожанием
          p.y -= dt * (.02 + p.s * .03); if (p.y < 0) { p.y = 1; p.x = Math.random(); }
          sprite(p.x * w + Math.sin(time * 1.3 + p.p) * 4, (.3 + p.y * .48) * h, 1 + p.s * 1.4, (.2 + .3 * Math.abs(Math.sin(time * 3 + p.p))) * p.y);
        } else if (kind === 'spray') {                // море: брызги по дуге
          k = (p.y + time * (.16 + p.s * .18)) % 1;
          x = (p.x + k * .12) % 1; y = .66 - Math.sin(k * Math.PI) * (.06 + p.s * .1);
          sprite(x * w, y * h + (p.x - .5) * h * .18, .8 + p.s * 1.4, .42 * Math.sin(k * Math.PI));
        } else if (kind === 'leaves') {               // листья: редкое кружение вниз
          p.y += dt * (.022 + p.s * .02); if (p.y > 1) { p.y = 0; p.x = Math.random(); }
          x = p.x * w + Math.sin(time * .8 + p.p) * 12; y = p.y * h * .82;
          cx.globalAlpha = .42 * Math.sin(p.y * Math.PI); cx.fillStyle = 'rgb(' + col + ')';
          cx.save(); cx.translate(x, y); cx.rotate(Math.sin(time * .9 + p.p) + p.p); cx.beginPath(); cx.ellipse(0, 0, 3.4 + p.s * 1.6, 1.3, 0, 0, 6.29); cx.fill(); cx.restore();
        } else {                                      // ripple: круги на воде
          k = (p.s + time * .11) % 1;
          cx.globalAlpha = .3 * (1 - k) * Math.min(1, k * 6); cx.strokeStyle = 'rgb(' + col + ')'; cx.lineWidth = 1;
          cx.beginPath(); cx.ellipse((.12 + p.x * .76) * w, (.56 + p.y * .16) * h, 2 + k * 26, .8 + k * 7, 0, 0, 6.29); cx.stroke();
        }
      });
      cx.globalAlpha = 1;
    }
    var S = air = { t: 0, r: 0 }, last = performance.now();
    function tick(now) {
      if (air !== S) return;
      if (!cv.isConnected) { air = null; return; }
      var sc = cv.closest('.scroll');
      // не видно или не до того: лист, полная иллюстрация, вкладка скрыта, обложка прокручена — холст спит
      if (document.hidden || viewer || sheetOn || (sc && sc.scrollTop > cv.clientHeight - 80)) {
        S.t = setTimeout(function () { last = performance.now(); S.r = requestAnimationFrame(tick); }, 400); return;
      }
      if (now - last >= 32) { var dt = Math.min(64, now - last) / 1000; last = now; draw(dt, now / 1000); }
      S.r = requestAnimationFrame(tick);
    }
    draw(0, last / 1000);
    // первые полсекунды — переход: частицы стоят и не отнимают кадры у движения
    S.t = setTimeout(function () { if (air !== S) return; last = performance.now(); S.r = requestAnimationFrame(tick); }, 620);
  }
  // Первое появление главы: картинка чуть «садится» на место (≤700 мс)
  var revealed = 0;
  function revealCover(n) {
    if (revealed === n) return;
    revealed = n;
    var c = app.querySelector(':scope > .screen .cover.rc'), sc = document.getElementById('rscroll'), im = c && c.querySelector('img.ill');
    if (!im || !im.animate || reduced() || (sc && sc.scrollTop > 200)) return;
    im.animate([{ scale: '1.07' }, { scale: '1' }], { duration: 700, easing: EASE_IN, fill: 'backwards' });
  }

  /* ---------- Читалка ---------- */
  // Разметка вкл/выкл: одна кнопка и в обложке, и в шапке при прокрутке (шрифт и тема — в «Слоях»)
  function libBtn() { return '<div class="rbt" style="justify-self:start"><button class="glass" data-act="chpick" aria-label="Библия: книги и главы">' + I('book', 19, 'currentColor', 1.9) + '</button><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 18, 'currentColor', 2) + '</button></div>'; }
  function marksBtn() { return '<button class="glass mk' + (ui.marks ? '' : ' off') + '" data-act="marks2" aria-pressed="' + ui.marks + '" aria-label="Разметка в тексте: ' + (ui.marks ? 'включена' : 'выключена') + '">' + I(ui.marks ? 'eye' : 'eyeoff', 18, 'currentColor', 2) + '</button>'; }
  function renderReader() {
    var n = ui.ch, h = '<div class="screen reading" style="' + tintVars(n) + '"><div class="sticky" id="sticky"><div class="in">' + libBtn() + '<div class="capsule"><button data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' disabled' : '') + ' aria-label="Предыдущая глава">' + I('left', 17, 'currentColor', 2) + '</button><button data-act="chpick">Иоанн ' + n + '</button><button data-act="read" data-ch="' + (n + 1) + '"' + (n === LAST ? ' disabled' : '') + ' aria-label="Следующая глава">' + I('right', 17, 'currentColor', 2) + '</button></div>' + marksBtn() + '</div><i class="bar" id="rbar"></i></div><div class="scroll" id="rscroll">';
    h += coverHtml(n) + ribbon(n) + chHead(n);
    if (ui.chTab === 'events') h += eventsTab(n);
    else if (ui.chTab === 'plan') h += planTab(n);
    else if (ui.chTab === 'ill') h += stylesTab(n);
    else if (ui.chTab !== 'text') h += entityTab(n, ui.chTab);
    else h += '<article class="scr' + (ui.marks ? '' : ' clean') + '" id="scr" aria-label="Текст главы">' + CH[n].verses.map(function (v) { return verseRow(v); }).join('') + '</article>' + chapterEnd(n);
    return h + '<div class="pad-nav"></div></div>' + (G() && ui.marks && ui.chTab === 'text' ? gChipHtml(n) : '') + '</div>';
  }
  var TYPES = [];
  function verseRow(v) {
    var gm = '<span class="gap"></span>';
    if (ui.marks) {
      var gg = G() ? gGutter(v) : '', q = null;
      var r = H.on('bsa.map') ? (ROUTES[v.id] || [])[0] : null;
      if (gg) gm = gg;
      else if (q) { var done = H.isOpen('fact', q.mark.id); gm = '<button class="gm' + (done ? ' done' : ' new') + '" data-act="ask" data-id="' + esc(q.mark.id) + '" data-v="' + v.id + '" aria-label="Вопрос к стиху">' + I(done ? 'qok' : 'q', 19) + '</button>'; }
      else if (r) gm = '<button class="gm route" data-act="route" data-id="' + esc(r.id) + '" aria-label="Маршрут">' + I('route', 18) + '</button>';
    }
    var kv = ui.marks && H.on('bsa.keyverses') ? H.zone('reader.verse', { verseId: v.id }).filter(function (x) { return x.formatId === 'bsa.keyverses'; })[0] : null;
    return (v.id === 'JHN.7.53' ? '<p class="plnote vnote">В древнейших рукописях отрывка Ин 7:53–8:11 нет; в Синодальном переводе он есть.</p>' : '') + '<div class="v' + (kv ? ' kv' : '') + '" data-vid="' + v.id + '">' + (kv ? '<button class="kvl" data-act="kv" data-v="' + v.id + '" aria-expanded="false">' + esc(kv.mark.label) + '</button>' : '') + '<p><sup>' + vOf(v.id) + '</sup>' + verseText(v) + '</p>' + gm + (kv ? '<span class="kvw">' + esc(kv.mark.why) + '<em>Черновик редакции BSA — требует проверки служителем</em></span>' : '') + '</div>';
  }
  function verseText(v, phrase) {
    var t = v.t, marks = [];
    if (ui.marks) (MENT[v.id] || []).forEach(function (m) { var tp = ent(m.e).type; if (TYPES.indexOf(tp) >= 0) marks.push({ s: m.s, e: m.s + m.l, open: '<span class="e ' + tp + '" data-act="ent" data-id="' + esc(m.e) + '">', close: '</span>' }); });
    if (phrase) { var i = t.indexOf(phrase); if (i >= 0) { marks = marks.filter(function (m) { return m.e <= i || m.s >= i + phrase.length; }); marks.push({ s: i, e: i + phrase.length, open: '<mark class="ask">', close: '</mark>' }); } }
    marks.sort(function (a, b) { return a.s - b.s; });
    var out = '', pos = 0;
    marks.forEach(function (m) { if (m.s < pos) return; out += esc(t.slice(pos, m.s)) + m.open + esc(t.slice(m.s, m.e)) + m.close; pos = m.e; });
    return out + esc(t.slice(pos));
  }
  /* ---------- Подсветка стиха под окном: слова закрашиваются слева направо, при закрытии плавно гаснут ---------- */
  function litWrap(vid, phrase) {  // phrase — нужные слова; нет такой фразы — весь стих
    var p = app.querySelector('.v[data-vid="' + vid + '"] > p'), v = VERSE[vid]; if (!p || !v) return;
    var h = phrase && v.t.indexOf(phrase) >= 0 ? verseText(v, phrase) : '<mark class="ask">' + verseText(v) + '</mark>';
    p.innerHTML = '<sup>' + vOf(vid) + '</sup>' + h.replace('<mark class="ask">', '<mark class="ask g">');
  }
  function unlit(instant, only) {
    (only || app).querySelectorAll('mark.g:not(.off),.e.lit:not(.off)').forEach(function (m) {
      var v = m.closest('.v'); if (!v) return;
      function back() { if (m.isConnected) v.querySelector('p').innerHTML = '<sup>' + vOf(v.dataset.vid) + '</sup>' + verseText(VERSE[v.dataset.vid]); }
      if (instant || reduced()) back(); else { m.classList.add('off'); setTimeout(back, 340); }
    });
  }
  // Стих целиком в видимой части: ниже шапки и выше того, что выехало снизу (overlayTop — от верха прокрутки)
  function showVerseAbove(row, overlayTop) {
    var sc = document.getElementById('rscroll'); if (!sc || !row) return 0;
    var rt = row.getBoundingClientRect().top - sc.getBoundingClientRect().top, hb = row.offsetHeight, top = 104, vis = overlayTop - 12;
    if (rt >= top && rt + hb <= vis) return rt;
    var want = Math.max(top, Math.min(rt, vis - hb)), to = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, sc.scrollTop + rt - want));
    want = rt + sc.scrollTop - to;
    ui.gJump = Date.now() + 1500;  // сдвиг ради окна — не чтение
    sc.scrollTo({ top: to, behavior: reduced() ? 'auto' : 'smooth' });
    return want;
  }
  // Ключевой стих: пометка раскрывается под стихом, слова подсвечиваются, ярлык горит
  function kvToggle(bt) {
    var row = bt.closest('.v'); if (!row) return;
    var w = row.querySelector('.kvw'), open = bt.getAttribute('aria-expanded') !== 'true';
    bt.setAttribute('aria-expanded', open); bt.classList.toggle('on', open);
    if (w.getAnimations) w.getAnimations().forEach(function (a) { a.cancel(); });
    var chip = document.getElementById('gchip'); if (chip) chip.classList.toggle('under', open);  // плашка шага не закрывает пометку
    if (open) {
      app.querySelectorAll('.gbub,.shint').forEach(function (x) { x.remove(); });
      row.classList.add('kvo'); litWrap(row.dataset.vid);
      if (w.animate && !reduced()) w.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 80, easing: EASE_IN, fill: 'backwards' });
      var sc = document.getElementById('rscroll'); if (sc) showVerseAbove(row, sc.clientHeight - 90);
    } else {
      unlit(false, row);
      if (!w.animate || reduced()) row.classList.remove('kvo');
      else w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'linear' }).onfinish = function () { row.classList.remove('kvo'); };
    }
  }
  function entityTab(n, tabId) {
    var t = chapterTabs(n).filter(function (x) { return x.id === tabId; })[0]; if (!t) return '';
    function first(it) { return it.verses.slice().sort(function (a, b) { return vOf(a) - vOf(b); })[0]; }
    var items = t.items.slice().sort(function (a, b) { return vOf(first(a)) - vOf(first(b)); });  // по порядку появления в тексте
    return '<div class="rail rd">' + items.map(function (it) {
      var e = ent(it.entityId), p = e.type === 'person' ? personBlock(it.entityId) : null, c = it.verses.length;
      return '<button class="cev ent ' + e.type + '" data-act="ent" data-id="' + esc(it.entityId) + '"><span class="n"><i></i></span><span class="x"><span class="hd">' + avatarOf(it.entityId, 's40') + '<span class="t"><b>' + esc(e.name) + '</b><span class="m">' + esc((p && p.subtitle) || e.short || '') + '</span></span></span><span class="vs">' + esc(rangeRef(first(it))) + (c > 1 ? ' · ещё ' + (c - 1) : '') + '</span></span>' + I('right', 16, 'var(--accent)', 2) + '</button>';
    }).join('') + '</div>';
  }
  function pathDots(cur, all) { var s = ''; for (var i = 1; i <= LAST; i++) s += '<i class="' + (all || (i < cur && H.isRead(i)) ? 'done' : i === cur ? 'now' : H.isRead(i) ? 'done' : '') + '"></i>'; return '<div class="path" aria-label="Путь по книге: прочитано ' + H.readCount() + ' из ' + LAST + '">' + s + '</div>'; }
  function chapterEnd(n) {
    var f = H.on('bsa.research') ? (H.zone('chapter.footer', { chapterId: 'JHN.' + n }).filter(function (x) { return (x.block || {}).type === 'factsSummary'; })[0] || {}).block : null;
    var line = (f && f.total ? f.open + ' ' + plural(f.open, 'факт', 'факта', 'фактов') + ' из ' + f.total + ' · ' : '') + '★ ' + H.sparks();
    var h = '<div class="cut">· · ·</div>' + meetBtn(n);
    if (n === LAST) {
      h += '<section class="end"><div class="ok" style="width:52px;height:52px;border-radius:26px;background:var(--lime);color:var(--ground)">' + I('check', 24, 'currentColor', 2.6) + '</div><h2 style="font-size:26px;text-transform:uppercase">' + (H.readCount() === LAST ? 'Евангелие от Иоанна<br>пройдено' : 'Конец<br>Евангелия') + '</h2><p>' + H.readCount() + ' из ' + LAST + ' · ' + line + '</p>' + pathDots(n, H.readCount() === LAST) + '</section>';
      if (G()) h += '<div class="gend gend-last">' + gFindSlot(n) + '</div>';
      var gs = H.status('bsa.game');
      h += '<button class="card" style="margin-top:24px" data-act="page" data-id="game"><span class="thumb" style="background:rgba(184,224,38,.14)">' + I('game', 26, 'var(--lime)') + '</span><span class="t"><span class="mono" style="color:var(--lime)">' + (gs.enabled ? 'Открыто' : 'Игра') + '</span><b style="font:700 17px var(--f)">Заместитель Пилата</b><span class="meta">Решения и их последствия по событиям Евангелия</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>';
      h += '<div class="door" style="height:auto;background:none;margin-top:8px"><div class="row" style="position:static"><button data-act="read" data-ch="' + (n - 1) + '">' + I('left', 18, 'currentColor', 2) + 'Глава ' + (n - 1) + '</button><button class="mid" data-act="chpick">Евангелие от Иоанна' + I('down', 15, 'currentColor', 2.2) + '</button><span></span></div></div>';
      return h;
    }
    var ge = G() ? gEnd(n) : '';
    if (ge) h += ge + '<div id="jend"></div>'; else h += '<section class="end" id="end"><div class="ok">' + I('check', 20, 'currentColor', 2.4) + '</div><h2>' + (H.isRead(n) ? 'Глава ' + n + ' прочитана' : 'Конец главы ' + n) + '</h2><p>' + line + '</p>' + pathDots(n) + '</section><div id="jend"></div>';
    var m = n + 1, b = H.on('bsa.illustrations') ? ill(m) : null, img = b && b.image;
    h += '<section class="door' + (img ? '' : ' typo') + '" id="door" aria-label="Следующая глава" style="' + tintVars(m) + '">' + (img ? '<img loading="lazy" decoding="async" src="' + img + '" alt="" data-focus="' + (b.focus || 0.5) + '" data-t="0.43">' : '') + '<div class="shade"' + (img ? '' : ' style="display:none"') + '></div>' +
      '<div class="row"><button data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' style="visibility:hidden"' : '') + '>' + I('left', 18, 'currentColor', 2) + 'Глава ' + (n - 1) + '</button><button class="mid" data-act="chpick">Евангелие от Иоанна' + I('down', 15, 'currentColor', 2.2) + '</button><button class="r" data-act="read" data-ch="' + m + '">Глава ' + m + I('right', 18, 'currentColor', 2) + '</button></div>' +
      '<p class="first"><span class="mono">Далее</span>«' + esc(CH[m].verses[0].t) + '»</p>' +
      '<div class="id"><div class="num">' + m + '</div><div><div class="book">Евангелие<br>от Иоанна</div><div class="meta">' + chMeta(m) + '</div></div></div>' +
      '<button class="btn go" data-act="door" data-ch="' + m + '">Читать главу ' + m + I('arrow', 18, 'currentColor', 2.4) + '</button></section>';
    return h;
  }
  // Бюст/карта в шапке всплывают, когда загрузились; до этого — тихий знак BSA
  var SEEN = {};
  function revealImgs(root) {
    var t0 = performance.now();
    (root || app).querySelectorAll('img.bust, img.flat').forEach(function (im) {
      // знак BSA держится хотя бы 0,35 с, потом поворачивается и растворяется, а из него проявляется картинка
      // уже показанная картинка открывается сразу, без анимации
      if (SEEN[im.src] && im.complete && im.naturalWidth) { im.parentNode.classList.add('ld', 'seen'); im.classList.add('ld', 'seen'); return; }
      function on() { SEEN[im.src] = 1; setTimeout(function () { im.parentNode.classList.add('ld'); im.classList.add('ld'); }, Math.max(0, 350 - (performance.now() - t0))); }
      if (im.complete && im.naturalWidth) on(); else im.addEventListener('load', on, { once: true });
    });
  }
  // Заранее подгрузить портреты и карты людей и мест главы, чтобы шторки открывались с картинкой,
  // и обложки соседних глав — распакованными, чтобы переход не начинался с пустой рамки
  var warmed = [], preloadT = 0;
  function warmImg(src) {
    if (warmed.some(function (x) { return x.getAttribute('src') === src; })) return;
    var im = new Image(); im.src = src; if (im.decode) im.decode().catch(function () {});
    warmed.push(im); if (warmed.length > 6) warmed.shift();
  }
  function preloadChapter(n) {
    clearTimeout(preloadT);
    preloadT = setTimeout(function () {
      [n + 1, n - 1].forEach(function (m) { var b = m >= 1 && m <= LAST && H.on('bsa.illustrations') ? ill(m) : null; if (b && b.image) warmImg(b.image); });
      chapterTabs(n).forEach(function (t) { t.items.forEach(function (it) {
        var b = ent(it.entityId).type === 'person' ? personBlock(it.entityId) : placeBlock(it.entityId), src = b && (fl(b.flat) || b.image);
        if (src) new Image().src = src;
      }); });
    }, 700);
  }
  function afterReader() {
    preloadChapter(ui.ch); wireRibbon();
    var sc = document.getElementById('rscroll'); if (!sc) return;
    var st = document.getElementById('sticky'), bar = document.getElementById('rbar'), cbar = document.getElementById('cbar'), n = ui.ch;
    var marked = H.isRead(n);
    // глубина обложки: картинка и частицы едут медленнее страницы (только transform, по кадру)
    var cim = sc.querySelector('.cover.rc > img.ill'), cv = sc.querySelector('.cover.rc > canvas.air'), raf = 0, was = 0;
    function depth() {
      raf = 0; var y = Math.min(560, Math.max(0, sc.scrollTop)); if (y === was) return; was = y;
      var t = y ? 'translate3d(0,' + (y * 0.3).toFixed(1) + 'px,0)' : '';
      if (cim) cim.style.transform = t; if (cv) cv.style.transform = t;
    }
    if (!reduced() && cim) { sc.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(depth); }, { passive: true }); depth(); }
    airStart(cv, n); revealCover(n);
    sc.addEventListener('scroll', function () {
      st.classList.toggle('show', sc.scrollTop > 550);
      if (later) { sc._y = sc.scrollTop; return; }
      var end = document.getElementById('end'), lim = end ? end.offsetTop - sc.clientHeight * 0.6 : sc.scrollHeight;
      var p = Math.max(0, Math.min(1, sc.scrollTop / Math.max(1, lim)));
      if (bar) bar.style.width = (p * 100) + '%';
      if (cbar) cbar.style.transform = 'scaleX(' + p + ')';
      // нижнее меню: прячется при чтении вниз, возвращается при прокрутке вверх, у конца главы и у обложки
      var nav = document.getElementById('nav'), dy = sc.scrollTop - (sc._y || 0);
      if (nav && Date.now() < navCalm) { sc._y = sc.scrollTop; nav.classList.remove('hide'); dy = 0; }
      if (nav && Math.abs(dy) > 6) { nav.classList.toggle('hide', dy > 0 && sc.scrollTop > 400 && !(end && sc.scrollTop + sc.clientHeight > end.offsetTop - 80)); sc._y = sc.scrollTop; navBack(); }
      if (nav && end && sc.scrollTop + sc.clientHeight > end.offsetTop - 80) nav.classList.remove('hide');
      if (ui.chTab === 'text') trackBookmark(sc);
      if (!marked && end && sc.scrollTop + sc.clientHeight > end.offsetTop + 60) { marked = true; BSA.progress.markRead('JHN.' + n); gNoteChapter(n); delete ui.pos[n]; saveUi(); document.querySelectorAll('.gcn,.gpl,.gcnt').forEach(function (x) { x.textContent = gCnt(); }); var hh = end.querySelector('h2'); if (hh) hh.textContent = hh.dataset.done || ('Глава ' + n + ' прочитана'); var gok = end.querySelector('.ok'); if (gok) gok.classList.add('on'); gReset();
 }
    }, { passive: true });
  }
  // нижнее меню вернуть, когда прокрутка остановилась
  var navT = null;
  function navBack() { clearTimeout(navT); navT = setTimeout(function () { var n = document.getElementById('nav'); if (n) n.classList.remove('hide'); }, 700); }
  /* Системная «Назад»: записи истории = глубина экранов (страницы стека, шторка, читалка из другой вкладки); состояние — источник правды, render() записей не плодит */
  var hN = 0, hT = null, hBusy = false, sheetOn = false, tabBack = null, jumpBack = null;
  try { history.replaceState({ bsa: 0 }, ''); } catch (e) {}
  function hSync() { clearTimeout(hT); hT = setTimeout(hDo, 40); }
  function hDo() {
    if (hBusy) return;
    var want = ui.stack.length + (sheetOn ? 1 : 0) + (tabBack ? 1 : 0) + (jumpBack ? 1 : 0) + (viewer && !viewer.closing ? 1 : 0);
    try {
      if (want > hN) { while (hN < want) history.pushState({ bsa: ++hN }, ''); }
      else if (want < hN) { var k = hN - want; hN = want; history.go(-k); }
    } catch (e) { hN = want; }
  }
  window.addEventListener('popstate', function (e) {
    var to = (e.state && e.state.bsa) || 0;
    if (to === hN) return;
    if (to > hN) { hN = to; hSync(); return; }
    hN = to; hBusy = true;
    try {
      var vw = viewer && !viewer.closing ? 1 : 0;
      var want = ui.stack.length + (sheetOn ? 1 : 0) + (tabBack ? 1 : 0) + (jumpBack ? 1 : 0) + vw, jb = null, re = null;
      if (vw && want > to) { closeViewer(); if (--want <= to) return; }  // «Назад» из открытой иллюстрации — без перерисовки
      for (; want > to; want--) {
        re = null;
        if (sheetOn) { closeSheet(true); }
        else if (ui.stack.length) re = ui.stack.pop().reSheet || null;
        else if (jumpBack) { jb = jumpBack; jumpBack = null; ui.ch = jb.ch; ui.chTab = 'text'; ui.noAnc = true; saveUi(); }
        else if (tabBack) { ui.tab = tabBack; tabBack = null; saveUi(); }
      }
      if (jb) scrollMem['bible:' + jb.ch + ':text'] = jb.y;
      render();
      if (jb) { var rs = document.getElementById('rscroll'); if (rs) rs.scrollTop = jb.y; }
      if (re) re();  // страница была открыта из шторки — вернуть шторку
    } finally { hBusy = false; hSync(); }
  });
  var bmT = null;
  function trackBookmark(sc) {
    clearTimeout(bmT); bmT = setTimeout(function () {
      if (sc.scrollTop < 300) return;  // у обложки закладку не двигаем: пролистал вверх, чтобы нажать «Слои» — не значит «начать заново»
      var vs = sc.querySelectorAll('.v'), top = sc.getBoundingClientRect().top + 120;
      top -= 20; // стих, который «Продолжить» ставит с отступом 130 px, должен остаться тем же
      for (var i = 0; i < vs.length; i++) { if (vs[i].getBoundingClientRect().top >= top) {
        var tv = vOf(vs[i].dataset.vid);
        if (ui.eng !== ui.ch && ui.refNav && Date.now() > (ui.gJump || 0) && tv >= ui.engV0 + 3) engage(ui.ch); // сам прокрутил справочную главу на 3+ стиха — это чтение
        if (ui.eng === ui.ch) { ui.bm = { ch: ui.ch, v: tv }; ui.pos[ui.ch] = tv; saveUi(); }
        return; } }
    }, 250);
  }
  // Закладку двигает только настоящее чтение: «Продолжить»/холодный запуск — сразу, любой другой вход в главу (справочные переходы, поиск, ссылки) — после 20 с на тексте этой главы
  var engT = null;
  function engage(n) { ui.eng = n; ui.refNav = false; var c = document.getElementById('bmchip'); if (c) c.remove(); var sc = document.getElementById('rscroll'); if (sc) trackBookmark(sc); }
  function engageLater(n, vid) { ui.eng = null; ui.refNav = true; ui.engV0 = vid ? vOf(vid) : 1; clearTimeout(engT); engT = setTimeout(function () { if (ui.tab === 'bible' && ui.ch === n && !ui.stack.length && ui.chTab === 'text') engage(n); }, 20000); }
  // Чип «↩ Вернуться к Ин 13:18»: пока после справочного перехода закладка не сдвинулась, один тап возвращает к чтению
  function bmChip() {
    var o = document.getElementById('bmchip'); if (o) o.remove();
    var b = ui.bm, scr = app.querySelector('.screen');
    if (!scr || ui.tab !== 'bible' || ui.chTab !== 'text' || ui.eng === ui.ch || !ui.refNav || !b || !(b.v > 1 || b.ch > 1)) return;
    var d = document.createElement('button'); d.id = 'bmchip'; d.className = 'bmchip'; d.setAttribute('data-act', 'bmback');
    d.innerHTML = I('left', 18, 'currentColor', 2.4) + '<span>Вернуться к ' + esc(ref('JHN.' + b.ch + '.' + b.v)) + '</span>'; scr.appendChild(d);
  }
  // Чип «К материалу»: после перехода к стиху из «Материала к встрече» возвращает в лист с той же прокруткой
  function mtChip() {
    var o = document.getElementById('mtchip'); if (o) o.remove();
    var scr = app.querySelector('.screen');
    if (!meetBack || !scr || ui.tab !== 'bible' || ui.chTab !== 'text' || ui.ch !== meetBack.n) return;
    var d = document.createElement('button'); d.id = 'mtchip'; d.className = 'bmchip mtchip'; d.setAttribute('data-act', 'mtback');
    d.innerHTML = I('left', 18, 'currentColor', 2.4) + '<span>К материалу</span>'; scr.appendChild(d);
  }
  function scrollToVerse(vid, smooth) {
    laterFlush();
    var sc = document.getElementById('rscroll'), el = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!el) return;
    ui.gJump = Date.now() + 1500;  // переход к стиху — не чтение: плашка Путеводителя не всплывает
    sc.scrollTo({ top: el.offsetTop + document.getElementById('scr').offsetTop - 130, behavior: smooth ? 'smooth' : 'auto' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
  function goRead(n, vid, ref) { closeSheet(true); closeAsk(true); var rs0 = document.getElementById('rscroll'); ui.stack = []; if (ui.tab !== 'bible') tabBack = ui.tab; else if (ref && ref !== 2 && !jumpBack) jumpBack = { ch: ui.ch, y: rs0 ? rs0.scrollTop : scrollMem['bible:' + ui.ch + ':text'] || 0 }; ui.tab = 'bible'; ui.ch = Math.max(1, Math.min(LAST, n)); ui.chTab = 'text'; ui.noAnc = true; delete scrollMem['bible:' + ui.ch + ':text']; delete ancMem['bible:' + ui.ch + ':text']; if (!vid && (!ref || ref === 2) && ui.pos[ui.ch] > 1) vid = 'JHN.' + ui.ch + '.' + ui.pos[ui.ch]; if (ref) engageLater(ui.ch, vid); else { clearTimeout(engT); ui.eng = ui.ch; ui.refNav = false; ui.bm = { ch: ui.ch, v: vid ? vOf(vid) : 1 }; } saveUi(); render(); if (vid) setTimeout(function () { scrollToVerse(vid); }, 30); }

  /* «Дверь»: картинка следующей главы без склейки становится её обложкой, страница встаёт на самый верх */
  var doorBusy = false;
  function openDoor(m) {
    var door = document.querySelector('#door.door');
    if (doorBusy) return;
    delete ui.pos[m];  // «дверь» — это чтение дальше: с первого стиха
    if (!door || !door.querySelector('img') || reduced() || !door.animate) { transition('fade', function () { goRead(m); }); return; }
    doorBusy = true;
    var old = app.querySelector(':scope > .screen'), os = old.querySelector('.scroll'), y0 = os.scrollTop;
    var from = door.getBoundingClientRect().top - app.getBoundingClientRect().top;
    pruneScreen(old);  // в призраке остаётся только то, что сейчас на экране
    var ghost = document.createElement('div'); ghost.className = 'tghost'; underNav(ghost);
    door.style.visibility = 'hidden';
    revealed = m;
    transition('none', function () { goRead(m); });
    var scr = app.querySelector(':scope > .screen'), cover = scr && scr.querySelector('.cover.rc');
    if (!cover) { doorBusy = false; return; }
    ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
    ghost.appendChild(old); neuter(ghost);
    ghost.addEventListener('scroll', function (e) { e.stopPropagation(); }, true);
    app.insertBefore(ghost, app.firstChild); os.scrollTop = y0;
    scr.style.zIndex = 1;
    var cim = cover.querySelector('img.ill'); if (cim) cim.decoding = 'sync';
    var opts = function (d, delay, ease) { return { duration: d, delay: delay || 0, easing: ease || EASE_IN, fill: 'backwards' }; };
    var fly = cover.animate([{ transform: 'translate3d(0,' + from + 'px,0)' }, { transform: 'translate3d(0,0,0)' }], opts(560, 0, EASE_MOVE));
    var rest = [].filter.call(cover.parentNode.children, function (c) { return c !== cover; }).concat([].slice.call(cover.querySelectorAll('.top3,.vexp')));
    rest.forEach(function (el) { el.animate([{ opacity: 0 }, { opacity: 1 }], opts(280, 340, 'linear')); });
    ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'linear', fill: 'both' });
    var done = function () { if (!doorBusy) return; doorBusy = false; ghost.remove(); scr.style.zIndex = ''; };
    fly.onfinish = done; setTimeout(done, 900);
  }
  // Окно изменилось (поворот, размер): холст частиц — по новой обложке
  var rsT = null;
  window.addEventListener('resize', function () {
    clearTimeout(rsT); rsT = setTimeout(function () {
      var cv = app.querySelector(':scope > .screen .cover.rc > canvas.air'); if (cv) airStart(cv, ui.ch);
    }, 180);
  });
