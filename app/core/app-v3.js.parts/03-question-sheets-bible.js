  /* ---------- Вопрос → ответ → источники → ачивка ---------- */
  var ask = null;
  function openAsk(fid, vid) {
    closeAsk(true);
    var g = gutterMarks(chOf(vid)).filter(function (x) { return x.mark.id === fid; })[0]; if (!g) return;
    ask = { fid: fid, vid: vid, g: g, stage: 'q', was: H.isOpen('fact', fid) };
    var row = app.querySelector('.v[data-vid="' + vid + '"]'); if (!row) return;
    row.querySelector('p').innerHTML = '<sup>' + vOf(vid) + '</sup>' + verseText(VERSE[vid], g.mark.phrase);
    var btn = row.querySelector('.gm'); if (btn) { btn.classList.add('open'); btn.innerHTML = '<span class="dot">' + I('qmark', 18, 'currentColor', 2) + '</span>'; }
    drawAsk();
  }
  function drawAsk() {
    var sc = document.getElementById('rscroll'); if (!ask || !sc) return;
    sc.querySelectorAll('.qwin,.owl,.stem').forEach(function (x) { x.remove(); });
    var row = sc.querySelector('.v[data-vid="' + ask.vid + '"]'), scr = document.getElementById('scr');
    var y = scr.offsetTop + row.offsetTop + row.offsetHeight;
    var m = ask.g.mark, a = m.answer || {}, h = '';
    if (ask.stage === 'q') h = '<span class="lbl">ВОПРОС · ' + ref(ask.vid).toUpperCase() + '</span><span class="q">' + esc(m.question) + '</span><div class="row"><button class="btn dark sm" data-act="askgo">Узнать</button><button class="later" data-act="askclose">Позже</button></div>';
    else if (ask.stage === 'a' || ask.stage === 's') {
      h = '<span class="lbl">ОТВЕТ · ' + ref(ask.vid).toUpperCase() + '</span><h3>' + esc(a.title) + '</h3>' + (a.body || []).map(function (p) { return '<p>' + lr(esc(p)) + '</p>'; }).join('');
      var src = a.sources || [];
      if (src.length) h += '<button class="divider" data-act="srctoggle" aria-expanded="' + (ask.stage === 's') + '">Источники' + (ask.stage === 's' ? '' : ' · ' + src.length) + I(ask.stage === 's' ? 'up' : 'down', 16, 'currentColor', 2.2) + '</button>';
      if (ask.stage === 's') h += src.map(function (s, i) { return '<button class="src" data-act="src" data-id="' + i + '">' + I(s.external ? 'doc' : 'book', 20, '#19252A') + '<span class="t"><b>' + esc(s.ref) + '</b><span>' + esc(s.title) + '</span></span>' + I('right', 16, '#3A4448', 2) + '</button>'; }).join('');
      h += '<div class="row"><button class="btn dark sm" data-act="askdone">Понятно</button></div>';
    } else if (ask.stage === 'x') {
      var s = (a.sources || [])[ask.src] || {};
      h = '<div class="top"><button data-act="srcback">' + I('left', 18, 'currentColor', 2) + 'К ответу</button><button class="x" data-act="askdone" aria-label="Закрыть">' + I('close', 16, 'currentColor', 2.2) + '</button></div><span class="lbl">ИСТОЧНИК' + (s.external ? '' : ' · СИНОДАЛЬНЫЙ ПЕРЕВОД') + '</span><h3>' + esc(s.ref) + '</h3>';
      if (s.john) h += '<p><sup>' + vOf(s.john) + '</sup>' + esc(VERSE[s.john].t) + '</p><button class="btn dark sm" data-act="srcgo" data-id="' + s.john + '">Открыть ' + esc(ref(s.john)) + I('arrow', 16, 'currentColor', 2.2) + '</button>';
      else h += (s.text || []).map(function (t) { return '<p>' + (t[0] ? '<sup>' + esc(t[0]) + '</sup>' : '') + esc(t[1]) + '</p>'; }).join('') + (s.external ? '' : '<p style="font-size:13px;color:#4F6673">Книга появится в приложении вместе со всей Библией.</p>');
    }
    var top = y + 46;
    sc.insertAdjacentHTML('beforeend', '<span class="stem" style="right:30px;top:' + (y - 2) + 'px;height:16px"></span><div class="qwin" role="dialog" aria-label="Вопрос к стиху" style="top:' + top + 'px">' + h + '</div><span class="owl" style="right:1px;top:' + (top - 30) + 'px">' + OWL(40) + '</span>');
    var q = sc.querySelector('.qwin'), want = Math.min(top - 150, top + q.offsetHeight + 120 - sc.clientHeight);
    if (want > sc.scrollTop) sc.scrollTo({ top: want, behavior: 'smooth' });
  }
  function closeAsk(instant) {
    if (!ask) return;
    var sc = document.getElementById('rscroll'), a = ask; ask = null;
    if (sc) sc.querySelectorAll('.qwin,.owl,.stem').forEach(function (x) { x.remove(); });
    var row = app.querySelector('.v[data-vid="' + a.vid + '"]'); if (!row) return;
    var btn = row.querySelector('.gm'), done = H.isOpen('fact', a.fid);
    if (btn) { btn.className = 'gm' + (done ? ' done' : ' new'); btn.innerHTML = I(done ? 'qok' : 'q', 19); }
    var mk = row.querySelector('mark.ask');
    if (mk) { if (instant && !a.ok) row.querySelector('p').innerHTML = '<sup>' + vOf(a.vid) + '</sup>' + verseText(VERSE[a.vid]); else requestAnimationFrame(function () { mk.classList.add('fade'); }); }
  }
  function askDone() {
    var a = ask; if (!a) return;
    a.ok = true; closeAsk(false);
    if (!a.was && H.isOpen('fact', a.fid)) showAchievement(a.fid, a.gained);
  }
  function showAchievement(fid, gained) {
    var t = H.zone('reader.toast', { factId: fid })[0], x = t ? (t.block || t) : null, c = x && x.collection;
    var old = app.querySelector('.ach'); if (old) old.remove();
    var ring = c ? segRing(c.total, c.open, 35, 76, 4, 'var(--lime)', 'rgba(242,246,248,.18)', true) + '<img loading="lazy" decoding="async" src="' + c.image + '" alt="">' : '<span style="position:absolute;inset:9px;border-radius:29px;background:#2B3A41;display:flex;align-items:center;justify-content:center">' + OWL(34) + '</span>';
    var d = document.createElement('button');
    d.className = 'ach'; d.setAttribute('data-act', 'page'); d.setAttribute('data-id', 'research'); d.setAttribute('role', 'status');
    d.innerHTML = '<span class="ring">' + ring + '</span><span class="t"><b>Факт открыт</b><span class="s">' + (c ? esc(c.title) + ' · <b style="font:inherit;color:var(--ink)">' + c.open + '</b> из ' + c.total : 'В библиотеке фактов') + '</span></span>' + (gained ? '<span class="plus">' + starIc(15, 'var(--lime)') + '+' + gained + '</span>' : '');
    app.appendChild(d);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { d.remove(); }, 420); }, 3400);
  }

  /* ---------- Шторки ---------- */
  var sheetOnClose = null, sheetRe = null;  // sheetRe — как открыть эту шторку заново (страница, открытая из шторки, по «назад» возвращает в неё)
  var sheetFrom = null;  // кнопка, с которой открыт лист: на неё вернём фокус
  function openSheet(html, opt) {
    var act = document.activeElement, fkey = focusKey(act);
    if (fkey && !(act.closest && act.closest('#layer'))) sheetFrom = fkey;
    opt = opt || {}; closeSheet(true); sheetOn = true; app.classList.add('sheeted'); hSync(); app.querySelectorAll('.shint').forEach(function (x) { x.remove(); });
    var layer = document.getElementById('layer');
    layer.innerHTML = '<div class="scrim" data-act="sclose" aria-hidden="true"></div><section class="sheet' + (opt.cls ? ' ' + opt.cls : '') + '" role="dialog" aria-modal="true"' + (opt.label ? ' aria-label="' + esc(opt.label) + '"' : '') + ' style="' + (opt.top ? 'top:' + opt.top + 'px;max-height:none' : '') + '"><span class="grab"></span><button class="sr-only" data-act="sclose">Закрыть</button>' + (opt.x !== false ? '<button class="sx" data-act="sclose" aria-label="Закрыть">' + I('close', 18, 'currentColor', 2.4) + '</button>' : '') + '<div class="body">' + html + '</div></section>';
    sheetOnClose = opt.onClose || null; sheetRe = opt.re || null;
    var sh = layer.querySelector('.sheet'), sc = layer.querySelector('.scrim');
    revealImgs(layer);
    if (opt.instant) {  // лист уже стоял на экране и только обновился — второй раз не выезжает
      sh.classList.add('instant', 'in'); sc.classList.add('instant', 'in');
      requestAnimationFrame(function () { requestAnimationFrame(function () { sh.classList.remove('instant'); sc.classList.remove('instant'); }); });
    } else requestAnimationFrame(function () { requestAnimationFrame(function () { sh.classList.add('in'); sc.classList.add('in'); }); });
    dragSheet(sh, sc);
    if (fkey) { sh.tabIndex = -1; if (!(opt.instant && focusOn(sh.querySelector(fkey)))) sh.focus({ preventScroll: true }); }
  }
  // Тянуть шторку вниз: идёт за пальцем 1:1, вверх — с сопротивлением; закрывает расстояние или быстрый взмах.
  // Прокрутка содержимого жест не начинает: тянется только за верх шторки или когда всё внутри прокручено до начала.
  function dragSheet(sh, sc) {
    var g = null;
    function scrolled(el) { for (; el && el !== sh; el = el.parentNode) if (el.scrollTop > 0) return true; return false; }
    function start(x, y, t, time) {
      if (sh.classList.contains('out')) return;
      var top = y - sh.getBoundingClientRect().top < 64;
      if (t.closest('input,textarea,select,[contenteditable]') || (!top && scrolled(t))) return;
      g = { x: x, y: y, t: t, top: top, on: false, dy: 0, vy: 0, py: y, pt: time };
    }
    function move(x, y, time, e) {
      if (!g) return;
      var dx = x - g.x, dy = y - g.y;
      if (!g.on) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) { if (dy > 0 && e.cancelable && !scrolled(g.t)) e.preventDefault(); return; }
        if (Math.abs(dx) > Math.abs(dy) || (dy < 0 && !g.top) || (!g.top && scrolled(g.t))) { g = null; return; }
        g.on = true; g.y = y; g.h = sh.offsetHeight; sh.classList.add('drag'); sc.classList.add('drag'); dy = 0;
      }
      if (e.cancelable) e.preventDefault();
      if (time > g.pt) { g.vy = (y - g.py) / (time - g.pt); g.py = y; g.pt = time; }
      g.dy = dy;
      sh.style.transform = 'translateY(' + (dy > 0 ? dy : -Math.pow(-dy, 0.7)) + 'px)';
      sc.style.opacity = Math.max(0, 1 - Math.max(0, dy) / g.h);
    }
    function end(time, cancel) {
      var s = g; g = null; if (!s || !s.on) return;
      var vy = time - s.pt > 90 ? 0 : s.vy, close = !cancel && s.dy > 8 && (vy > 0.5 || (s.dy > Math.min(140, s.h * 0.33) && vy > -0.2));
      sh.classList.remove('drag'); sc.classList.remove('drag');
      if (close) sh.classList.add('fling');
      sh.style.transform = ''; sc.style.opacity = '';
      swallowClick();  // отпускание после свайпа не должно нажать то, что под пальцем
      if (close) closeSheet();
    }
    sh.addEventListener('touchstart', function (e) { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY, e.target, e.timeStamp); else end(e.timeStamp, true); }, { passive: true });
    sh.addEventListener('touchmove', function (e) { move(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp, e); }, { passive: false });
    sh.addEventListener('touchend', function (e) { end(e.timeStamp); });
    sh.addEventListener('touchcancel', function (e) { end(e.timeStamp, true); });
    sh.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || e.button) return;
      start(e.clientX, e.clientY, e.target, e.timeStamp);
    });
    sh.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || !g) return; var was = g.on; move(e.clientX, e.clientY, e.timeStamp, e); if (g && g.on && !was) try { sh.setPointerCapture(e.pointerId); } catch (x) {} });
    sh.addEventListener('pointerup', function (e) { if (e.pointerType !== 'touch') end(e.timeStamp); });
    sh.addEventListener('pointercancel', function (e) { if (e.pointerType !== 'touch') end(e.timeStamp, true); });
    sh.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }
  function swallowClick() {
    function stop(e) { e.stopPropagation(); e.preventDefault(); }
    window.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(function () { window.removeEventListener('click', stop, { capture: true }); }, 350);
  }
  function closeSheet(instant) {
    var layer = document.getElementById('layer'); if (!layer) return;
    var sh = layer.querySelector('.sheet'), sc = layer.querySelector('.scrim'); if (!sh || (!instant && sh.classList.contains('out'))) return;
    sheetOn = false; app.classList.remove('sheeted'); hSync();
    var cb = sheetOnClose; sheetOnClose = null;
    app.querySelectorAll('.e.on, .v.sel').forEach(function (x) { x.classList.remove('on'); x.classList.remove('sel'); });
    verseSheetOff(instant);
    if (instant) { goneSheet = [].slice.call(layer.children); setTimeout(function () { goneSheet = null; }, 0); layer.innerHTML = ''; if (cb) cb(); return; }
    sh.classList.remove('in'); sc.classList.remove('in'); sh.classList.add('out'); sc.classList.add('out');
    if (sheetFrom && sh.contains(document.activeElement)) focusOn(app.querySelector(':scope > .screen ' + sheetFrom));
    sheetFrom = null;
    setTimeout(function () { if (layer.contains(sh)) layer.innerHTML = ''; if (cb) cb(); }, 260);
  }
  function nameSize(name) { var t = String(name), w = t.split(/\s+/).reduce(function (m, x) { return Math.max(m, x.length); }, 0); return t.length > 26 ? 19 : t.length > 16 ? 22 : w <= 9 ? 30 : w <= 12 ? 24 : 20; }
  function eventsHere(id) { return (ENT.events || []).filter(function (e) { return (e.participants || []).indexOf(id) >= 0 && e.ref.indexOf('JHN.' + ui.ch + '.') === 0; }); }
  function factsLine(id) { var f = H.on('bsa.research') ? (H.zone('entity.facts', { entityId: id })[0] || {}).block : null; return f && f.counter && f.counter.total ? 'факты ' + f.counter.open + ' из ' + f.counter.total : ''; }

  function openEntity(id, verse) {
    var e = ent(id);
    if (e.type === 'person') return openPerson(id, verse);
    if (e.type === 'place') return openPlace(id, verse);
    openSheet('<div class="pad"><span class="mono">ГРУППА</span><h2>' + esc(e.name) + '</h2><p class="desc">' + esc(e.desc || e.short || '') + '</p>' + firstLine(e, id) + '</div>');
  }
  function tagsHtml(tags, id, max) { if (!tags.length) return ''; var vis = tags.slice(0, max || 3), more = tags.length - vis.length; return '<div class="tags">' + vis.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + (more > 0 ? '<button class="tag" data-act="alltags" data-id="' + esc(id) + '">+' + more + '</button>' : '') + '</div>'; }
  // Шапка превью места/маршрута: картинка формата; если формат даёт живую карту (embed) — она проявляется поверх, когда отрисуется
  function coverHead(src, chip, embed) {
    return '<div class="phead" style="height:auto;aspect-ratio:8/5;background:#2B3A41"><img src="' + esc(src) + '" alt="" draggable="false" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' +
      (embed ? '<iframe class="live" loading="lazy" src="' + esc(embed) + '" title="Карта" tabindex="-1" aria-hidden="true"></iframe>' : '') + '<div class="mapfade"></div>' +
      (chip ? '<span class="chip" style="position:absolute;top:24px;left:20px;background:rgba(15,23,26,.55);display:flex;align-items:center;gap:6px">' + chip + '</span>' : '') + '</div>';
  }
  // Шапка места/маршрута как у персонажа: цвет области, текст слева, плоская карта справа
  // Теги места (волна F): тип — заливка, роль и занятие — контур, народ — приглушённо
  function placeTags(t) {
    var x = [['ty', [t.type]], ['ro', t.role], ['wo', t.work], ['pe', t.people]], h = '';
    x.forEach(function (g) { (g[1] || []).filter(Boolean).forEach(function (v) { h += '<span class="ptag ' + g[0] + '">' + esc(v) + '</span>'; }); });
    return h ? '<div class="ptags">' + h + '</div>' : '';
  }
  function flatHead(src, color, chip, title, sub, live, backdrop, note, hh) {
    src = fl(src);
    var c = color || ['#3E5530', '#2F4226'], land = landHead(live, hh || 240);   // цветной ландшафт карты; нет его — прежняя картинка
    return (land ? '<div class="phead" data-land style="background:linear-gradient(180deg,#142229 0%,#142229 60%,var(--sheet) 100%)"><div class="phland">' + land + '</div>' : '<div class="phead" style="background:linear-gradient(180deg,' + c[0] + ' 0%,' + c[1] + ' 58%,var(--sheet) 100%)">' + (backdrop ? '<img class="backdrop" src="' + esc(backdrop) + '" alt="" draggable="false">' : '<div class="glow"></div>') + '<div class="bwrap">' + (!src ? '' : /^\s*<svg/.test(src) ? '<div class="flat">' + src + '</div>' : '<img class="flat" src="' + esc(src) + '" alt="" draggable="false">') + (live ? '<iframe class="flat lv" src="' + esc(live + (ui.theme === 'light' ? '&pal=parchment' : '')) + '" title="Карта" tabindex="-1" aria-hidden="true"></iframe>' : '') + '</div>') +
      '<div class="col">' + (chip ? '<span class="chip" style="display:inline-flex;align-items:center;gap:6px">' + chip + '</span>' : '') + '<div style="display:flex;flex-direction:column;gap:4px"><h2 style="font-size:' + nameSize(title) + 'px">' + esc(title).replace(/(^|\s)([А-Яа-яЁё]{1,2})\s/g, '$1$2 ') + '</h2>' + (sub ? '<span class="role">' + esc(sub) + '</span>' : '') + (note ? '<span class="cert">' + esc(note) + '</span>' : '') + '</div></div></div>';
  }
  // Время пешком (условно): ~4,5 км/ч; дальше дня пути — ~35 км в день
  function walkTime(km) {
    if (!km) return '';
    if (km <= 30) { var hh = Math.max(1, Math.round(km / 4.5)); return '≈ ' + hh + ' ' + plural(hh, 'час', 'часа', 'часов') + ' пешком'; }
    var d = Math.max(1, Math.round(km / 35)); return '≈ ' + d + ' ' + plural(d, 'день', 'дня', 'дней') + ' пешком';
  }
  /* Окно, открытое значком на поле: стих встаёт над окном, названия мест подсвечиваются, значок горит */
  var vSheet = null;
  function verseSheet(vid, ids, btn) {
    var row = app.querySelector('.v[data-vid="' + vid + '"]'), layer = document.getElementById('layer'), sh = layer && layer.querySelector('.sheet'), sc = document.getElementById('rscroll');
    if (!row || !sh || !sc) return;
    unlit(true);
    var found = [].filter.call(row.querySelectorAll('p .e'), function (e) { return ids.indexOf(e.dataset.id) >= 0; });
    if (found.length) found.forEach(function (e) { e.classList.add('lit'); }); else litWrap(vid);
    if (btn) { btn.classList.remove('dim'); btn.classList.add('on'); }
    vSheet = { btn: btn };
    var H0 = sc.clientHeight;
    sh.style.maxHeight = Math.max(300, H0 - 104 - row.offsetHeight - 20) + 'px';
    var y = showVerseAbove(row, H0 - sh.offsetHeight), scrim = layer.querySelector('.scrim');
    scrim.style.setProperty('--hole-a', Math.round(y - 6) + 'px'); scrim.style.setProperty('--hole-b', Math.round(y + row.offsetHeight + 2) + 'px');
    scrim.classList.add('spot');
  }
  function verseSheetOff(instant) {
    var s = vSheet; if (!s) return; vSheet = null;
    if (s.btn) { s.btn.classList.remove('on'); s.btn.classList.add('dim'); }
    unlit(instant);
  }
  function openRoute(rid, vid, btn) {
    var r = ROUTE_BY_ID[rid]; if (!r) return;
    var path = [r.from].concat(r.via || [], r.to), rb = H.on('bsa.map') ? ((H.zone('reader.entity', { routeId: rid }).filter(function (f) { return (f.block || {}).type === 'routePreview'; })[0] || {}).block || {}) : {};
    var chip = I('route', 15, 'var(--m-place)', 2) + 'Маршрут · ' + esc(ref(r.v));
    var km = rb.km || +((/≈\s*(\d+)\s*км/.exec(rb.desc || '') || [])[1] || 0), sea = rb.sea || 0;
    var line = km ? '≈ ' + km + ' км' + (sea ? (sea >= km ? ' на лодке' : ' · из них ' + sea + ' км по морю') : '') + (sea >= km ? '' : ' · ' + (rb.walk || walkTime(km - sea))) : '';
    var title = r.title || (ent(r.from).name + ' → ' + ent(r.to).name);
    if (rb.flatSvg || rb.flat) {
      var h = flatHead(rb.flatSvg || rb.flat, rb.color, chip, title, km ? '≈ ' + km + ' км' + (rb.walk ? ' · ' + rb.walk : '') : (rb.walk || line), rb.flatEmbed, rb.backdrop);
      h += '<div class="pad" style="padding-top:16px">' + (rb.desc ? '<p class="desc">' + esc(rb.desc.split(/(?<=\.)\s+/).filter(function (x) { return !/^≈\s*\d+\s*км/.test(x); }).join(' ')) + '</p>' : '') +
        '<div style="display:flex;flex-direction:column;gap:10px">' + path.map(function (p, i) { return '<button class="erow" style="border:0;padding:0" data-act="ent" data-id="' + esc(p) + '">' + avatarOf(p, 's40') + '<span class="t"><b>' + esc(ent(p).name) + '</b><span>' + (i === 0 ? 'Начало пути' : i === path.length - 1 ? 'Цель пути' : 'По дороге') + '</span></span></button>'; }).join('') + '</div>' +
        '<button class="btn w" data-act="page" data-id="map" data-p="' + esc(rid) + '">' + I('map', 18, 'currentColor', 2) + 'На карте</button></div>';
      openSheet(h, { label: 'Маршрут', re: function () { openRoute(rid); } });
      if (vid) verseSheet(vid, path, btn);
      return;
    }
    var h = rb.image ? coverHead(rb.image, chip) : '<div class="phead" style="height:330px;background:#3A4B33">' + mapSvg({ route: path, h: 330 }) + '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(31,43,49,0) 70%,var(--sheet) 100%)"></div><span class="chip" style="position:absolute;top:24px;left:20px;background:rgba(15,23,26,.55);display:flex;align-items:center;gap:6px">' + chip + '</span></div>';
    h += '<div class="pad" style="padding-top:' + (rb.image ? 16 : 12) + 'px"><div><h2 style="font-size:24px">' + esc(r.title || (ent(r.from).name + ' → ' + ent(r.to).name)) + '</h2><span class="meta">' + path.length + ' ' + plural(path.length, 'точка', 'точки', 'точек') + (r.inferred ? ' · начало по контексту' : '') + '</span></div>' + (rb.desc ? '<p class="desc">' + esc(rb.desc.split(/(?<=\.)\s+/).filter(function (x) { return /км/.test(x); }).join(' ') || rb.desc) + '</p>' : '') +
      '<div style="display:flex;flex-direction:column;gap:10px">' + path.map(function (p, i) { return '<button class="erow" style="border:0;padding:0" data-act="ent" data-id="' + esc(p) + '">' + avatarOf(p, 's40') + '<span class="t"><b>' + esc(ent(p).name) + '</b><span>' + (i === 0 ? 'Начало пути' : i === path.length - 1 ? 'Цель пути' : 'По дороге') + '</span></span></button>'; }).join('') + '</div>' +
      '<button class="btn w" data-act="page" data-id="map" data-p="' + esc(rid) + '">' + I('map', 18, 'currentColor', 2) + 'На карте</button></div>';
    openSheet(h, { label: 'Маршрут', cls: rb.image ? 'onmap' : '', re: function () { openRoute(rid); } });
    if (vid) verseSheet(vid, path, btn);
  }
  function verseQuote(vid, bare) { var t = ''; TEXT.chapters.forEach(function (c) { c.verses.forEach(function (v) { if (v.id === vid) t = v.t; }); }); return bare ? '«' + t + '»' : '«' + t + '» — ' + ref(vid); }
  function copyText(s) { try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).catch(function () { cpFallback(s); }); } catch (e) {} cpFallback(s); }
  function cpFallback(s) { var a = document.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
  function shareImg() {
    var b = ill(ui.ch); if (!b || !b.image) return;
    function dl() { var a = document.createElement('a'); a.href = b.image; a.download = 'BSA-Ин-' + ui.ch + '.webp'; document.body.appendChild(a); a.click(); a.remove(); toast('Картинка сохранена'); }
    if (!navigator.canShare || !navigator.share) return dl();
    fetch(b.image).then(function (r) { return r.blob(); }).then(function (bl) { var f = new File([bl], 'BSA-Ин-' + ui.ch + '.' + (bl.type.split('/')[1] || 'webp'), { type: bl.type }); if (navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }); dl(); }).catch(function (e) { if (!e || e.name !== 'AbortError') dl(); });
  }
  function openVerse(vid) {
    var row = app.querySelector('.v[data-vid="' + vid + '"]'); if (row) row.classList.add('sel');
    var sp = SPEAK[vid], acts = H.zone('verse.actions', { verseId: vid });
    function who(label, ids) { return '<button class="link-card" data-act="ent" data-id="' + esc(ids[0]) + '"><span class="stack">' + ids.map(function (x) { return avatarOf(x, 's40'); }).join('') + '</span><span class="t"><span class="mono" style="font-size:10px">' + label + '</span><b>' + ids.map(function (x) { return esc(ent(x).name); }).join(', ') + '</b></span>' + I('right', 18, 'var(--accent)', 2) + '</button>'; }
    var h = '<div class="pad"><span class="mono">' + esc(ref(vid)).toUpperCase() + '</span><p class="vtxt">' + esc(verseQuote(vid, 1)) + '</p><div class="acts">' + [['copy', 'Копировать'], ['share', 'Поделиться'], ['mark', 'Закладка']].map(function (x) { return x[0] === 'mark' ? '<button data-act="toast" data-msg="В полной версии: закладки на стихи."><span class="c">' + I(x[0], 22) + '</span>' + x[1] + '</button>' : '<button data-act="v' + x[0] + '" data-vid="' + vid + '"><span class="c">' + I(x[0], 22) + '</span>' + x[1] + '</button>'; }).join('') + '</div>';
    if (sp) h += '<div style="display:flex;flex-direction:column;gap:8px">' + who('КЕМ СКАЗАНО', sp.from) + who('КОМУ СКАЗАНО', sp.to) + '</div>';
    acts.forEach(function (a) { var x = a.block || a; if (a.formatId === 'bsa.dossier' && sp) return; h += '<button class="link-card" data-act="open" data-open="' + esc(x.open || '') + '" data-params="' + esc(JSON.stringify(x.params || {})) + '"><span class="av s40" style="background:var(--surface-2)">' + I(x.icon === 'map' ? 'map' : 'person', 20, x.icon === 'map' ? 'var(--m-place)' : 'var(--m-person)') + '</span><span class="t"><b>' + esc(x.title) + '</b></span>' + I('right', 18, 'var(--accent)', 2) + '</button>'; });
    openSheet(h + '</div>', { label: 'Действия со стихом' });
  }
  function openChapters() {
    var cells = ''; for (var i = 1; i <= LAST; i++) cells += '<button class="' + (i === ui.ch ? 'cur' : H.isRead(i) ? 'read' : '') + '" data-act="read" data-ch="' + i + '" aria-label="Глава ' + i + '">' + i + '</button>';
    openSheet('<div class="pad"><div><h2 style="font-size:24px">Евангелие от Иоанна</h2><span class="meta">Прочитано ' + H.readCount() + ' из ' + LAST + ' · сейчас глава ' + ui.ch + '</span></div><div class="chgrid">' + cells + '</div><div class="link-card" style="justify-content:space-between;color:#C9D5DA">Другие книги Библии<span class="meta">скоро</span></div></div>', { label: 'Главы' });
  }
  /* ---------- Библия: библиотека книг (Синодальный порядок) → главы → превью главы ---------- */
  var BIB = {
    ot: ['Ветхий Завет', 'Быт Бытие 50|Исх Исход 40|Лев Левит 27|Чис Числа 36|Втор Второзаконие 34|Нав Иисус Навин 24|Суд Судьи 21|Руф Руфь 4|1Цар 1-я Царств 31|2Цар 2-я Царств 24|3Цар 3-я Царств 22|4Цар 4-я Царств 25|1Пар 1-я Паралипоменон 29|2Пар 2-я Паралипоменон 36|Ездр Ездра 10|Неем Неемия 13|Есф Есфирь 10|Иов Иов 42|Пс Псалтирь 150|Притч Притчи 31|Еккл Екклесиаст 12|Песн Песня Песней 8|Ис Исаия 66|Иер Иеремия 52|Плач Плач Иеремии 5|Иез Иезекииль 48|Дан Даниил 12|Ос Осия 14|Иоил Иоиль 3|Ам Амос 9|Авд Авдий 1|Ион Иона 4|Мих Михей 7|Наум Наум 3|Авв Аввакум 3|Соф Софония 3|Агг Аггей 2|Зах Захария 14|Мал Малахия 4'],
    nt: ['Новый Завет', 'Мф Евангелие от Матфея 28|Мк Евангелие от Марка 16|Лк Евангелие от Луки 24|Ин Евангелие от Иоанна 21|Деян Деяния апостолов 28|Иак Послание Иакова 5|1Пет 1-е Петра 5|2Пет 2-е Петра 3|1Ин 1-е Иоанна 5|2Ин 2-е Иоанна 1|3Ин 3-е Иоанна 1|Иуд Послание Иуды 1|Рим Римлянам 16|1Кор 1-е Коринфянам 16|2Кор 2-е Коринфянам 13|Гал Галатам 6|Еф Ефесянам 6|Фил Филиппийцам 4|Кол Колоссянам 4|1Фес 1-е Фессалоникийцам 5|2Фес 2-е Фессалоникийцам 3|1Тим 1-е Тимофею 6|2Тим 2-е Тимофею 4|Тит Титу 3|Флм Филимону 1|Евр Евреям 13|Откр Откровение 22']
  };
  function pageBibLib() {
    if (ui.libT === undefined) { ui.libT = 'nt'; ui.libB = 'Ин'; }
    function book(s) {
      var m = /^(\S+) (.+) (\d+)$/.exec(s), ab = m[1], nm = m[2], cnt = +m[3];
      if (ab !== 'Ин') return '<button class="bl-b dim" data-act="toast" data-msg="' + esc('В полной версии: ' + nm + '. Сейчас доступно Евангелие от Иоанна.') + '"><span class="ab">' + ab + '</span><span class="t"><b>' + nm + '</b><span>' + cnt + ' ' + plural(cnt, 'глава', 'главы', 'глав') + ' · в полной версии</span></span></button>';
      var on = ui.libB === 'Ин', cells = '', gp = gPlan(); for (var i = 1; i <= LAST; i++) { var gt = gp && gp.chapters && gp.chapters[i - 1]; cells += '<div class="ct"><button class="' + (i === ((ui.bm && ui.bm.ch) || ui.ch) ? 'cur' : H.isRead(i) ? 'read' : '') + '" data-act="read" data-ch="' + i + '" aria-label="Глава ' + i + (i === ((ui.bm && ui.bm.ch) || ui.ch) ? ', сейчас' : H.isRead(i) ? ', прочитана' : '') + (gt ? ': ' + esc(gt.title) : '') + '"><b>' + i + '</b>' + (gt ? '<span>' + esc(gt.title).replace('Слепорождённый', 'Слепо\u00ADрождённый') + '</span>' : '') + '</button><button class="ci" data-act="bpv" data-ch="' + i + '" aria-label="О главе ' + i + '">i</button></div>'; }
      return '<button class="bl-b" data-act="blb" data-id="Ин" aria-expanded="' + on + '"><span class="ab">Ин</span><span class="t"><b>' + nm + '</b><span>' + LAST + ' глава · прочитано ' + H.readCount() + '</span></span>' + I(on ? 'up' : 'down', 16, 'currentColor', 2.2) + '</button>' + (on ? '<div class="chgrid bl-g">' + cells + '</div>' : '');
    }
    var body = '<h1 class="ptitle" style="margin-top:110px">Библия</h1><p class="meta" style="margin:4px 20px 14px">Синодальный перевод · сейчас доступно Евангелие от Иоанна</p><button class="wsearch" data-act="search" style="margin:0 20px 10px;width:calc(100% - 40px)">' + I('search', 17, 'currentColor', 2) + 'Найти главу, событие, стих</button>';
    ['ot', 'nt'].forEach(function (k) {
      var on = ui.libT === k, l = BIB[k][1].split('|');
      body += '<section class="bl-t"><button class="bl-h" data-act="blt" data-id="' + k + '" aria-expanded="' + on + '"><b>' + BIB[k][0] + '</b><span class="n">' + l.length + ' ' + plural(l.length, 'книга', 'книги', 'книг') + '</span>' + I(on ? 'up' : 'down', 16, 'currentColor', 2.2) + '</button>' + (on ? '<div class="bl-l">' + l.map(book).join('') + '</div>' : '') + '</section>';
    });
    return shell(body);
  }
  function openChPreview(n) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, gp = gPlan(), gc = gp && gp.chapters && gp.chapters[n - 1];
    var tabs = chapterTabs(n), pl = 0, pe = 0; tabs.forEach(function (t) { if (t.id === 'people') pe = t.items.length; else pl = t.items.length; });
    var f = H.on('bsa.research') ? (H.zone('chapter.footer', { chapterId: 'JHN.' + n }).filter(function (x) { return (x.block || {}).type === 'factsSummary'; })[0] || {}).block : null;
    var st = [[pl, 'мест'], [pe, 'персонажей'], [chEvents(n).length, 'событий'], [f && f.total, 'фактов']].filter(function (x) { return x[0]; });
    var cells = CH[n].verses.map(function (v) { return '<button data-act="goverse" data-id="' + v.id + '" aria-label="Стих ' + vOf(v.id) + '">' + vOf(v.id) + '</button>'; }).join('');
    openSheet('<div class="bpv"><div class="bpi' + (img ? '' : ' typo') + '">' + (img ? '<img src="' + img + '" alt="Иллюстрация к главе ' + n + '" data-focus="' + (b.focus || 0.5) + '" data-t="0.43">' : '<span class="bn">' + n + '</span>') + '<span class="shade"></span>' + (H.isRead(n) ? '<span class="chip rd">' + I('check', 14, 'currentColor', 2.6) + 'Прочитано</span>' : '') + '</div><div class="pad" style="padding-top:14px"><div><span class="mono">ЕВАНГЕЛИЕ ОТ ИОАННА · ГЛАВА ' + n + '</span><h2 style="margin-top:6px">' + esc((gc && gc.title) || 'Глава ' + n) + '</h2><span class="meta">' + chMeta(n) + '</span></div>' +
      (st.length ? '<div class="bst">' + st.map(function (x) { return '<span><b>' + x[0] + '</b>' + x[1] + '</span>'; }).join('') + '</div>' : '') +
      '<button class="btn w" data-act="read" data-ch="' + n + '">Читать' + I('arrow', 18, 'currentColor', 2.4) + '</button><div><span class="meta">Перейти к стиху</span><div class="chgrid vgrid">' + cells + '</div></div></div></div>', { label: 'Глава ' + n, x: true });
    document.querySelectorAll('#layer img[data-focus]').forEach(function (im) { if (im.complete) frame(im); else im.onload = function () { frame(im); }; });
  }
  function openAa(instant) {
    function radio(items, cur, act) { return '<div class="radio" role="radiogroup">' + items.map(function (x) { return '<button role="radio" aria-checked="' + (x[0] == cur) + '"' + (act === 'fs' ? ' aria-label="Размер ' + x[0] + ' px"' : '') + ' class="' + (x[0] == cur ? 'on' : '') + '" data-act="' + act + '" data-id="' + x[0] + '"' + (x[2] ? ' style="font-size:' + x[2] + '"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
    openSheet('<div class="pad"><h2>Текст</h2><p style="margin:0;padding:14px 16px;border-radius:18px;background:var(--ground);font:400 ' + ui.fs + 'px/1.55 var(--f);color:var(--text)"><sup class="mono" style="letter-spacing:0;margin-right:6px">14</sup>а кто будет пить воду, которую Я дам ему, тот не будет жаждать вовек…</p>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><span class="meta">Размер</span>' + radio([[13, 'А', '12px'], [14, 'А', '14px'], [16, 'А', '16px'], [18, 'А', '18px'], [20, 'А', '20px'], [22, 'А', '22px'], [24, 'А', '24px'], [26, 'А', '26px']], ui.fs, 'fs') + '<span class="meta" id="fslab" aria-live="polite">' + ({ 13: 'Мелкий', 14: 'Обычный', 16: 'Чуть крупнее', 18: 'Крупный', 20: 'Очень крупный', 22: 'Огромный', 24: 'Огромный+', 26: 'Максимальный' }[ui.fs] || '') + ' · ' + ui.fs + ' px</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><span class="meta">Тема</span>' + radio([['dark', 'Графит'], ['light', 'Светлая']], ui.theme, 'theme') + '</div>' +
      '<button class="setrow" style="margin:0;width:100%;border:0;height:auto;padding:6px 0" data-act="marks"><span style="display:flex;flex-direction:column;gap:2px"><b style="font:700 16px var(--f)">Разметка в тексте</b><span class="meta">Подчёркивания и значки на поле</span></span><span class="switch' + (ui.marks ? ' on' : '') + '" role="switch" aria-checked="' + ui.marks + '"></span></button></div>', { instant: instant, label: 'Настройки чтения' });
  }

