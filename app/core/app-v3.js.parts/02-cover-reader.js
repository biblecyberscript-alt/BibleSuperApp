  /* ---------- Обложка главы (она же «дверь» следующей главы) ---------- */
  /* У каждой главы свой оттенок и свой живой слой. Оттенки подобраны по спокойным цветам картинки главы
     (вода, ночь, лоза, свет лампы); машинный подсчёт давал почти везде один песочный, поэтому таблица ручная.
     [тёмный — переход обложки в страницу, светлый — цифра и линия прогресса, слой, частиц, цвет частиц] */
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
  function tintVars(n) { var t = TINT[n] || TINT[1]; return '--tint:' + t[0] + ';--tint-hi:' + t[1]; }
  // мягкий перенос: длинное слово не должно рваться посреди слога
  function hyName(s) { return esc(s).replace('Слепорождённый', 'Слепо\u00ADрождённый'); }
  // Макушки главных лиц ставим под верхними кнопками (около 125 px от верха обложки): тогда низ картинки свободен для плаката.
  // Ин 6: безопасная зона начинается с лодки, а идущий по воде ниже — берём чуть ниже, чтобы он не ушёл в тень
  function coverFocus(b) {
    var f = b.safe ? b.safe[0] : (b.focus || 0.5) - 0.11;
    if (/\/jhn19-lowpoly/.test(b.image || '')) return f + 0.1;  // здесь кресты ниже, чем в других стилях
    return /\/jhn6-/.test(b.image || '') ? f + 0.06 : f;
  }
  function coverAttrs(b) { return ' data-focus="' + coverFocus(b).toFixed(3) + '" data-t="0.24"'; }
  // Плакат главы: крупная цифра, имя главы, «где и когда». tag — заголовок на обложке, в «двери» обычный span
  function posterHtml(n, tag) {
    var name = chName(n);
    return '<div class="poster" style="' + tintVars(n) + '"><b class="pnum" aria-hidden="true">' + n + '</b><' + tag + ' class="pname"><span class="sr-only">Глава ' + n + '. </span>' + esc(name || 'Глава ' + n) + '</' + tag + '><span class="pwhen">' + esc(chWhen(n)) + '</span></div>';
  }
  // Маленькая обложка 3:4 — кадр из листа стиля assets/ill/thumbs-<стиль>.webp (7 в ряд, work/make_ill_thumbs.py).
  // viewBox вырезает кадр и ведёт себя как object-fit:cover в любой рамке. У «Динотопии» одна картинка — берём её саму
  function thumbHtml(src) {
    var m = /^assets\/ill\/jhn(\d+)-(anime|cube|cyber|lowpoly)\.webp$/.exec(src || '');
    if (!m) return '<img class="thm" loading="lazy" decoding="async" src="' + esc(src) + '" alt="">';
    var i = m[1] - 1;
    return '<svg class="thm" viewBox="' + (i % 7 * 240 + 1) + ' ' + (Math.floor(i / 7) * 320 + 1) + ' 238 318" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><image href="assets/ill/thumbs-' + m[2] + '.webp" width="1680" height="960"/></svg>';
  }
  function coverHtml(n, mode) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, tabs = chapterTabs(n);
    var cls = mode === 'home' ? 'cover home-cover' : 'cover rc';
    var h = '<section class="' + cls + (img ? '' : ' typo') + '" aria-label="Обложка главы ' + n + '"' + (mode === 'home' ? '' : ' style="' + tintVars(n) + '"') + '>';
    if (img && mode === 'home') h += '<img class="ill" fetchpriority="high" src="' + img + '" alt="Иллюстрация к главе ' + n + '" data-act="viewer" tabindex="0" data-focus="' + (b.focus || 0.5) + '" data-t="0.26">';
    else if (img) h += '<img class="ill" fetchpriority="high" src="' + img + '" alt="Иллюстрация к главе ' + n + '" data-act="viewer" tabindex="0"' + coverAttrs(b) + '>';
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
    h += posterHtml(n, 'h1');
    h += '<div class="top3">' + libBtn() + (sts && sts.list.length > 1 ? styleBtn(n, b, sts) : '<span></span>') + '<div class="rbt"><button class="glass" data-act="layers" aria-label="Слои: включено ' + on + '">' + I('layers', 17, 'currentColor', 1.9) + '<em>' + on + '</em></button>' + marksBtn() + '</div></div>';
    return h + (img ? '<span class="vexp" aria-hidden="true">' + I('expand', 15, 'currentColor', 2) + '</span>' : '') + '</section>';
  }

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
  // Первое появление главы: один собранный выход плаката (≤700 мс). Без анимации всё и так на месте
  var revealed = 0;
  function revealCover(n) {
    if (revealed === n) return;
    revealed = n;
    var c = app.querySelector(':scope > .screen .cover.rc'), sc = document.getElementById('rscroll');
    if (!c || !c.animate || reduced() || (sc && sc.scrollTop > 200)) return;
    function a(sel, frames, dur, delay) { var el = c.querySelector(sel); if (el) el.animate(frames, { duration: dur, delay: delay, easing: EASE_IN, fill: 'backwards' }); }
    var up = function (d) { return [{ opacity: 0, translate: '0 ' + d + 'px' }, { opacity: 1, translate: '0 0' }]; };
    a('img.ill', [{ scale: '1.07' }, { scale: '1' }], 700, 0);
    a('.pnum', up(36), 560, 40); a('.pname', up(22), 540, 110); a('.pwhen', up(14), 500, 180);
  }

  /* ---------- Читалка ---------- */
  // Разметка вкл/выкл: одна кнопка и в обложке, и в шапке при прокрутке (шрифт и тема — в «Слоях»)
  function libBtn() { return '<div class="rbt" style="justify-self:start"><button class="glass" data-act="chpick" aria-label="Библия: книги и главы">' + I('book', 19, 'currentColor', 1.9) + '</button><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 18, 'currentColor', 2) + '</button></div>'; }
  function marksBtn() { return '<button class="glass mk' + (ui.marks ? '' : ' off') + '" data-act="marks2" aria-pressed="' + ui.marks + '" aria-label="Разметка в тексте: ' + (ui.marks ? 'включена' : 'выключена') + '">' + I(ui.marks ? 'eye' : 'eyeoff', 18, 'currentColor', 2) + '</button>'; }
  function renderReader() {
    var n = ui.ch, h = '<div class="screen reading" style="' + tintVars(n) + '"><div class="sticky" id="sticky"><div class="in">' + libBtn() + '<div class="capsule"><button data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' disabled' : '') + ' aria-label="Предыдущая глава">' + I('left', 17, 'currentColor', 2) + '</button><button data-act="chpick">Иоанн ' + n + '</button><button data-act="read" data-ch="' + (n + 1) + '"' + (n === LAST ? ' disabled' : '') + ' aria-label="Следующая глава">' + I('right', 17, 'currentColor', 2) + '</button></div>' + marksBtn() + '</div><i class="bar" id="rbar"></i></div><div class="scroll" id="rscroll">';
    h += coverHtml(n) + ribbon(n) + chHead(n) + '<div class="chbody" id="chbody">';
    if (ui.chTab === 'events') h += eventsTab(n);
    else if (ui.chTab === 'plan') h += planTab(n);
    else if (ui.chTab === 'ill') h += stylesTab(n);
    else if (ui.chTab !== 'text') h += entityTab(n, ui.chTab);
    else h += '<article class="scr' + (ui.marks ? '' : ' clean') + '" id="scr" aria-label="Текст главы">' + CH[n].verses.map(function (v) { return verseRow(v); }).join('') + '</article>' + chapterEnd(n);
    return h + '</div><div class="pad-nav"></div></div>' + (G() && ui.marks && ui.chTab === 'text' ? gChipHtml(n) : '') + '</div>';
  }
  var TYPES = [];
  /* Перикопы: подзаголовки редакции из entities (sections) и первое упоминание имени в каждой из них */
  var SECT = null, FIRSTM = null;
  // Три заголовка из данных звучат как толкование — показываем словами самого текста (правила содержания)
  var SECT_FIX = { 'JHN.3.16': 'Свет пришёл в мир', 'JHN.9.35': 'Зрячие и слепые', 'JHN.3.1': 'Ночная беседа с Никодимом' };
  function sections() {
    if (SECT) return SECT;
    SECT = {}; FIRSTM = {};
    (ENT.sections || []).forEach(function (s) { var id = s.ref.split('-')[0]; SECT[id] = SECT_FIX[id] || s.title; });
    TEXT.chapters.forEach(function (c) {
      var seen = {};
      c.verses.forEach(function (v) {
        if (SECT[v.id]) seen = {};
        (MENT[v.id] || []).slice().sort(function (a, b) { return a.s - b.s; }).forEach(function (m) { if (!seen[m.e]) { seen[m.e] = 1; FIRSTM[v.id + ':' + m.s] = 1; } });
      });
    });
    return SECT;
  }
  // Примечания о рукописях — там, где читатель встречает эти стихи (показываются и без разметки)
  var NOTE_BEFORE = { 'JHN.7.53': 'В древнейших рукописях отрывка Ин 7:53–8:11 нет; в Синодальном переводе он есть.' };
  var NOTE_AFTER = {
    'JHN.5.4': 'Слов об ангеле (конец стиха 3 и стих 4) нет в древнейших рукописях; в Синодальном переводе они есть.',
    'JHN.8.11': 'Здесь заканчивается отрывок Ин 7:53–8:11, которого нет в древнейших рукописях.'
  };
  function vnote(t) { return t ? '<p class="plnote vnote">' + t + '</p>' : ''; }
  function verseRow(v) {
    var gm = '', sec = sections()[v.id];
    if (ui.marks) {
      var gg = G() ? gGutter(v) : '';
      var r = H.on('bsa.map') ? (ROUTES[v.id] || [])[0] : null;
      if (gg) gm = gg;
      else if (r) gm = '<button class="gm route" data-act="route" data-id="' + esc(r.id) + '" aria-label="Маршрут">' + I('route', 18) + '</button>';
    }
    var kv = ui.marks && H.on('bsa.keyverses') ? H.zone('reader.verse', { verseId: v.id }).filter(function (x) { return x.formatId === 'bsa.keyverses'; })[0] : null;
    var head = sec && ui.marks ? '<h3 class="shd" title="Подзаголовок редакции, не часть текста">' + esc(sec) + (vOf(v.id) === 1 ? '<small>заголовки редакции</small>' : '') + '</h3>' : '';
    return head + vnote(NOTE_BEFORE[v.id]) + '<div class="v' + (kv ? ' kv' : '') + (gm ? ' hasgm' : '') + '" data-vid="' + v.id + '">' + (kv ? '<button class="kvl" data-act="kv" data-v="' + v.id + '" aria-expanded="false">' + esc(kv.mark.label) + '</button>' : '') + '<p><sup>' + vOf(v.id) + '</sup>' + verseText(v) + '</p>' + gm + (kv ? '<span class="kvw">' + esc(kv.mark.why) + '<em>Черновик редакции BSA — требует проверки служителем</em></span>' : '') + '</div>' + vnote(NOTE_AFTER[v.id]);
  }
  function verseText(v, phrase) {
    var t = v.t, marks = [];
    if (ui.marks) { sections(); (MENT[v.id] || []).forEach(function (m) { var tp = ent(m.e).type; if (TYPES.indexOf(tp) >= 0) marks.push({ s: m.s, e: m.s + m.l, open: '<span class="e ' + tp + (FIRSTM[v.id + ':' + m.s] ? '' : ' again') + '" data-act="ent" data-id="' + esc(m.e) + '">', close: '</span>' }); }); }
    if (phrase) { var i = t.indexOf(phrase); if (i >= 0) { marks = marks.filter(function (m) { return m.e <= i || m.s >= i + phrase.length; }); marks.push({ s: i, e: i + phrase.length, open: '<mark class="ask">', close: '</mark>' }); } }
    marks.sort(function (a, b) { return a.s - b.s; });
    var out = '', pos = 0;
    marks.forEach(function (m) { if (m.s < pos) return; out += esc(t.slice(pos, m.s)) + m.open + esc(t.slice(m.s, m.e)) + m.close; pos = m.e; });
    return out + esc(t.slice(pos));
  }
  /* Значки на поле встают на строку своей фразы и не налезают друг на друга */
  function lineMid(p, phrase) {
    var nodes = [], full = '', walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), nd;
    while ((nd = walk.nextNode())) { if (nd.parentNode.nodeName !== 'SUP') { nodes.push([nd, full.length]); full += nd.nodeValue; } }
    if (!nodes.length) return null;
    var at = phrase ? full.indexOf(phrase) : 0; if (at < 0) at = 0;
    var k = nodes.length - 1; while (k > 0 && nodes[k][1] > at) k--;
    var r = document.createRange(), off = at - nodes[k][1];
    r.setStart(nodes[k][0], off); r.setEnd(nodes[k][0], Math.min(nodes[k][0].nodeValue.length, off + 1));
    var box = r.getClientRects()[0]; return box ? box.top + box.height / 2 : null;
  }
  function alignMarks() {
    var scr = document.getElementById('scr'); if (!scr) return;
    var jobs = [];
    [].forEach.call(scr.querySelectorAll('.v.hasgm:not([data-later])'), function (row) {
      var p = row.querySelector('p'), top = row.getBoundingClientRect().top, at = row.offsetTop;
      [].forEach.call(row.querySelectorAll('.gm'), function (b) {
        var m = b.classList.contains('g') && b.dataset.id ? gMarkBy(b.dataset.id, row.dataset.vid) : null;
        var mid = lineMid(p, m && m.phrase);
        jobs.push({ b: b, at: at, y: mid == null ? 11 : mid - top });
      });
    });
    jobs.forEach(function (j) { j.abs = j.at + j.y; });
    jobs.sort(function (a, b) { return a.abs - b.abs; });
    var last = -99;
    jobs.forEach(function (j) { var abs = Math.max(j.abs, last + 27); last = abs; j.b.style.top = Math.round(abs - j.at - 22) + 'px'; });
  }
  /* Списки вкладок: одна строка на всё — картинка, имя и роль, стих справа */
  function trow(o) {
    return '<button class="trow ' + (o.cls || '') + '" data-act="' + o.act + '" data-id="' + esc(o.id) + '"' + (o.attr || '') + '>' + o.thumb + '<span class="t"><b>' + esc(o.title) + '</b>' + (o.sub ? '<span>' + esc(o.sub) + '</span>' : '') + '</span>' + (o.tail ? '<span class="tail">' + o.tail + '</span>' : '') + '</button>';
  }
  function tileIc(name, cls) { return '<span class="tic ' + (cls || '') + '">' + I(name, 20, 'currentColor', 2) + '</span>'; }
  function shortRef(r) { return rangeRef(r).replace(/^Ин \d+:/, 'ст. '); }
  function entityTab(n, tabId) {
    var t = chapterTabs(n).filter(function (x) { return x.id === tabId; })[0]; if (!t) return '';
    if (!t.items.length) {
      return '<div class="tempty">' + tileIc(tabId === 'people' ? 'person' : 'pin') + '<b>' + (tabId === 'people' ? 'Новых имён нет' : 'Мест по имени нет') + '</b><p>В Ин ' + n + ' ' + (tabId === 'people' ? 'никто не назван по имени.' : 'Иоанн не называет ни одного места.') + ' Где и когда: ' + esc(chWhen(n)) + '.</p>' +
        (tabId !== 'people' && H.on('bsa.map') ? '<button class="btn ghost" data-act="page" data-id="map" data-p="">' + I('map', 18, 'currentColor', 2) + 'Открыть карту</button>' : '') + '</div>';
    }
    function first(it) { return it.verses.slice().sort(function (a, b) { return vOf(a) - vOf(b); })[0]; }
    var items = t.items.slice().sort(function (a, b) { return vOf(first(a)) - vOf(first(b)); });  // по порядку появления в тексте
    return '<div class="trows">' + items.map(function (it) {
      var e = ent(it.entityId), p = e.type === 'person' ? personBlock(it.entityId) : null, c = it.verses.length;
      return trow({ act: 'ent', id: it.entityId, cls: e.type, thumb: avatarOf(it.entityId, 's48'), title: e.name, sub: (p && p.subtitle) || e.short || '', tail: '<span class="sr-only">впервые </span>' + esc(shortRef(first(it))), attr: c > 1 ? ' aria-description="Упоминаний в главе: ' + c + '"' : '' });
    }).join('') + '</div>';
  }
  function pathDots(cur, all) { var s = ''; for (var i = 1; i <= LAST; i++) s += '<i class="' + (all || (i < cur && H.isRead(i)) ? 'done' : i === cur ? 'now' : H.isRead(i) ? 'done' : '') + '"></i>'; return '<div class="path" aria-label="Путь по книге: прочитано ' + H.readCount() + ' из ' + LAST + '">' + s + '</div>'; }
  // Что найдено в главе: факты и ответы читателя
  function foundRow(n) {
    var ms = G() ? gMarks(n) : [], cells = [];
    function count(kind) { var all = ms.filter(function (g) { return g.mark.kind === kind; }); return { all: all.length, got: all.filter(function (g) { return gDone(g.mark); }).length }; }
    var f = count('fact'), q = count('question');
    if (f.all) cells.push([f.got + ' из ' + f.all, 'фактов главы открыто']);
    if (q.all) cells.push([q.got + ' из ' + q.all, 'вопросов с твоим ответом']);
    cells.push([H.sparks(), '★ за находки']);
    return '<div class="found">' + cells.map(function (c) { return '<span><b>' + c[0] + '</b>' + c[1] + '</span>'; }).join('') + '</div>';
  }
  function chapterEnd(n) {
    var h = '<div class="cut">· · ·</div>';
    var ge = G() ? gEnd(n) : '';
    if (ge) h += ge;
    else {
      var evs = chEvents(n);
      h += '<section class="end" id="end"><div class="ok">' + I('check', 20, 'currentColor', 2.4) + '</div><h2>' + (H.isRead(n) ? 'Глава ' + n + ' прочитана' : 'Конец главы ' + n) + '</h2>' + pathDots(n) +
        (evs.length ? '<ul class="endev">' + evs.map(function (e) { return '<li><button data-act="goverse" data-id="' + e.ref.split('-')[0] + '"><b>' + esc(e.title) + '</b><span>' + esc(rangeRef(e.ref)) + '</span></button></li>'; }).join('') + '</ul>' : '') + '</section>';
    }
    h += (ge ? '' : foundRow(n)) + meetBtn(n) + '<div id="jend"></div>';  // находки главы — один блок: у Путеводителя он свой
    return h + (n === LAST ? finaleHtml() : doorHtml(n));
  }
  // «Дверь»: верхняя часть — ровно та обложка, с которой начнётся следующая глава
  function doorHtml(n) {
    var m = n + 1, b = H.on('bsa.illustrations') ? ill(m) : null, img = b && b.image;
    return '<section class="door' + (img ? '' : ' typo') + '" id="door" aria-label="Следующая глава: ' + m + '">' +
      '<div class="drow">' + (n > 1 ? '<button data-act="read" data-ch="' + (n - 1) + '">' + I('left', 18, 'currentColor', 2) + 'Глава ' + (n - 1) + '</button>' : '<span></span>') + '<button class="mid" data-act="chpick">Все главы' + I('down', 15, 'currentColor', 2.2) + '</button></div>' +
      '<button class="dface" data-act="door" data-ch="' + m + '" style="' + tintVars(m) + '" aria-label="Читать главу ' + m + (chName(m) ? ': ' + esc(chName(m)) : '') + '">' + (img ? '<img class="ill" loading="lazy" decoding="async" src="' + img + '" alt=""' + coverAttrs(b) + '>' : '') + '<span class="shade"></span>' + posterHtml(m, 'span') + '<span class="dtop"></span></button>' +
      '<p class="first"><span class="mono">Далее</span>«' + esc(CH[m].verses[0].t) + '»</p>' +
      '<button class="btn go" data-act="door" data-ch="' + m + '">Читать главу ' + m + I('arrow', 18, 'currentColor', 2.4) + '</button></section>';
  }

  /* ---------- Финал книги (после Ин 21) ---------- */
  function finaleHtml() {
    var read = H.readCount(), tiles = '', places = {}, mine = [];
    for (var i = 1; i <= LAST; i++) {
      var b = H.on('bsa.illustrations') ? ill(i) : null, img = b && b.image, done = H.isRead(i);
      tiles += '<button class="' + (done ? 'on' : '') + '" style="' + tintVars(i) + '" data-act="read" data-ch="' + i + '" aria-label="Глава ' + i + (chName(i) ? ': ' + esc(chName(i)) : '') + (done ? ', прочитана' : ', ещё не прочитана') + '">' + (img ? thumbHtml(img) : '') + '<b>' + i + '</b></button>';
      if (done) CH[i].verses.forEach(function (v) { (MENT[v.id] || []).forEach(function (m) { if (ent(m.e).type === 'place') places[m.e] = 1; }); });
      if (G()) gMarks(i).forEach(function (g) { if (g.mark.kind === 'question' && g.mark.answered) mine.push(g); });
    }
    var facts = BSA.discoveries.list('bsa.research', 'fact').length, pl = Object.keys(places).length, answers = mine.length;
    // вершина книги — собственные слова читателя: до трёх ответов из начала, середины и конца пути
    var pick = mine.length > 3 ? [mine[0], mine[Math.floor(mine.length / 2)], mine[mine.length - 1]] : mine;
    var said = pick.length ? '<div class="myans fmine"><h4>Твои ответы по дороге</h4>' + pick.map(function (g) { var a = g.mark.answered; return '<button data-act="goverse" data-id="' + g.verseId + '"><b>' + esc(g.mark.text) + '</b><span>' + esc(a.text || a.label || '') + ' · ' + esc(ref(g.verseId)) + '</span></button>'; }).join('') + '</div>' : '';
    var stats = [[read, plural(read, 'глава', 'главы', 'глав')], [facts, plural(facts, 'факт', 'факта', 'фактов')], [pl, plural(pl, 'место', 'места', 'мест')], [answers, plural(answers, 'ответ', 'ответа', 'ответов')]];
    var last = VERSE['JHN.21.25'];
    function way(act, attr, ic, title, sub) { return '<button class="trow" data-act="' + act + '"' + attr + '>' + tileIc(ic) + '<span class="t"><b>' + title + '</b><span>' + sub + '</span></span><span class="tail">' + I('right', 18, 'currentColor', 2) + '</span></button>'; }
    return '<section class="fin" id="door" aria-label="Конец Евангелия от Иоанна">' +
      '<div class="fmos">' + tiles + '</div>' +
      (read === LAST ? '<h2 class="whole">Книга прочитана</h2>' : '<h2>Конец Евангелия</h2>') +
      '<p class="fsub">' + (read === LAST ? 'Двадцать одна глава Евангелия от Иоанна позади.' : 'Прочитано ' + read + ' из ' + LAST + '. Тёмные плитки — главы, где ты ещё не был.') + '</p>' +
      (last ? '<blockquote>' + esc(last.t) + '<cite>Ин 21:25</cite></blockquote>' : '') +
      '<div class="found four">' + stats.map(function (s) { return '<span><b>' + s[0] + '</b>' + s[1] + '</span>'; }).join('') + '</div>' + said +
      '<div class="trows">' + (H.on('bsa.map') ? way('page', ' data-id="map" data-p=""', 'map', 'Карта', 'Все места книги') : '') +
      (H.on('bsa.dossier') ? way('fmtlib', ' data-id="bsa.dossier"', 'person', 'Люди', 'Кто встретился в двадцати одной главе') : '') +
      (G() ? way('rguide', '', 'doc', 'Путеводитель', 'План книги и твои находки') : '') +
      way('page', ' data-id="game"', 'game', 'Заместитель Пилата', 'Решения по событиям Евангелия') + '</div>' +
      '<div class="drow"><button data-act="read" data-ch="' + (LAST - 1) + '">' + I('left', 18, 'currentColor', 2) + 'Глава ' + (LAST - 1) + '</button><button class="mid" data-act="read" data-ch="1">Сначала · глава 1</button></div></section>';
  }
  // Глава засчитана уже на экране: цифры и заголовок финала обновляем на месте, мозаика и прокрутка не трогаются
  function finaleRefresh() {
    var old = app.querySelector('.fin'); if (!old) return;
    gReset(); var d = document.createElement('div'); d.innerHTML = finaleHtml(); var nw = d.firstChild;
    ['h2', '.fsub', '.found.four'].forEach(function (q) { var a = old.querySelector(q), b = nw.querySelector(q); if (a && b) a.replaceWith(b); });
    var A = old.querySelectorAll('.fmos button'), B = nw.querySelectorAll('.fmos button');
    A.forEach(function (x, i) { x.className = B[i].className; x.setAttribute('aria-label', B[i].getAttribute('aria-label')); });
  }
  // Мозаика складывается один раз, когда доехала до экрана
  var finDone = false;
  function finaleWatch(sc) {
    var m = sc.querySelector('.fmos'); if (!m || finDone || reduced() || !window.IntersectionObserver || !m.animate) return;
    var io = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect(); finDone = true;
      [].forEach.call(m.children, function (t, i) { t.animate([{ opacity: 0, scale: '.7', translate: '0 18px' }, { opacity: 1, scale: '1', translate: '0 0' }], { duration: 460, delay: i * 26, easing: EASE_IN, fill: 'backwards' }); });
    }, { root: sc, threshold: .2 });
    io.observe(m);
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
  var navHold = false;
  function afterReader() {
    preloadChapter(ui.ch); wireRibbon();
    var sc = document.getElementById('rscroll'); if (!sc) return;
    var st = document.getElementById('sticky'), bar = document.getElementById('rbar'), cbar = document.getElementById('cbar'), n = ui.ch;
    var marked = H.isRead(n), body = document.getElementById('chbody');
    navHold = false;
    if (body && ui.chTab !== 'text') body.style.minHeight = (sc.clientHeight - 200) + 'px';  // смена вкладки не дёргает высоту
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(alignMarks);
    // глубина обложки: картинка едет медленнее плаката (только transform, по кадру)
    var cim = sc.querySelector('.cover.rc > img.ill'), cv = sc.querySelector('.cover.rc > canvas.air'), still = reduced(), raf = 0, was = 0;
    function depth() {
      raf = 0; var y = Math.min(560, Math.max(0, sc.scrollTop)); if (y === was) return; was = y;
      var t = y ? 'translate3d(0,' + (y * 0.3).toFixed(1) + 'px,0)' : '';
      if (cim) cim.style.transform = t; if (cv) cv.style.transform = t;
    }
    if (!still && cim) { sc.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(depth); }, { passive: true }); depth(); }
    airStart(cv, n); revealCover(n); finaleWatch(sc); doorPull(sc);
    alignMarks();  // после всех замеров: значки только пишут свои позиции
    // в конце главы идут итог, материал и «дверь»: плашка Путеводителя внизу там лишняя и закрывала бы кнопку следующей главы
    function atEnding() {
      if (later) return;  // конец главы ещё не на месте — проверим, когда дорисуется
      var end = document.getElementById('end') || sc.querySelector('.door,.fin'), scr = sc.parentNode;
      if (end && scr) scr.classList.toggle('ending', sc.scrollTop + sc.clientHeight > end.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop + 120);
    }
    sc.addEventListener('scroll', atEnding, { passive: true });
    laterThen(atEnding);
    // вернулись в читалку уже на «двери» (прокрутка восстановлена, события не было) — меню не должно лечь на её кнопку
    setTimeout(function () {
      atEnding();
      var nav = document.getElementById('nav'), door = sc.querySelector('.door'), bottom = sc.scrollTop + sc.clientHeight;
      if (nav && door && sc.isConnected && bottom < sc.scrollHeight - 12 && bottom > door.offsetTop + 300 && sc.scrollTop > 0) { navHold = true; nav.classList.add('hide'); }
    }, 90);
    sc.addEventListener('scroll', function () {
      st.classList.toggle('show', sc.scrollTop > 550);
      if (later) { sc._y = sc.scrollTop; return; }
      var end = document.getElementById('end'), lim = end ? end.offsetTop - sc.clientHeight * 0.6 : sc.scrollHeight;
      var p = Math.max(0, Math.min(1, sc.scrollTop / Math.max(1, lim)));
      if (bar) bar.style.transform = 'scaleX(' + p + ')';
      if (cbar) cbar.style.transform = 'scaleX(' + p + ')';
      // нижнее меню: прячется при чтении вниз, возвращается при прокрутке вверх и у конца главы.
      // Пока на экране «дверь», меню не мешает её кнопке: возвращается только в самом низу, под кнопкой
      var nav = document.getElementById('nav'), dy = sc.scrollTop - (sc._y || 0);
      var bottom = sc.scrollTop + sc.clientHeight, atEnd = bottom >= sc.scrollHeight - 12;
      var door = document.querySelector('#door.door');
      var endTop = end ? end.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop : 1e9;
      navHold = !!door && !atEnd && bottom > door.offsetTop + 300;
      if (nav && Date.now() < navCalm) { sc._y = sc.scrollTop; nav.classList.remove('hide'); dy = 0; }
      else if (nav) {
        if (Math.abs(dy) > 6) { nav.classList.toggle('hide', dy > 0 && sc.scrollTop > 400 && bottom <= endTop - 80); sc._y = sc.scrollTop; navBack(); }
        if (bottom > endTop - 80) nav.classList.remove('hide');
        if (navHold) nav.classList.add('hide'); else if (atEnd) nav.classList.remove('hide');
      }
      if (ui.chTab === 'text') trackBookmark(sc);
      if (!marked && end && bottom > endTop + 60) { marked = true; BSA.progress.markRead('JHN.' + n); if (n === LAST) finaleRefresh(); delete ui.pos[n]; saveUi(); document.querySelectorAll('.gcn,.gpl,.gcnt').forEach(function (x) { x.textContent = gCnt(); }); var hh = end.querySelector('h2'); if (hh) hh.textContent = hh.dataset.done || ('Глава ' + n + ' прочитана'); var gok = end.querySelector('.ok'); if (gok) gok.classList.add('on'); gReset();
 }
    }, { passive: true });
  }
  // нижнее меню вернуть, когда прокрутка остановилась
  var navT = null;
  function navBack() { clearTimeout(navT); navT = setTimeout(function () { var n = document.getElementById('nav'); if (n && !navHold) n.classList.remove('hide'); }, 700); }
  /* Вкладка главы: перерисовка без прыжка — где читатель был, там и остаётся (или у начала списка) */
  function switchTab(id) {
    if (id === ui.chTab) return;
    var sc = document.getElementById('rscroll'), rib = app.querySelector('.rib'), y = sc ? sc.scrollTop : 0, x = (document.getElementById('ribtr') || {}).scrollLeft;
    var top = rib ? rib.offsetTop - 56 : 0;
    if (ui.chTab === 'text' && y > 700 && ui.gIntro) ui.gIntro[ui.ch] = 1;  // уже читал дальше — плашка Путеводителя остаётся кружком
    // куда встать после перерисовки, решаем здесь — значит, старые запомненные места не нужны и длинный текст можно дорисовать следом
    var k = 'bible:' + ui.ch + ':' + id; delete scrollMem[k]; delete ancMem[k];
    ui.chTab = id; render();
    var s2 = document.getElementById('rscroll'), tr = document.getElementById('ribtr');
    if (s2) s2.scrollTop = Math.min(y, Math.max(0, top));
    if (tr && x != null) tr.scrollLeft = x;
  }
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
      if (vw && want > to) { closeViewer(); if (--want <= to) return; }  // «Назад» из полной иллюстрации — без перерисовки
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
    var y = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 130;
    sc.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
  function goRead(n, vid, ref) { closeSheet(true); closeAsk(true); var rs0 = document.getElementById('rscroll'); ui.stack = []; if (ui.tab !== 'bible') tabBack = ui.tab; else if (ref && ref !== 2 && !jumpBack) jumpBack = { ch: ui.ch, y: rs0 ? rs0.scrollTop : scrollMem['bible:' + ui.ch + ':text'] || 0 }; ui.tab = 'bible'; ui.ch = Math.max(1, Math.min(LAST, n)); ui.chTab = 'text'; ui.noAnc = true; delete scrollMem['bible:' + ui.ch + ':text']; delete ancMem['bible:' + ui.ch + ':text']; if (!vid && (!ref || ref === 2) && ui.pos[ui.ch] > 1) vid = 'JHN.' + ui.ch + '.' + ui.pos[ui.ch]; if (ref) engageLater(ui.ch, vid); else { clearTimeout(engT); ui.eng = ui.ch; ui.refNav = false; ui.bm = { ch: ui.ch, v: vid ? vOf(vid) : 1 }; } saveUi(); render(); if (vid) setTimeout(function () { scrollToVerse(vid); }, 30); }

  /* «Дверь»: картинка следующей главы без склейки становится её обложкой, страница встаёт на самый верх */
  var doorBusy = false;
  function openDoor(m) {
    var door = document.querySelector('#door.door'), face = door && door.querySelector('.dface');
    if (doorBusy) return;
    delete ui.pos[m];  // «дверь» — это чтение дальше: с первого стиха
    if (!face || reduced() || !face.animate) { transition('fade', function () { goRead(m); }); return; }
    doorBusy = true;
    var old = app.querySelector(':scope > .screen'), os = old.querySelector('.scroll'), y0 = os.scrollTop;
    var from = face.getBoundingClientRect().top - app.getBoundingClientRect().top;
    pruneScreen(old);  // в призраке остаётся только то, что сейчас на экране
    var ghost = document.createElement('div'); ghost.className = 'tghost'; underNav(ghost);
    face.style.visibility = 'hidden';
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
  // Потянуть дальше у самого низа — та же «дверь» (только пальцем: колесо мыши случайно не откроет)
  function doorPull(sc) {
    var y0 = null, pull = 0;
    function go() { return sc.querySelector('.door .go'); }
    sc.addEventListener('touchstart', function (e) { var d = sc.querySelector('.door'); y0 = d && e.touches.length === 1 && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4 ? e.touches[0].clientY : null; pull = 0; }, { passive: true });
    sc.addEventListener('touchmove', function (e) {
      if (y0 == null) return;
      pull = Math.max(0, y0 - e.touches[0].clientY);
      var b = go(); if (b) b.style.setProperty('--pull', Math.min(1, pull / 110).toFixed(2));
    }, { passive: true });
    function end(e) {
      var b = go(); if (b) b.style.removeProperty('--pull');
      if (y0 != null && pull >= 110 && e.type === 'touchend' && b) openDoor(+b.dataset.ch);
      y0 = null;
    }
    sc.addEventListener('touchend', end); sc.addEventListener('touchcancel', end);
  }
  // Свайп по тексту — соседняя глава
  var swc = null;
  app.addEventListener('touchstart', function (e) {
    swc = e.touches.length === 1 && e.target.closest && e.target.closest('.scr') && !e.target.closest('.gm,mark') ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp } : null;
  }, { passive: true });
  app.addEventListener('touchend', function (e) {
    var s = swc; swc = null;
    if (!s || viewer || sheetOn || e.timeStamp - s.t > 600 || (window.getSelection && String(window.getSelection()))) return;
    var dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y;
    if (Math.abs(dx) < 80 || Math.abs(dx) < Math.abs(dy) * 2.2) return;
    var n = ui.ch + (dx < 0 ? 1 : -1); if (n < 1 || n > LAST) return;
    swallowClick();
    var rb = ui.bm; goRead(n, null, rb && rb.ch !== n && rb.v > 1 && !H.isRead(rb.ch) ? 2 : undefined);
  }, { passive: true });
  // Окно изменилось (поворот, размер): значки на поле заново по своим строкам, холст — по новой обложке
  var rsT = null;
  window.addEventListener('resize', function () {
    clearTimeout(rsT); rsT = setTimeout(function () {
      var cv = app.querySelector(':scope > .screen .cover.rc > canvas.air'); if (cv) airStart(cv, ui.ch);
      alignMarks();
    }, 180);
  });
