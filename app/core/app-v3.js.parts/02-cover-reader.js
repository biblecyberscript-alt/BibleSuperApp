  /* ---------- Обложка главы (она же «дверь» следующей главы) ---------- */
  function coverHtml(n, mode) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, tabs = chapterTabs(n);
    var cls = mode === 'home' ? 'cover home-cover' : 'cover rc';
    var h = '<section class="' + cls + (img ? '' : ' typo') + '" aria-label="Обложка главы ' + n + '">';
    if (img) h += '<img class="ill" src="' + img + '" alt="Иллюстрация к главе ' + n + '" data-act="viewer" data-focus="' + (b.focus || 0.5) + '" data-t="' + (mode === 'home' ? 0.26 : 0.43) + '">';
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

  /* ---------- Читалка ---------- */
  // Разметка вкл/выкл: одна кнопка и в обложке, и в шапке при прокрутке (шрифт и тема — в «Слоях»)
  function libBtn() { return '<div class="rbt" style="justify-self:start"><button class="glass" data-act="chpick" aria-label="Библия: книги и главы">' + I('book', 19, 'currentColor', 1.9) + '</button><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 18, 'currentColor', 2) + '</button></div>'; }
  function marksBtn() { return '<button class="glass mk' + (ui.marks ? '' : ' off') + '" data-act="marks2" aria-pressed="' + ui.marks + '" aria-label="Разметка в тексте: ' + (ui.marks ? 'включена' : 'выключена') + '">' + I(ui.marks ? 'eye' : 'eyeoff', 18, 'currentColor', 2) + '</button>'; }
  function renderReader() {
    var n = ui.ch, h = '<div class="screen"><div class="sticky" id="sticky"><div class="in">' + libBtn() + '<div class="capsule"><button data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' disabled' : '') + ' aria-label="Предыдущая глава">' + I('left', 17, 'currentColor', 2) + '</button><button data-act="chpick">Иоанн ' + n + '</button><button data-act="read" data-ch="' + (n + 1) + '"' + (n === LAST ? ' disabled' : '') + ' aria-label="Следующая глава">' + I('right', 17, 'currentColor', 2) + '</button></div>' + marksBtn() + '</div><i class="bar" id="rbar"></i></div><div class="scroll" id="rscroll">';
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
      var gs = H.status('bsa.game');
      h += '<button class="card" style="margin-top:24px" data-act="page" data-id="game"><span class="thumb" style="background:rgba(184,224,38,.14)">' + I('game', 26, 'var(--lime)') + '</span><span class="t"><span class="mono" style="color:var(--lime)">' + (gs.enabled ? 'Открыто' : 'Игровой режим') + '</span><b style="font:700 17px var(--f)">Игровой режим</b><span class="meta">Решения и их последствия по событиям Евангелия</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>';
      h += '<div class="door" style="height:auto;background:none;margin-top:8px"><div class="row" style="position:static"><button data-act="read" data-ch="' + (n - 1) + '">' + I('left', 18, 'currentColor', 2) + 'Глава ' + (n - 1) + '</button><button class="mid" data-act="chpick">Евангелие от Иоанна' + I('down', 15, 'currentColor', 2.2) + '</button><span></span></div></div>';
      return h;
    }
    var ge = G() ? gEnd(n) : '';
    if (ge) h += ge + '<div id="jend"></div>'; else h += '<section class="end" id="end"><div class="ok">' + I('check', 20, 'currentColor', 2.4) + '</div><h2>' + (H.isRead(n) ? 'Глава ' + n + ' прочитана' : 'Конец главы ' + n) + '</h2><p>' + line + '</p>' + (J(n) ? '' : pathDots(n)) + '</section><div id="jend">' + jEnd(n) + '</div>';
    var m = n + 1, jn = J(n), nst = jn && jn.stages.filter(function (s) { return s.from === m; })[0], b = H.on('bsa.illustrations') ? ill(m) : null, img = b && b.image;
    h += '<section class="door' + (img ? '' : ' typo') + '" id="door" aria-label="Следующая глава">' + (img ? '<img loading="lazy" decoding="async" src="' + img + '" alt="" data-focus="' + (b.focus || 0.5) + '" data-t="0.43">' : '') + '<div class="shade"' + (img ? '' : ' style="display:none"') + '></div>' +
      '<div class="row"><button data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' style="visibility:hidden"' : '') + '>' + I('left', 18, 'currentColor', 2) + 'Глава ' + (n - 1) + '</button><button class="mid" data-act="chpick">Евангелие от Иоанна' + I('down', 15, 'currentColor', 2.2) + '</button><button class="r" data-act="read" data-ch="' + m + '">Глава ' + m + I('right', 18, 'currentColor', 2) + '</button></div>' +
      '<p class="first"><span class="mono">Далее' + (nst ? ' · Этап ' + jStageNo(jn, nst.id) + ' · ' + esc(nst.title) : '') + '</span>«' + esc(CH[m].verses[0].t) + '»</p>' +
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
  // Заранее подгрузить портреты и карты людей и мест главы, чтобы шторки открывались с картинкой
  function preloadChapter(n) {
    setTimeout(function () {
      chapterTabs(n).forEach(function (t) { t.items.forEach(function (it) {
        var b = ent(it.entityId).type === 'person' ? personBlock(it.entityId) : placeBlock(it.entityId), src = b && (b.image || fl(b.flat));
        if (src) new Image().src = src;
      }); });
    }, 700);
  }
  function afterReader() {
    preloadChapter(ui.ch); wireRibbon();
    var sc = document.getElementById('rscroll'); if (!sc) return;
    var st = document.getElementById('sticky'), bar = document.getElementById('rbar'), cbar = document.getElementById('cbar'), n = ui.ch;
    var marked = H.isRead(n);
    sc.addEventListener('scroll', function () {
      st.classList.toggle('show', sc.scrollTop > 550);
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
      if (!marked && end && sc.scrollTop + sc.clientHeight > end.offsetTop + 60) { marked = true; BSA.progress.markRead('JHN.' + n); delete ui.pos[n]; saveUi(); document.querySelectorAll('.gcn,.gpl,.gcnt').forEach(function (x) { x.textContent = gCnt(); }); var hh = end.querySelector('h2'); if (hh) hh.textContent = hh.dataset.done || ('Глава ' + n + ' прочитана'); var gok = end.querySelector('.ok'); if (gok) gok.classList.add('on'); gReset(); var je = document.getElementById('jend'); if (je) { je.innerHTML = jEnd(n, true); revealImgs(je); jWire(je); }
        if (J(n)) ui.jFresh = n; }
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
    var want = ui.stack.length + (sheetOn ? 1 : 0) + (tabBack ? 1 : 0) + (jumpBack ? 1 : 0);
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
      var want = ui.stack.length + (sheetOn ? 1 : 0) + (tabBack ? 1 : 0) + (jumpBack ? 1 : 0), jb = null;
      for (; want > to; want--) {
        if (sheetOn) { closeSheet(true); }
        else if (ui.stack.length) ui.stack.pop();
        else if (jumpBack) { jb = jumpBack; jumpBack = null; ui.ch = jb.ch; ui.chTab = 'text'; ui.noAnc = true; saveUi(); }
        else if (tabBack) { ui.tab = tabBack; tabBack = null; saveUi(); }
      }
      if (jb) scrollMem['bible:' + jb.ch + ':text'] = jb.y;
      render();
      if (jb) { var rs = document.getElementById('rscroll'); if (rs) rs.scrollTop = jb.y; }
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
    var sc = document.getElementById('rscroll'), el = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!el) return;
    ui.gJump = Date.now() + 1500;  // переход к стиху — не чтение: плашка Путеводителя не всплывает
    sc.scrollTo({ top: el.offsetTop + document.getElementById('scr').offsetTop - 130, behavior: smooth ? 'smooth' : 'auto' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
  function goRead(n, vid, ref) { if (n !== ui.jFresh) ui.jFresh = null; closeSheet(true); closeAsk(true); var rs0 = document.getElementById('rscroll'); ui.stack = []; if (ui.tab !== 'bible') tabBack = ui.tab; else if (ref && ref !== 2 && !jumpBack) jumpBack = { ch: ui.ch, y: rs0 ? rs0.scrollTop : scrollMem['bible:' + ui.ch + ':text'] || 0 }; ui.tab = 'bible'; ui.ch = Math.max(1, Math.min(LAST, n)); ui.chTab = 'text'; ui.noAnc = true; delete scrollMem['bible:' + ui.ch + ':text']; delete ancMem['bible:' + ui.ch + ':text']; if (!vid && (!ref || ref === 2) && ui.pos[ui.ch] > 1) vid = 'JHN.' + ui.ch + '.' + ui.pos[ui.ch]; if (ref) engageLater(ui.ch, vid); else { clearTimeout(engT); ui.eng = ui.ch; ui.refNav = false; ui.bm = { ch: ui.ch, v: vid ? vOf(vid) : 1 }; } saveUi(); render(); if (vid) setTimeout(function () { scrollToVerse(vid); }, 30); }

  /* «Дверь»: превью следующей главы уезжает вверх и становится обложкой */
  function openDoor(m) {
    var sc = document.getElementById('rscroll'), door = document.getElementById('door');
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!sc || !door || reduce) { goRead(m); return; }
    document.getElementById('sticky').classList.remove('show');
    door.querySelector('.first').style.transition = door.querySelector('.row').style.transition = 'opacity .3s';
    door.querySelector('.first').style.opacity = 0; door.querySelector('.row').style.opacity = 0;
    sc.scrollTo({ top: door.offsetTop, behavior: 'smooth' });
    var t0 = Date.now(), iv = setInterval(function () { if (Math.abs(sc.scrollTop - door.offsetTop) < 2 || Date.now() - t0 > 900) { clearInterval(iv); goRead(m); var c = app.querySelector('.cover .tabs, .cover .top'); app.querySelectorAll('.cover .top, .cover .tabs').forEach(function (x) { x.style.opacity = 0; x.style.transition = 'opacity .35s'; requestAnimationFrame(function () { x.style.opacity = 1; }); }); } }, 40);
  }

