  /* ---------- Источники: кнопки под фактом и шторка с текстом ----------
     Библия → текст стиха и переход к нему; сторонний источник → знак «!» и ссылка наружу. Разбор и адреса — core/sources.js. */
  var SRCS = window.BSA_SOURCES, srcTxt = {}, srcSh = null, srcFrom = null;
  function srcOn() { return !!(srcSh && srcSh.isConnected && !srcSh.closing); }
  // list: строки или { ref, title, text }; повторы убираем, Библия идёт первой
  function srcChips(list, opt) {
    var seen = {}, bib = [], ext = []; opt = opt || {};
    (list || []).forEach(function (s) {
      var r = typeof s === 'string' ? s : s && (s.ref || s.title); if (!r) return;
      if (/^JHN\./.test(r)) r = rangeRef(r.replace(/^(JHN\.\d+)$/, '$1.')).replace(/^JHN\.(\d+)\.?$/, 'Ин $1');
      if (seen[r]) return; seen[r] = 1;
      if (s.title || s.text) srcTxt[r] = s;
      (SRCS.parse(r) ? bib : ext).push(r);
    });
    if (!bib.length && !ext.length) return '';
    return '<div class="srcs' + (opt.cls ? ' ' + opt.cls : '') + '"><span class="srcs-h">' + (bib.length + ext.length > 1 ? 'Источники' : 'Источник') + '</span>' +
      bib.map(function (r) { return '<button class="srcb" data-act="srcx" data-s="' + esc(r) + '" aria-label="' + esc(r) + ', открыть текст">' + I('book', 15, 'currentColor', 2) + '<span>' + esc(r) + '</span></button>'; }).join('') +
      ext.map(function (r) { return '<button class="srcb x" data-act="srcx" data-s="' + esc(r) + '" aria-label="Сторонний источник: ' + esc(r) + '"><i class="srcw" aria-hidden="true">!</i><span>' + esc(r) + '</span></button>'; }).join('') + '</div>';
  }
  function srcChapter(p, c) {  // { номер: текст } или null, если глава ещё не загружена
    if (p.book === 'Ин') { var o = {}; if (!CH[c]) return null; CH[c].verses.forEach(function (v) { o[vOf(v.id)] = v.t; }); return o; }
    return (window.BSA_SCR || {})[p.book + ' ' + c] || null;
  }
  var srcLoads = {};
  function srcLoad(part, cb) {
    var L = srcLoads[part];
    if (L && L.done) return cb();
    if (L) return L.cbs.push(cb);
    L = srcLoads[part] = { cbs: [cb] };
    var s = document.createElement('script'); s.src = 'data/scripture-' + part + '.js';
    s.onload = function () { L.done = true; L.cbs.forEach(function (f) { f(); }); };
    s.onerror = function () { delete srcLoads[part]; s.remove(); L.cbs.forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }
  function srcHit(q, c, v) { return !q.v ? false : q.c2 ? (c === q.c ? v >= q.v : c === q.c2 ? v <= q.to : c > q.c && c < q.c2) : c === q.c && v >= q.v && v <= q.to; }
  function srcVerses(p, full) {
    var h = '', chs = [];
    p.parts.forEach(function (q) { for (var c = q.c; c <= (q.c2 || q.c); c++) if (chs.indexOf(c) < 0) chs.push(c); });
    chs.forEach(function (c) {
      var t = srcChapter(p, c); if (!t) return;
      var ns = Object.keys(t).map(Number).sort(function (a, b) { return a - b; }), last = 0;
      var hit = function (n) { return p.parts.some(function (q) { return srcHit(q, c, n); }); }, any = ns.some(hit);
      var list = full ? ns : any ? ns.filter(hit) : ns.slice(0, 4);
      if (!list.length) return;
      if (full || chs.length > 1) h += '<span class="srct-c">Глава ' + c + '</span>';
      h += list.map(function (n) { var gap = !full && last && n > last + 1 ? '<i class="srct-g" aria-hidden="true">…</i>' : ''; last = n; return gap + '<p' + (full && hit(n) ? ' class="on"' : '') + '><sup>' + n + '</sup>' + esc(t[n]) + '</p>'; }).join('');
      if (!full && !any && ns.length > 4) h += '<i class="srct-g" aria-hidden="true">…</i>';
    });
    return h;
  }
  function srcBible(p, r, full) {
    var john = p.book === 'Ин', s = srcTxt[r] || {}, tx = p.deut ? '' : srcVerses(p, full), first = p.parts[0];
    if (!tx && s.text) tx = s.text.map(function (x) { return '<p>' + (x[0] ? '<sup>' + esc(x[0]) + '</sup>' : '') + esc(x[1]) + '</p>'; }).join('');
    var h = '<span class="srck"><i>' + I('book', 15, 'currentColor', 2.2) + '</i>Библия' + (tx ? ' · Синодальный перевод' : '') + '</span><h2>' + esc(p.label) + '</h2><span class="meta">' + esc(p.name) + (s.title ? ' · ' + esc(s.title) : '') + '</span>';
    h += tx ? '<div class="srct">' + tx + '</div>' : '<p class="srcn">' + (p.deut ? 'Эта книга есть не во всех изданиях Библии. Её текста в приложении пока нет.' : 'Текст не загрузился. Проверьте связь и откройте источник ещё раз.') + '</p>';
    if (john) h += '<button class="btn w" data-act="srcread" data-c="' + first.c + '" data-v="' + (first.v || 1) + '">Перейти к ' + (first.v ? 'стиху' : 'главе') + I('arrow', 18, 'currentColor', 2.2) + '</button>';
    else if (p.deut) h += srcOut(['https://www.google.com/search?q=' + encodeURIComponent(p.name + ' книга ' + p.label.replace(/^\D*\d?\D+/, '') + ' текст'), 'поиск в интернете'], false);
    else if (tx && !full) h += '<button class="btn w" data-act="srcfull">Открыть всю главу' + I('arrow', 18, 'currentColor', 2.2) + '</button>';
    return h;
  }
  function srcOut(u, open) { return '<a class="btn w srco" href="' + esc(u[0]) + '" target="_blank" rel="noopener noreferrer">' + (open ? 'Открыть источник' : 'Найти источник') + '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h10v10M18 6L6 18"/></svg></a><span class="srcu">' + esc(u[1].charAt(0).toUpperCase() + u[1].slice(1)) + '. Откроется в новой вкладке</span>'; }
  function srcExt(r) {
    var s = srcTxt[r] || {}, ls = SRCS.link(r);
    return '<span class="srck x"><i class="srcw">!</i>' + (ls[0].bible ? 'Сторонний источник о тексте Библии' : 'Не из Библии · сторонний источник') + '</span>' + ls.map(function (l, i) {
      return (i ? '<hr>' : '') + '<h2>' + esc(l.label) + '</h2><span class="meta">' + esc(l.about) + '</span>' + (!i && s.title ? '<p class="srcn">' + esc(s.title) + '</p>' : '') + srcOut([l.url, l.site], l.open);
    }).join('');
  }
  function openSrc(r) {
    var p = SRCS.parse(r), had = srcOn();
    if (!had) { srcFrom = document.activeElement; if (srcSh) srcSh.remove(); }
    function draw(full) {
      if (srcSh.ref !== r) return;
      var b = srcSh.querySelector('.srcbody'); b.innerHTML = '<div class="pad">' + (p ? srcBible(p, r, full) : srcExt(r)) + '</div>'; srcSh.full = !!full; b.scrollTop = 0;
      if (full) { var on = b.querySelector('.on'); if (on && on.offsetTop > 260) b.scrollTop = on.offsetTop - 90; }
    }
    if (!had) {
      srcSh = document.createElement('div'); srcSh.className = 'srcl';
      srcSh.innerHTML = '<div class="scrim" data-act="srcclose" aria-hidden="true"></div><section class="sheet srcsheet" role="dialog" aria-modal="true" tabindex="-1"><span class="grab"></span><button class="sx" data-act="srcclose" aria-label="Закрыть источник">' + I('close', 18, 'currentColor', 2.2) + '</button><div class="body srcbody"></div></section>';
      app.appendChild(srcSh);
    }
    var sh = srcSh.querySelector('.sheet'), sc = srcSh.querySelector('.scrim'); srcSh.ref = r; srcSh.draw = draw;
    sh.setAttribute('aria-label', 'Источник: ' + r);
    if (p && p.book !== 'Ин' && !p.deut && !srcChapter(p, p.parts[0].c)) { srcSh.querySelector('.srcbody').innerHTML = '<div class="pad"><h2>' + esc(p.label) + '</h2><span class="meta">' + esc(p.name) + '</span><div class="srcw8" role="status" aria-label="Загружаем текст"><i></i><i></i><i></i></div></div>'; srcLoad(p.part, function () { draw(); }); } else draw();
    if (!had) {
      dragSheet(sh, sc, closeSrc);
      requestAnimationFrame(function () { requestAnimationFrame(function () { sh.classList.add('in'); sc.classList.add('in'); }); });
      sh.focus({ preventScroll: true }); hSync();
    }
  }
  function closeSrc(instant) {
    if (!srcOn()) return;
    var l = srcSh, sh = l.querySelector('.sheet'), sc = l.querySelector('.scrim'); l.closing = true; hSync();
    if (srcFrom && srcFrom.isConnected) srcFrom.focus({ preventScroll: true }); srcFrom = null;
    if (instant === true) return l.remove();
    sh.classList.remove('in'); sc.classList.remove('in'); sh.classList.add('out'); sc.classList.add('out');
    setTimeout(function () { l.remove(); }, 260);
  }

