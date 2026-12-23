  /* ---------- Путеводитель (bsa.research): экспедиция с молодым учёным.
     Перед чтением → остановки в тексте → вопросы → находки главы; вся книга — «Полевой дневник».
     Карточка остановки собрана из того же набора, что и BSA_FACT (знак, тон, сцена, источник). ---------- */
  var GR = 'bsa.research';
  function G() { return H.on(GR); }
  function gz(zone, ctx) { return G() ? H.zone(zone, ctx || {}).filter(function (x) { return x.formatId === GR; }) : []; }
  function gpage(p) { return gz('pages', p || {})[0] || null; }
  function gcmd(name, p) { return BSA.command(GR, name, p || {}); }
  // Маскот — молодой учёный, лоу-поли (нарисован в Codex, исходники design/guide-mascot/v3, сборка work/guide_mascot.py).
  // MASCOT — голова в круге; MPEEK — поза по пояс, «сидит на краю шторки»; MFIG — фигурка в рост.
  var GMA = 'assets/guide/';
  var MPOSE = { calm: 'w6-lean', think: 'w2-think', fact: 'w3-point', joy: 'w5-joy', hello: 'w1-hello', read: 'w4-book' };
  function MASCOT(s) { return '<span class="mascot mhead" style="width:' + s + 'px;height:' + s + 'px"><img src="' + GMA + 'icon-head.webp" alt="" decoding="async"></span>'; }
  function MPEEK(face, cls) { return '<img class="gpk' + (cls ? ' ' + cls : '') + '" src="' + GMA + (MPOSE[face] || MPOSE.calm) + '.webp" alt="" aria-hidden="true" decoding="async">'; }
  // Значки пяти образов: плоское «оригами» — фигура и тень на половине
  var GIMG = {
    drop: ['M60 12 L94 70 C100 92 82 108 60 108 C38 108 20 92 26 70 Z', 'M60 12 L60 108 C38 108 20 92 26 70 Z'],
    bread: ['M14 66 C16 40 38 30 60 30 C82 30 104 40 106 66 L96 92 L24 92 Z', 'M60 30 C38 30 16 40 14 66 L24 92 L60 92 Z'],
    lamp: ['M16 72 L38 60 L80 60 L106 70 L84 94 L40 94 Z M88 58 C104 46 100 32 90 18 C80 34 76 48 88 58 Z', 'M16 72 L38 60 L60 60 L60 94 L40 94 Z'],
    gate: ['M22 106 L22 52 C22 30 39 14 60 14 C81 14 98 30 98 52 L98 106 L76 106 L76 56 C76 46 69 38 60 38 C51 38 44 46 44 56 L44 106 Z', 'M22 106 L22 52 C22 30 39 14 60 14 L60 38 C51 38 44 46 44 56 L44 106 Z'],
    vine: ['M60 12 L84 18 L76 38 L60 32 L44 38 L36 18 Z M45 44 a13 13 0 1 0 .1 0 Z M75 44 a13 13 0 1 0 .1 0 Z M60 64 a13 13 0 1 0 .1 0 Z M60 86 a11 11 0 1 0 .1 0 Z', 'M60 12 L60 32 L44 38 L36 18 Z M45 44 a13 13 0 1 0 .1 0 Z']};
  function GIMGS(form, s) { var d = GIMG[form] || GIMG.drop; return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 120 120" aria-hidden="true"><path d="' + d[0] + '" fill="currentColor" opacity=".62"/><path d="' + d[1] + '" fill="currentColor"/></svg>'; }
  function gref(id) { var p = String(id).split('.'); return p[1] + ':' + p[2]; }
  // Текст реплики: ссылки «4:10» нажимаемы (ui-rules §1)
  function gText(t) {
    if (!t) return ''; var s = esc(t.text || t);
    (t.refs || []).forEach(function (r) { var l = gref(r); s = s.replace(l, '<button class="gref" data-act="g" data-g="ref" data-v="' + r + '">' + l + '</button>'); });
    return lr(s);
  }
  // Знак направления в своём тоне (тон задаёт класс fc-<dir> из карточки факта)
  function gSign(dir, s, cls) { return '<span class="gsg fc-' + dir + (cls ? ' ' + cls : '') + '">' + factIcon(dir, s || 18) + '</span>'; }
  // Шесть направлений: сколько найдено из скольких; которых в главе нет — приглушены
  function gSix(dirs, focus) {
    return '<ul class="gsix" aria-label="Находки по направлениям">' + FDIRS.map(function (d) {
      var x = dirs[d] || { n: 0, m: 0 };
      return '<li class="fc-' + d + (x.m ? '' : ' none') + (x.n ? ' has' : '') + ((focus || []).indexOf(d) >= 0 ? ' focus' : '') + '" aria-label="' + FDIR[d].name + ': ' + x.n + ' из ' + x.m + '">' +
        '<span class="gsg">' + factIcon(d, 20) + '</span><b>' + (x.m ? x.n + '<i>/' + x.m + '</i>' : '<i>—</i>') + '</b><em>' + FDIR[d].short + '</em></li>';
    }).join('') + '</ul>';
  }
  function gImg(n) { var b = H.on('bsa.illustrations') ? ill(n) : null; return b && b.image ? b : null; }
  function gThumb(n, cls) { var b = gImg(n); return '<span class="gpic' + (cls ? ' ' + cls : '') + (b ? '' : ' typo') + '" style="' + tintVars(n) + '">' + (b ? thumbHtml(b.image) : '') + '<b>' + n + '</b></span>'; }
  var GARR = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var GPIN = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.400-6.500 11-6.500 11z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="2.2" fill="currentColor"/></svg>';
  var GQ = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.200 8.600a3.900 3.900 0 1 1 5.400 3.600c-1.100.500-1.600 1.200-1.600 2.400v.600" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="19.6" r="1.7" fill="currentColor"/></svg>';
  var GOK = '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* --- данные: кэш до следующего изменения --- */
  var gPlanCache = null, gMarkCache = {}, gBookCache = {}, gDiaryCache = null;
  function gPlan() { if (!G()) return null; if (!gPlanCache) gPlanCache = gpage({}); return gPlanCache; }
  function gReset() { gPlanCache = null; gMarkCache = {}; gBookCache = {}; gDiaryCache = null; }
  // всё, из чего собраны эти кэши (прогресс, находки, ответы, настройки форматов), живёт в ядре — оно и сообщает об изменениях
  BSA.on('state', gReset);
  // дневник — вся книга целиком: считаем один раз и заранее, в свободную минуту
  function gDiary() { if (!G()) return null; return gDiaryCache || (gDiaryCache = gpage({ page: 'diary' })); }
  var gWarmT = 0;
  function gWarm() {
    clearTimeout(gWarmT);
    if (!G() || gDiaryCache) return;
    gWarmT = setTimeout(function () { (window.requestIdleCallback || setTimeout)(function () { gDiary(); }); }, 1200);
  }
  function gBook(n) { if (!gBookCache[n]) gBookCache[n] = gpage({ page: 'book', chapter: n }); return gBookCache[n]; }
  function gCtx(n) {
    var st = ui.gStep && ui.gStep.ch === n ? ui.gStep : null;
    if (!st) { var p = gPlan(), nx = p && p.next; if (nx && nx.chapterId === 'JHN.' + n) st = { id: nx.stepId, ch: n }; }
    return st ? { chapterId: 'JHN.' + n, mode: 'step', stepId: st.id } : { chapterId: 'JHN.' + n, mode: 'read' };
  }
  function gMarks(n) { var k = n + ':' + JSON.stringify(gCtx(n)); if (!gMarkCache[k]) gMarkCache[k] = gz('reader.gutter', gCtx(n)); return gMarkCache[k]; }
  function gAllMarks(n) { var k = 'all' + n; if (!gMarkCache[k]) gMarkCache[k] = gz('reader.gutter', { chapterId: 'JHN.' + n }); return gMarkCache[k]; }
  function gInline(n) { return gz('reader.inline', gCtx(n)); }
  function gDone(m) { return m.kind === 'question' ? !!m.answered : !!(m.open || H.isOpen('fact', m.id)); }
  function gStop(n, id) { var b = gBook(n); return b ? b.stops.filter(function (s) { return s.id === id; })[0] : null; }
  // Остановки и вопросы главы по порядку стихов — по ним идёт кнопка «Дальше»
  function gChain(n) {
    var b = gBook(n); if (!b) return [];
    return b.stops.map(function (s) { return { k: 'f', id: s.id, v: s.verseId }; }).concat(b.questions.map(function (q) { return { k: 'q', id: q.id, v: q.verseId }; }))
      .sort(function (a, c) { return vOf(a.v) - vOf(c.v) || (a.k === 'q' ? -1 : 1); });
  }

  /* --- значки на полях: знак направления остановки или «?» вопроса (не больше двух у стиха) --- */
  function gmInner(m, vid) {
    if (m.kind === 'question') return '<span class="gmk q' + (m.answered ? ' done' : '') + '">' + GQ + '</span>';
    var s = gStop(chOf(vid), m.id), dir = s ? s.dir : 'word', done = gDone(m);
    return '<span class="gmk fc-' + dir + (done ? ' done' : '') + (s && s.focus && !done ? ' focus' : '') + '">' + factIcon(dir, 16) + (done ? '<i>' + GOK + '</i>' : '') + '</span>';
  }
  function gGutter(v) {
    var n = chOf(v.id), ms = gMarks(n).filter(function (g) { return g.verseId === v.id; }).sort(function (a, b) { return (a.mark.kind === 'question' ? 0 : 1) - (b.mark.kind === 'question' ? 0 : 1); }).slice(0, 2);
    var h = ms.map(function (g) {
      var m = g.mark, on = gOpenNow && gOpenNow.id === m.id, s = m.kind === 'question' ? null : gStop(n, m.id);
      return '<button class="gm g' + (on ? ' on' : '') + '" data-act="g" data-g="' + (m.kind === 'question' ? 'q' : 'f') + '" data-id="' + esc(m.id) + '" data-v="' + v.id + '" aria-label="' +
        (m.kind === 'question' ? 'Вопрос к стиху ' + vOf(v.id) : 'Остановка у стиха ' + vOf(v.id) + (s ? ': ' + FDIR[s.dir].name : '')) + '">' + gmInner(m, v.id) + '</button>';
    }).join('');
    return h ? '<span class="gms">' + h + '</span>' : '';
  }

  /* --- шторка остановки и вопроса: стих остаётся виден над ней, учёный сидит на её краю --- */
  var gOpenNow = null, gPill = null;
  function gMarkBy(id, vid) {
    var f = function (g) { return g.mark.id === id; }, n = chOf(vid), r = gMarks(n).filter(f)[0] || gAllMarks(n).filter(f)[0];
    return r && r.mark;
  }
  function gRestoreVerses() {
    app.querySelectorAll('.v mark.g').forEach(function (m) { var v = m.closest('.v'); if (v) v.querySelector('p').innerHTML = '<sup>' + vOf(v.dataset.vid) + '</sup>' + verseText(VERSE[v.dataset.vid]); });
  }
  function gUnmarkButton(was) {
    var b = was && app.querySelector('.v[data-vid="' + was.vid + '"] .gm.g[data-id="' + was.id + '"]'); if (!b) return null;
    var m = gMarkBy(was.id, was.vid); b.classList.remove('on'); if (m) b.innerHTML = gmInner(m, was.vid);
    return b;
  }
  function gCloseCloud(keep, focus) {
    // шторка уезжает вниз и удаляется; .gone — чтобы новая шторка не путалась со старой, пока та уезжает
    app.querySelectorAll('.gsh:not(.out)').forEach(function (w) { w.classList.add('out'); var g = w.querySelector('.gcl'); if (g) g.classList.add('gone'); setTimeout(function () { w.remove(); }, 260); });
    gRestoreVerses(); gChipUnder(false);
    var was = gOpenNow; if (!keep) gOpenNow = null;
    var b = gUnmarkButton(was); if (b && focus) b.focus({ preventScroll: true });
  }
  function gOpenCloud(kind, id, vid, keepScroll) {
    laterFlush();
    var old = app.querySelector('.gsh:not(.out)'), prev = gOpenNow;
    gPillOff(); app.querySelectorAll('.shint').forEach(function (x) { x.remove(); });
    var m = gMarkBy(id, vid), sc = document.getElementById('rscroll'), row = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!m || !row) return;
    gRestoreVerses(); gOpenNow = null; gUnmarkButton(prev);
    if (kind === 'f' && !m.open && !H.isOpen('fact', id)) { gcmd('openFact', { factId: id }); gReset(); m = gMarkBy(id, vid); m.fresh = true; setTimeout(function () { gRefresh(chOf(vid)); }, 420); }  // находки в конце главы — после выезда шторки
    gOpenNow = { kind: kind, id: id, vid: vid };
    if (m.phrase && (!m.origin || m.origin.verseId === vid)) row.querySelector('p').innerHTML = '<sup>' + vOf(vid) + '</sup>' + verseText(VERSE[vid], m.phrase).replace('<mark class="ask">', '<mark class="ask g">');
    else row.querySelector('p').innerHTML = '<sup>' + vOf(vid) + '</sup><mark class="ask g">' + verseText(VERSE[vid]) + '</mark>';
    var btn = row.querySelector('.gm.g[data-id="' + id + '"]'); if (btn) { btn.classList.add('on'); btn.innerHTML = gmInner(m, vid); }
    var html = kind === 'q' ? gQuestionHtml(m, vid) : gStopHtml(m, vid), label = kind === 'q' ? 'Вопрос к стиху ' + gref(vid) : m.title;
    var w = old, d;
    if (w) {  // уже открыта — меняется только содержимое
      d = w.querySelector('.gcl'); d.innerHTML = html; d.scrollTop = 0;
      if (d.animate && !reduced()) d.firstElementChild.animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE_IN });
    } else {
      w = document.createElement('div'); w.className = 'gsh';
      w.innerHTML = '<div class="gcl gsheet" role="dialog" tabindex="-1">' + html + '</div>';
      (app.querySelector('.screen') || app).appendChild(w); d = w.querySelector('.gcl'); gSwipe(d);
    }
    d.setAttribute('aria-label', label); gChipUnder(true);
    if (!keepScroll) gShowVerse(sc, row, w);
    d.focus({ preventScroll: true });
  }
  function gChipUnder(on) { var c = document.getElementById('gchip'); if (c) c.classList.toggle('under', on); }
  // Маскот стоит внутри шторки и не закрывает стихи; поза — по тому, о чём находка
  var GPOSE = { power: 'calm', life: 'fact', faith: 'fact', nature: 'hello', word: 'read', people: 'calm' };
  function gMas(pose, cls) { return '<span class="gmas' + (cls ? ' ' + cls : '') + '">' + MPEEK(pose) + '</span>'; }
  // Открыли остановку или ответили — счётчики чипа и находки в конце главы обновляются на месте
  function gRefresh(n) {
    var b = gBook(n); if (!b) return;
    var f = document.querySelector('#end .gfind'); if (f) f.outerHTML = gFindings(b);
    var cs = document.querySelector('#end .ce-sum'); if (cs) cs.innerHTML = gSum(b);
    var c = document.querySelector('#gchip .gcount'); if (c) c.innerHTML = '<b>' + b.found + '</b>/' + b.total;
    var m = document.querySelector('#gchip .gcmini'); if (m) m.setAttribute('aria-label', 'Путеводитель главы: найдено ' + b.found + ' из ' + b.total);
  }
  // Стих целиком между липкой шапкой и макушкой учёного
  function gShowVerse(sc, row, w) {
    var rt = row.getBoundingClientRect().top - sc.getBoundingClientRect().top, hb = row.offsetHeight;
    var vis = w.offsetTop - sc.offsetTop - 10, top = voicesOn() ? 138 : 104;
    if (rt >= top && rt + hb <= vis) return;
    var want = Math.max(top, Math.min(rt, vis - hb));
    ui.gJump = Date.now() + 1500;
    sc.scrollTo({ top: Math.max(0, sc.scrollTop + rt - want), behavior: reduced() ? 'auto' : 'smooth' });
  }
  function gNavRow(kind, id, vid) {
    var chain = gChain(chOf(vid)), i = -1; chain.forEach(function (x, k) { if (x.id === id) i = k; });
    var same = chain.filter(function (x) { return x.k === kind; }), num = 0; same.forEach(function (x, k) { if (x.id === id) num = k + 1; });
    var nx = chain[i + 1], here = nx && nx.v === vid, ns = here && nx.k === 'f' ? gStop(chOf(vid), nx.id) : null;
    // следующая находка на этом же стихе: вместо номера стиха — её знак и короткое имя
    var to = !here ? 'Дальше · стих ' + (nx ? vOf(nx.v) : '') : 'Ещё здесь · ' + (ns ? factIcon(ns.dir, 16) + FDIR[ns.dir].short : 'вопрос');
    return '<div class="gnav2"><span>' + (kind === 'q' ? 'Вопрос ' : 'Остановка ') + num + ' из ' + same.length + '</span>' +
      (nx ? '<button class="gnext" data-act="g" data-g="next" data-k="' + nx.k + '" data-id="' + esc(nx.id) + '" data-v="' + nx.v + '">' + to + GARR + '</button>' : '<button class="gnext" data-act="g" data-g="toend">Находки главы' + GARR + '</button>') + '</div>';
  }
  function gHead(cls) { return '<button class="gcx" data-act="g" data-g="close" aria-label="Закрыть">' + I('close', 18, 'currentColor', 2.4) + '</button>'; }
  function gQuestionHtml(m, vid) {
    var a = m.answered, ao = a && a.option;
    var h = '<div class="gbody gqs"><span class="gkick">Вопрос к стиху ' + gref(vid) + '</span><div class="gask">' + gMas(a ? 'joy' : 'think') + '<p class="gq">' + esc(m.text) + '</p></div><div class="gopts">' +
      m.options.map(function (o) { return '<button class="gopt' + (ao === o.id ? ' on' : '') + '" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="' + o.id + '" aria-pressed="' + (ao === o.id) + '"><i aria-hidden="true">' + GOK + '</i>' + esc(o.label) + '</button>'; }).join('') +
      (m.own ? '<button class="gopt own' + (ao === 'own' ? ' on' : '') + '" data-act="g" data-g="own"' + (ao === 'own' ? ' hidden' : '') + '>Своими словами</button><div class="gown"' + (ao === 'own' ? '' : ' hidden') + '><textarea rows="3" maxlength="500" placeholder="Твой ответ виден только тебе" aria-label="Ответ своими словами">' + esc(ao === 'own' ? a.text || '' : '') + '</textarea><button class="btn sm quiet" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="own">Сохранить</button></div>' : '') + '</div>';
    if (a) h += '<p class="gsaved" role="status">' + GOK + 'Записано в дневник</p>' + (m.reply ? '<div class="grep"><b>Пометка на полях</b><p>' + gText(m.reply) + '</p></div>' : '');
    return h + '</div>' + gNavRow('q', m.id, vid) + gHead();
  }
  function gStopHtml(m, vid) {
    var n = chOf(vid), s = gStop(n, m.id), dir = s ? s.dir : 'word', d = FDIR[dir], cert = s && fcCert(s);
    var v = 0; if (s) gBook(n).stops.some(function (x) { if (x.id === s.id) return true; if (x.dir === dir) v++; return false; });
    var src = (m.sources || []).filter(function (x) { return x.ref || x.title; });
    return '<div class="gbody fcsheet fc-' + dir + '">' + fcPic(dir, v % 3) + '<div class="fc-b"><div class="fc-h"><span class="fc-mark">' + factIcon(dir, 20) + '</span><span class="fc-dir">' + d.name + '<em>стих ' + gref(m.origin ? m.origin.verseId : vid) + '</em></span>' + gMas(m.fresh ? 'joy' : GPOSE[dir] || 'fact', m.fresh ? 'hop' : '') + '</div>' +
      '<h2 class="fc-t">' + esc(m.title) + '</h2>' + (m.body || []).map(function (p) { return '<p class="fc-s">' + lr(esc(p)) + '</p>'; }).join('') +
      (cert ? '<p class="fc-note"><b>' + cert[0].charAt(0).toUpperCase() + cert[0].slice(1) + '.</b> ' + cert[1] + '</p>' : '') +
      (src.length ? '<details class="gsrc" ontoggle="if(this.open)this.scrollIntoView({block:\'nearest\'})"><summary>Источники · ' + src.length + I('down', 14, 'currentColor', 2.4) + '</summary><div class="fc-sources"><ul>' + src.map(function (x) { return '<li><b>' + esc(x.ref || '') + '</b>' + (x.title ? '<span>' + esc(x.title) + '</span>' : '') + (x.text ? '<blockquote>' + x.text.map(function (t) { return '<p><sup>' + esc(t[0]) + '</sup>' + esc(t[1]) + '</p>'; }).join('') + '</blockquote>' : '') + '</li>'; }).join('') + '</ul></div></details>' : '') +
      (m.event && H.on('bsa.research') ? '<button class="gev" data-act="g" data-g="chron">В хронике: «' + esc(m.event.title) + '»' + I('right', 14, 'currentColor', 2.4) + '</button>' : '') +
      (m.fresh ? '<p class="gsaved" role="status">' + GOK + 'Новая находка записана в дневник</p>' : '') + '</div></div>' + gNavRow('f', m.id, vid) + gHead();
  }
  function gSwipe(d) {
    var y0 = null;
    d.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('.gmas'); if (g) { g.classList.remove('nod', 'hop'); void g.offsetWidth; g.classList.add('nod'); } });
    d.addEventListener('touchstart', function (e) { var b = d.querySelector('.gbody'); y0 = b && b.scrollTop > 0 ? null : e.touches[0].clientY; }, { passive: true });
    d.addEventListener('touchend', function (e) { if (y0 != null && e.changedTouches[0].clientY - y0 > 70) gCloseCloud(); y0 = null; }, { passive: true });
  }
  function gPillOn() { gPillOff(); if (!gOpenNow) return; gPill = gOpenNow; var d = document.createElement('button'); d.className = 'gpill'; d.setAttribute('data-act', 'g'); d.setAttribute('data-g', 'back'); d.innerHTML = MASCOT(26) + 'Вернуться к стиху ' + gref(gPill.vid); (app.querySelector('.screen') || app).appendChild(d); setTimeout(function () { if (d.isConnected) d.remove(); }, 20000); }
  function gPillOff() { var p = app.querySelector('.gpill'); if (p) p.remove(); }
  // Открыть остановку откуда угодно: из «перед чтением», из находок, из дневника
  function gGoto(kind, id, vid) {
    var n = chOf(vid), here = document.getElementById('rscroll') && !ui.stack.length && ui.tab === 'bible' && ui.ch === n && ui.chTab === 'text' && ui.marks;
    closeSheet(true); ui.gIntro[n] = 1;
    var chip = document.getElementById('gchip'); if (chip) chip.classList.add('mini');
    if (here) { gOpenCloud(kind, id, vid); return; }
    if (!ui.marks) { ui.marks = true; saveUi(); }
    goRead(n, vid, 1); setTimeout(function () { gOpenCloud(kind, id, vid); }, 460);
  }

  /* --- «Перед чтением: где мы» --- */
  function gQuiet() { var p = gPlan(); return !!(p && p.settings && p.settings.mascot === 'quiet'); }
  function gChipHtml(n) {
    var b = G() && !gQuiet() && gBook(n); if (!b || !b.total) return '';
    var intro = !ui.gIntro[n];
    return '<div class="gchip cov' + (intro ? '' : ' mini') + '" id="gchip">' +
      '<button class="gcfull" data-act="g" data-g="intro" data-ch="' + n + '">' + MASCOT(40) + '<span class="t"><b>Перед чтением: где мы</b><span>' + esc(b.title) + '</span></span>' + I('up', 18, 'currentColor', 2.4) + '</button>' +
      '<button class="gcmini" data-act="g" data-g="intro" data-ch="' + n + '" aria-label="Путеводитель главы: найдено ' + b.found + ' из ' + b.total + '">' + MASCOT(36) + '<span class="gcount"><b>' + b.found + '</b>/' + b.total + '</span></button></div>';
  }
  function gStopRow(s, extra) {
    return '<li><button class="gstop fc-' + s.dir + '" data-act="g" data-g="goto" data-k="f" data-id="' + esc(s.id) + '" data-v="' + s.verseId + '">' + gSign(s.dir, 20) +
      '<span class="t"><b>' + esc(s.title) + '</b><span>стих ' + gref(s.verseId) + ' · ' + FDIR[s.dir].name + (extra ? ' · <em>' + extra + '</em>' : '') + '</span></span>' + I('right', 16, 'currentColor', 2.4) + '</button></li>';
  }
  function gIntroSheet(n) {
    var b = gBook(n); if (!b) return;
    ui.gIntro[n] = 1; var chip = document.getElementById('gchip'); if (chip) chip.classList.add('mini');
    var p = gPlan() || {}, nx = p.next, away = nx && p.onboarded && +nx.chapterId.split('.')[1] !== n;
    var watch = b.watch.map(function (id) { return b.stops.filter(function (s) { return s.id === id; })[0]; });
    var st = gInline(n).filter(function (x) { return (x.block || {}).type === 'guideStep' && !x.block.offPlan; })[0], hook = st && st.block.hook, hint = st && st.block.hint;
    openSheet('<div class="pad gintro"><header class="gi-h"><div><span class="gkick">Перед чтением: где мы</span><span class="meta">Иоанн ' + n + ' · ' + esc(b.area) + '</span></div>' + MPEEK('hello') + '</header><h2>' + esc(b.title) + '</h2>' +
      '<p class="gwhen">' + GPIN + esc(b.when) + '</p><p class="gctx">' + esc(b.ctx) + '</p><p class="gctxsrc">' + lr(esc(b.ctxSrc)) + '</p>' +
      '<h3>За чем следить</h3><ol class="glist">' + watch.map(function (s) { return gStopRow(s, s.focus ? 'твой интерес' : ''); }).join('') + '</ol>' +
      (hook ? '<p class="ghook"><b>Мысль в дорогу</b>' + esc(hook.text) + '</p>' : '') +
      (hint && H.on(hint.formatId) ? '<button class="grow" data-act="open" data-open="' + esc(hint.open) + '" data-params="' + esc(JSON.stringify(hint.params || {})) + '">' + I(hint.formatId === 'bsa.map' ? 'map' : 'person', 20, 'currentColor', 1.8) + '<span>' + esc(hint.text) + '</span>' + I('right', 16, 'currentColor', 2.4) + '</button>' : '') +
      (away ? '<button class="grow" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">' + I('book', 20, 'currentColor', 1.8) + '<span>По плану ты на ' + esc(nx.label) + '</span>' + I('right', 16, 'currentColor', 2.4) + '</button>' : '') +
      '<div class="gacts"><button class="btn w" data-act="g" data-g="gostart">Читать главу</button><button class="glink" data-act="g" data-g="plan">Полевой дневник</button></div></div>', { label: 'Перед чтением: где мы' });
    if (hint) gcmd('seen', { kind: 'hint', id: hint.formatId });
  }

  /* --- конец шага плана: короткая плашка снизу --- */
  function gStepEnd(n) {
    var sm = gInline(n).filter(function (x) { return (x.block || {}).type === 'guideSummary'; })[0]; if (!sm) return;
    var b = sm.block; if (ui.gShown[b.stepId]) return; ui.gShown[b.stepId] = 1;
    gcmd('stepDone', { stepId: b.stepId }); gReset();
    hintAdd(function () { gPlaque(b); return true; });
  }
  function gCnt() { var r = H.readCount(); return 'Прочитано ' + r + ' из ' + LAST + ' ' + plural(LAST, 'главы', 'глав', 'глав') + ' · осталось ' + (LAST - r); }
  function gPlaque(b) {
    var o = app.querySelector('.gpq'); if (o) o.remove(); var c = document.getElementById('gchip'); if (c) c.remove();
    var nx = b.next, d = document.createElement('div'); d.className = 'gpq'; d.setAttribute('role', 'status');
    var cur = ((b.chapter || {}).events || []).filter(function (e) { return e.state === 'current'; })[0];
    d.innerHTML = MASCOT(36) + '<span class="t"><b>' + (b.finale ? 'Книга прочитана до конца' : 'Пройдено' + (cur ? ': ' + esc(cur.title) : '')) + '</b><span>' + (b.image ? 'Новое место образа «' + esc(b.image.title) + '»' : nx ? 'Дальше: ' + esc(nx.title || nx.label) : gCnt()) + '</span></span>' +
      (b.finale ? '<button class="gl" data-act="g" data-g="scene" data-id="finale">Оглянуться</button>' : nx ? '<button class="gl" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">Дальше</button>' : '') +
      '<button class="gx" data-act="g" data-g="pqclose" aria-label="Закрыть">' + I('close', 18, 'currentColor', 2.4) + '</button>';
    var y0 = 0; d.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    d.addEventListener('touchend', function (e) { if (e.changedTouches[0].clientY - y0 > 36) d.remove(); }, { passive: true });
    (app.querySelector('.screen') || app).appendChild(d); pqEnd();
  }
  // у конца главы плашка не закрывает находки, «дверь» и «Читать главу N»
  function pqEnd() {
    if (later) return;
    var sc = document.getElementById('rscroll'), end = document.getElementById('end'); if (!sc || !end) return;
    var atEnd = sc.scrollTop + sc.clientHeight > end.offsetTop + 80;
    var q = app.querySelector('.gpq'), c = document.getElementById('gchip');
    if (q) q.classList.toggle('off', atEnd);
    if (c) c.classList.toggle('away', atEnd);
  }
  // Читалка: чип появляется вместе с текстом и сам сжимается в кружок, когда читатель пошёл дальше
  function gWireReader() {
    var sc = document.getElementById('rscroll'); if (!sc || !G() || ui.chTab !== 'text') return;
    gWarm();
    var n = ui.ch, ctx = gCtx(n), shownAt = null;
    var inl = gInline(n), st = inl.filter(function (x) { return (x.block || {}).type === 'guideStep' && !x.block.offPlan; })[0], sm = inl.filter(function (x) { return (x.block || {}).type === 'guideSummary'; })[0];
    function reached(vid) { var r = sc.querySelector('.v[data-vid="' + vid + '"]'); if (!r || later) return false; return r.getBoundingClientRect().bottom < sc.getBoundingClientRect().top + sc.clientHeight * .5; }
    function chipState() {
      var c = document.getElementById('gchip'); if (!c) return;
      var cov = sc.scrollTop < 240; c.classList.toggle('cov', cov);
      if (cov) return;
      if (shownAt == null) shownAt = sc.scrollTop;
      else if (Math.abs(sc.scrollTop - shownAt) > 320 && !c.classList.contains('mini')) { c.classList.add('mini'); ui.gIntro[n] = 1; }
    }
    chipState(); pqEnd(); laterThen(pqEnd);
    sc.addEventListener('scroll', function () {
      chipState(); if (hintQ.length) hintPump();
      pqEnd();
      if (ctx.mode === 'step' && st && sm && Date.now() > (ui.gJump || 0) && reached(sm.after)) gStepEnd(n);
      if (gPill && Math.abs(sc.scrollTop - (gPill.y || (gPill.y = sc.scrollTop))) > 1400) { gPillOff(); gPill = null; }
    }, { passive: true });
  }

  /* --- находки главы: общий блок для конца главы и дневника --- */
  function gFactObj(s) {
    var hist = s.sources.some(function (x) { return x.external; });
    return { title: s.title, short: s.short, body: null, dir: s.dir, certainty: s.certainty, src: hist ? 'history' : 'scripture', verseId: s.origin, sources: s.sources };
  }
  // пока ничего не открыто — не «0», а сколько ждёт в тексте
  function gTally(found, total, where) {
    return '<p class="gtally"><b>' + (found || total) + '</b><span>' + (found ? 'из ' + total + ' ' + plural(total, 'находки', 'находок', 'находок') + ' ' + where : plural(total, 'находка ждёт', 'находки ждут', 'находок ждут') + ' в тексте') + '</span></p>';
  }
  function gFindings(b) {
    var open = b.stops.filter(function (s) { return s.open; }), shut = b.stops.filter(function (s) { return !s.open; });
    var ans = b.questions.filter(function (q) { return q.answered; }).length;
    var h = '<div class="gfind">' + gTally(b.found, b.total, 'главы') + gSix(b.dirs);
    if (open.length) h += '<div class="gfl">' + factList(open.map(function (s) {
      var f = gFactObj(s), full = gAllMarks(b.n).filter(function (g) { return g.mark.id === s.id; })[0];
      f.body = full ? full.mark.body : [s.short]; return f;
    }), { size: 'row' }) + '</div>';
    // две находки на одном стихе подписываем направлением, а если и оно одно — названием
    var twins = {}; shut.forEach(function (s) { twins[s.verseId] = (twins[s.verseId] || 0) + 1; twins[s.verseId + s.dir] = (twins[s.verseId + s.dir] || 0) + 1; });
    if (shut.length) h += '<h3>' + (open.length ? 'Ещё не открыты' : 'Ждут в тексте') + '</h3><p class="ghint">Нажми — окажешься у нужного стиха.</p><ul class="gmiss">' + shut.map(function (s) {
      var two = twins[s.verseId] > 1;
      var name = twins[s.verseId + s.dir] > 1 && s.title ? s.title : FDIR[s.dir].short;
      return '<li' + (two ? ' class="gtwin"' : '') + '><button class="fc-' + s.dir + '" data-act="g" data-g="goto" data-k="f" data-id="' + esc(s.id) + '" data-v="' + s.verseId + '" aria-label="Стих ' + gref(s.verseId) + ': ' + FDIR[s.dir].name + '">' + factIcon(s.dir, 18) + '<b>' + gref(s.verseId) + '</b>' + (two ? '<em>' + esc(name) + '</em>' : '') + '</button></li>';
    }).join('') + '</ul>';
    if (b.questions.length) h += '<h3>Вопросы · ' + ans + ' из ' + b.questions.length + '</h3><ul class="gqlist">' + b.questions.map(function (q) {
      var a = q.answered, t = a ? (a.option === 'own' ? a.text : a.label) : '';
      return '<li><button data-act="g" data-g="goto" data-k="q" data-id="' + esc(q.id) + '" data-v="' + q.verseId + '"><span class="gmk q' + (a ? ' done' : '') + '">' + (a ? GOK : GQ) + '</span><span class="t"><b>' + esc(q.text) + '</b><span>' + (a ? '«' + esc(t) + '»' : 'стих ' + gref(q.verseId) + ' · ждёт твоего ответа') + '</span></span></button></li>';
    }).join('') + '</ul>';
    return h + '</div>';
  }
  function gEvening(b) {
    var a = b.evening.answer;
    return '<div class="geve"><span class="gkick">Вопрос на вечер</span><p class="gq">' + esc(b.evening.text) + '</p><textarea rows="3" maxlength="500" placeholder="Можно записать здесь — видно только тебе" aria-label="Вопрос на вечер">' + esc(a) + '</textarea>' +
      '<div class="geve-r"><span class="gsaved" role="status">' + (a ? GOK + 'Записано в дневник' : '') + '</span><button class="btn sm quiet" data-act="g" data-g="evsave" data-ch="' + b.n + '">Сохранить</button></div></div>';
  }
  function gImagesHere(b) {
    if (!b.images.length) return '';
    return '<div class="gimhere">' + b.images.map(function (t) {
      return '<button class="grow" data-act="g" data-g="image" data-id="' + t.id + '"><span class="gim-i">' + GIMGS(t.form, 20) + '</span><span>Образ «' + esc(t.title) + '» здесь: ' + t.refs.slice(0, 4).map(gref).join(', ') + (t.refs.length > 4 ? ' …' : '') + '</span>' + I('right', 16, 'currentColor', 2.4) + '</button>';
    }).join('') + '</div>';
  }
  // один вопрос к концу главы: «на вечер»; поле раскрывается по желанию
  function gAsk(b) {
    var a = b.evening.answer;
    return '<div class="geve ce-q"><header><p class="gq">' + esc(b.evening.text) + '</p>' + MPEEK(a ? 'joy' : 'think', 'ceq') + '</header>' +
      (a ? '' : '<button class="ce-write" data-act="g" data-g="evopen">Записать ответ</button>') +
      '<div class="ce-pad"' + (a ? '' : ' hidden') + '><textarea rows="3" maxlength="500" placeholder="Видно только тебе" aria-label="' + esc(b.evening.text) + '">' + esc(a) + '</textarea>' +
      '<div class="geve-r"><span class="gsaved" role="status">' + (a ? GOK + 'Записано в дневник' : '') + '</span><button class="btn sm quiet" data-act="g" data-g="evsave" data-ch="' + b.n + '">Сохранить</button></div></div></div>';
  }
  function gSum(b) {
    return '<span class="ce-dirs" aria-hidden="true">' + FDIRS.filter(function (k) { return b.dirs[k] && b.dirs[k].m; }).map(function (k) { return '<i class="fc-' + k + (b.dirs[k].n ? ' has' : '') + '">' + factIcon(k, 14) + '</i>'; }).join('') + '</span>' +
      '<span class="ce-n">Найдено ' + b.found + ' из ' + b.total + '</span>';
  }
  function gEnd(n) {
    var f = gz('chapter.footer', gCtx(n)).filter(function (x) { return (x.block || {}).type === 'guidePath'; })[0]; if (!f) return '';
    var b = f.block.book, read = H.isRead(n);
    return '<section class="gend chend" id="end"><header class="ce-h"><span class="ok' + (read ? ' on' : '') + '">' + I('check', 18, 'currentColor', 2.6) + '</span><h2 data-done="Глава ' + n + ' прочитана">' + (read ? 'Глава ' + n + ' прочитана' : 'Конец главы ' + n) + '</h2></header>' +
      (n === LAST ? '' : lastLine(n)) + gAsk(b) +
      '<details class="ce-more"><summary><span class="ce-t"><b>Находки главы</b><span class="ce-sum">' + gSum(b) + '</span></span>' + I('down', 16, 'currentColor', 2.4) + '</summary><div class="ce-deep">' +
      gFindings(b) + gImagesHere(b) + meetBtn(n) +
      (n === LAST ? '<button class="btn w quiet" data-act="g" data-g="scene" data-id="finale">Оглянуться на книгу</button>' : '') +
      '<button class="gto" data-act="g" data-g="plan">Открыть полевой дневник' + GARR + '</button></div></details></section>';
  }
  // шторка главы из дневника
  function gChapterSheet(n) {
    var b = gBook(n); if (!b) return; var art = gImg(n);
    openSheet('<div class="gchs" style="' + tintVars(n) + '"><div class="gchs-h' + (art ? '' : ' typo') + '">' + (art ? '<img decoding="async" src="' + art.image + '" alt=""' + coverAttrs(art) + '>' : '') + '<span class="shade"></span><div><b class="gnum">' + n + '</b><h2>' + esc(b.title) + '</h2><span>' + esc(b.when) + '</span></div></div>' +
      '<div class="pad"><p class="gctx">' + esc(b.ctx) + '</p><p class="gctxsrc">' + lr(esc(b.ctxSrc)) + '</p>' + gFindings(b) + gEvening(b) + gImagesHere(b) +
      '<button class="btn w" data-act="read" data-ch="' + n + '">' + (b.read ? 'Перечитать' : 'Читать') + ' главу ' + n + '</button></div></div>', { label: 'Глава ' + n + ': ' + b.title, cls: 'hero', re: function () { gChapterSheet(n); } });
  }
  // образ: линия мест через всю книгу
  function gImageSheet(id) {
    var d = gDiary(); if (!d) return;
    var t = d.images.filter(function (x) { return x.id === id; })[0]; if (!t) return;
    var prev = 0;
    openSheet('<div class="pad gims"><header><span class="gim-big">' + GIMGS(t.form, 44) + '</span><div><span class="gkick">Образ ' + t.n + ' из ' + d.images.length + '</span><h2>' + esc(t.title) + '</h2><span class="meta">встретилось ' + t.met + ' из ' + t.total + ' мест</span></div></header>' +
      '<h3>Из быта того времени</h3><p class="gctx">' + lr(esc(t.about)) + '</p>' +
      '<h3>Линия по книге</h3><ol class="gline">' + t.places.map(function (p) {
        var first = p.chapter !== prev; prev = p.chapter;
        return '<li class="' + (p.met ? 'met' : '') + '"><button data-act="goverse" data-id="' + p.ref + '"><b>' + gref(p.ref) + '</b>' + (p.met ? '<span>' + esc(p.text) + '</span>' : '<span>' + (first ? 'Глава ' + p.chapter + ' · ' + esc(chName(p.chapter)) : 'впереди') + '</span>') + '</button></li>';
      }).join('') + '</ol><p class="ghook"><b>Вопрос к образу</b>' + esc(t.question) + '</p></div>', { label: 'Образ: ' + t.title, re: function () { gImageSheet(id); } });
  }

  /* --- Полевой дневник --- */
  function gMenuBtn() { return '<button class="glass" data-act="g" data-g="menu" aria-label="Ещё"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg></button>'; }
  function gPage(cls, body, right) {
    return '<div class="screen ' + cls + '"><div class="scroll">' + body + '<div class="pad-nav"></div></div><div class="ptop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span class="ptt"></span>' + (right || '') + '</div></div>';
  }
  function gHero(d) {
    if (d.finished) {
      return '<article class="ghero end"><div class="ghero-art typo" style="' + tintVars(21) + '">' + MPEEK('joy') + '</div><div class="ghero-b"><h2>Книга пройдена</h2><p class="meta">Все главы позади — можно оглянуться.</p><button class="btn w" data-act="g" data-g="scene" data-id="finale">Оглянуться на книгу</button></div></article>';
    }
    var n = d.current || 1, c = d.chapters[n - 1], art = gImg(n), nx = d.next;
    return '<article class="ghero" style="' + tintVars(n) + '"><button class="ghero-art' + (art ? '' : ' typo') + '" data-act="g" data-g="chapter" data-id="' + n + '" aria-label="Записи главы ' + n + ': ' + esc(c.title) + '">' + (art ? '<img decoding="async" src="' + art.image + '" alt=""' + coverAttrs(art) + '>' : '') + '<span class="shade"></span>' +
      '<span class="ghero-t"><b class="gnum">' + n + '</b><span class="gname">' + hyName(c.title).replace(/ (и|а|в|о|у|с|к) /g, ' $1&nbsp;') + '</span><span class="gwh">' + esc(c.when) + '</span></span></button>' +
      '<div class="ghero-b">' + gSix(c.dirs, d.focus) + (nx ? '<button class="btn w" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">' + esc(nx.cta) + ' · ~' + nx.minutes + ' мин' + GARR + '</button><p class="gnxt">' + esc(nx.label) + (nx.title !== nx.label ? ' · ' + esc(nx.title) : '') + '</p>' : '') + '</div></article>';
  }
  function gChapRow(c, d) {
    var note = d.notes.filter(function (x) { return x.chapter === c.n; })[0];
    return '<li><button class="gch' + (c.n === d.current ? ' cur' : '') + (c.read ? ' read' : '') + '" data-act="g" data-g="chapter" data-id="' + c.n + '">' + gThumb(c.n) +
      '<span class="t"><b>' + hyName(c.title) + '</b><span class="gwh">' + esc(c.when) + '</span><span class="gmini" aria-label="Находки: ' + c.found + ' из ' + c.total + '">' +
      FDIRS.filter(function (k) { return c.dirs[k]; }).map(function (k) { return '<i class="fc-' + k + (c.dirs[k].n ? ' has' : '') + '">' + factIcon(k, 15) + '</i>'; }).join('') +
      '<em>' + c.found + ' из ' + c.total + '</em></span>' + (note ? '<q>' + esc(note.answer) + '</q>' : '') + '</span></button></li>';
  }
  function gNoteHtml(x) {
    return '<li><button data-act="' + (x.verseId ? 'goverse" data-id="' + x.verseId : 'g" data-g="chapter" data-id="' + x.chapter) + '"><span class="gkick">' + (x.evening ? 'Вопрос на вечер · глава ' + x.chapter : 'Ин ' + gref(x.verseId)) + '</span><b>' + esc(x.question) + '</b><q>' + esc(x.answer) + '</q></button></li>';
  }
  function pageDiary() {
    var d = gDiary(); if (!d) return titled('Путеводитель', '<div class="empty">Включи формат «Путеводитель» в Мастерской</div>');
    var seenImg = (gPlan() || {}).pendingImages || [], fresh = {}; seenImg.forEach(function (x) { fresh[x.id] = 1; });
    var h = '<header class="gdh"><h1>Полевой дневник</h1><p>Евангелие от Иоанна · прочитано ' + d.read + ' из ' + LAST + '</p>' +
      '<div class="gseg" role="img" aria-label="Прочитано ' + d.read + ' из ' + LAST + ' ' + plural(LAST, 'главы', 'глав', 'глав') + '">' + d.chapters.map(function (c) { return '<i class="' + (c.read ? 'on' : c.n === d.current ? 'now' : '') + '"></i>'; }).join('') + '</div></header>';
    h += gHero(d);
    h += '<section class="gsec"><div class="gsh2"><h2>Пять образов</h2><span>' + d.images.reduce(function (a, t) { return a + t.met; }, 0) + ' из ' + d.images.reduce(function (a, t) { return a + t.total; }, 0) + ' мест</span></div><ul class="gimrow">' + d.images.map(function (t) {
      return '<li><button class="' + (t.met ? 'met' : '') + '" data-act="g" data-g="image" data-id="' + t.id + '" aria-label="Образ «' + esc(t.title) + '»: ' + t.met + ' из ' + t.total + ' мест' + (fresh[t.id] ? ', новое' : '') + '"><span class="gim-r" style="--p:' + Math.round(100 * t.met / t.total) + '">' + GIMGS(t.form, 26) + (fresh[t.id] ? '<em></em>' : '') + '</span><b>' + esc(t.title === 'Пастух и дверь' ? 'Пастух' : t.title) + '</b><span>' + t.met + ' из ' + t.total + '</span></button></li>';
    }).join('') + '</ul></section>';
    h += '<section class="gsec"><div class="gsh2"><h2>Раскоп</h2><span>' + d.found + ' из ' + d.total + ' находок</span></div>' + d.areas.map(function (a) {
      return '<h3 class="garea">' + esc(a.title) + '<span>главы ' + a.from + '–' + a.to + '</span></h3><ul class="gchl">' + d.chapters.slice(a.from - 1, a.to).map(function (c) { return gChapRow(c, d); }).join('') + '</ul>';
    }).join('') + '</section>';
    var notes = d.notes.slice().reverse(), all = ui.gNotesAll || notes.length <= 4;
    h += '<section class="gsec"><div class="gsh2"><h2>Мои записи</h2><span>' + notes.length + '</span></div>' + (notes.length ? '<ul class="gnotes">' + (all ? notes : notes.slice(0, 4)).map(gNoteHtml).join('') + '</ul>' + (all ? '' : '<button class="gto" data-act="g" data-g="notesall">Показать все записи · ' + notes.length + GARR + '</button>') :
      '<div class="gempty2">' + MPEEK('think') + '<p>Пока пусто. Ответы на вопросы у стихов и на «вопрос на вечер» соберутся здесь.</p></div>') + '</section>';
    h += '<section class="gsec gends">' + (d.finished ? '' : '<button class="grow" data-act="g" data-g="scene" data-id="finale">' + I('book', 20, 'currentColor', 1.8) + '<span>Оглянуться на книгу</span>' + I('right', 16, 'currentColor', 2.4) + '</button>') +
      '<button class="grow" data-act="g" data-g="chron">' + I('fchrono', 20, 'currentColor', 1.8) + '<span>Хроника событий</span>' + I('right', 16, 'currentColor', 2.4) + '</button></section>';
    return gPage('gdiary', h, gMenuBtn());
  }
  function pageGuide(prm) {
    prm = prm || {};
    if (prm.page === 'chronicle') return pageGChron();
    if (prm.page === 'scene') return pageGScene(prm.scene || 'onboard');
    var p = gPlan(); if (!p) return titled('Путеводитель', '<div class="empty">Включи формат «Путеводитель» в Мастерской</div>');
    if (!p.onboarded && !p.started) return pageGScene('onboard');  // знакомство — только пока Путеводитель не начат
    return pageDiary();
  }
  // Новое место образа отмечено точкой в дневнике — без всплывающих окон поверх
  function gAfterPlan() {
    var p = gPlan(); if (!p || !(p.pendingImages || []).length) return;
    p.pendingImages.forEach(function (t) { gcmd('seen', { kind: 'scene', id: t.id }); }); gReset();
  }

  /* --- Хроника: ответы скрыты, только найденные факты --- */
  function pageGChron() {
    var c = gpage({ page: 'chronicle' }); if (!c) return titled('Хроника', '');
    var chs = c.chapters || [], evn = chs.reduce(function (x, ch) { return x + ch.events.length; }, 0);
    var body = '<header class="gdh gchrh"><div><h1>Хроника</h1><p>' + (chs.length ? chs.length + ' ' + plural(chs.length, 'глава', 'главы', 'глав') + ' · ' + evn + ' ' + plural(evn, 'событие', 'события', 'событий') + ', от последних к первым' : 'События пройденных шагов') + '</p></div>' + (chs.length ? gMas('read') : '') + '</header>';
    if (!chs.length) body += '<div class="gempty2">' + MPEEK('read') + '<p>Здесь появятся события, когда пройдёшь первый шаг.</p></div>';
    body += '<div class="grail chron">' + chs.map(function (ch) {
      var art = gImg(ch.chapter);
      return '<button class="gchap' + (art ? ' art' : '') + '" data-act="g" data-g="chapter" data-id="' + ch.chapter + '"' + (art ? '' : ' style="' + tintVars(ch.chapter) + '"') + '>' + (art ? '<img loading="lazy" decoding="async" data-inset="0,.34" src="' + esc(art.image) + '" alt="">' : '') +
        '<span><i>' + ch.chapter + '</i><b>' + esc(ch.title || 'Глава ' + ch.chapter) + '</b></span></button>' + ch.events.map(function (e) {
        var ppl = H.on('bsa.dossier') ? (e.people || []).filter(function (p) { return ent(p).type === 'person'; }) : [];
        return '<div class="gnode done"><span class="gdot">' + I('check', 11, 'currentColor', 3.4) + '</span><span class="x"><b>' + esc(e.title) + '</b><span class="meta">' + esc(e.label) + (e.place && H.on('bsa.map') ? ' · ' + esc(ent(e.place).name) : '') + '</span>' +
          (e.thought ? '<p class="gcth">' + lr(esc(e.thought.text || e.thought)) + '</p>' : '') +
          (e.answer ? '<button class="gansb" data-act="g" data-g="ansshow">Твой ответ · показать</button><span class="gansv" hidden>«' + esc(e.answer.text || e.answer.label) + '»</span>' : '') +
          ((e.facts || []).length ? '<span class="gfcs">' + e.facts.map(function (f) { return '<button class="gfc" data-act="g" data-g="factsheet" data-id="' + esc(f.factId) + '" data-v="' + f.ref + '">' + esc(f.title) + '</button>'; }).join('') + '</span>' : '') +
          (ppl.length ? '<span class="stack sm">' + ppl.slice(0, 4).map(function (p) { return avatarOf(p, 's28'); }).join('') + '</span>' : '') + '</span></div>';
      }).join('');
    }).join('') + '</div>';
    requestAnimationFrame(gCrops);
    return gPage('gdiary', body, gMenuBtn());
  }
  // Кадры из иллюстраций главы: без срезанных лиц; повторная сцена той же главы — крупный план
  function gCrops() {
    app.querySelectorAll('.gchap.art img').forEach(function (im) { frame(im); });
    app.querySelectorAll('.gqpic img').forEach(function (im) {
      var k = +im.dataset.k || 0, a = window.BSA_ART && BSA_ART.of(im.getAttribute('src')), w = im.parentNode.clientWidth, h = im.parentNode.clientHeight;
      if (!k || !a || !w) { frame(im); return; }
      var t = a.tight, b = a.box, z = k % 2 ? 1.9 : 1.5, sc = Math.max(w / 720, h / 1600) * z, dw = 720 * sc, dh = 1600 * sc;
      var cx = k % 2 ? (t[0] + t[2]) / 2 : b[0] + (b[2] - b[0]) * (k % 4 === 2 ? .3 : .7), cy = k % 2 ? (t[1] + t[3]) / 2 : (t[3] + b[3]) / 2;
      var x = Math.min(0, Math.max(w - dw, w / 2 - cx * dw)), y = Math.min(0, Math.max(h - dh, h * .34 - cy * dh));
      im.style.cssText = 'width:' + dw.toFixed(1) + 'px;height:' + dh.toFixed(1) + 'px;transform:translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    });
  }
  function gFactSheet(fid, vid) {
    var n = chOf(vid), s = gStop(n, fid), m = gMarkBy(fid, (s && s.verseId) || vid); if (!s || !m) return;
    var f = gFactObj(s); f.body = m.body; openFactSheet(f);
  }

  /* --- Знакомство и «Оглянуться на книгу» --- */
  function pageGScene(scene) {
    var s = gpage({ page: 'scene', scene: scene }); if (!s) return titled('Путеводитель', '');
    if (scene === 'onboard') {
      var o = ui.gOnb || (ui.gOnb = { i: 0, a: {} }), q = s.questions[o.i], pk = o.a[q.key] || [], lit = {};
      q.cards.forEach(function (c) { if (pk.indexOf(c.id) >= 0) (c.dirs || []).forEach(function (d) { lit[d] = 1; }); });
      var last = pk[pk.length - 1];
      return '<div class="screen gscene gonb"><div class="scroll gsc">' +
        '<div class="gstagem">' + MPEEK(last ? 'joy' : 'hello', 'big') + '</div>' +
        '<div class="gsay"><h1>' + esc(q.question) + '</h1><p aria-live="polite">' + esc(last ? q.reply[last] : 'Я пойду с тобой по Евангелию от Иоанна. Выбери, что замечать первым.') + '</p></div>' +
        '<div class="gcards">' + q.cards.map(function (c) { var on = pk.indexOf(c.id) >= 0; return '<button class="gcardo' + (on ? ' on' : '') + '" data-act="g" data-g="onbpick" data-id="' + esc(c.id) + '" aria-pressed="' + on + '"><span class="t"><b>' + esc(c.label) + '</b><span class="gsgs">' + (c.dirs || []).map(function (d) { return gSign(d, 15); }).join('') + '</span></span><i aria-hidden="true">' + GOK + '</i></button>'; }).join('') + '</div>' +
        '<p class="glit-l">' + (pk.length ? 'Эти знаки выйдут вперёд в главах' : 'Шесть направлений находок') + '</p><ul class="glit' + (pk.length ? '' : ' all') + '">' + FDIRS.map(function (d) { return '<li class="fc-' + d + (lit[d] ? ' on' : '') + '">' + factIcon(d, 20) + '<em>' + FDIR[d].short + '</em></li>'; }).join('') + '</ul></div>' +
        '<div class="ptop"><button class="glass" data-act="g" data-g="onbback" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span class="ptt"></span><button class="glink" data-act="g" data-g="onbskip">Пропустить</button></div>' +
        '<div class="gbtm"><button class="btn w"' + (pk.length ? '' : ' disabled') + ' data-act="g" data-g="onbnext">' + (pk.length ? 'Начать экспедицию' : 'Выбери, что интересно') + '</button></div></div>';
    }
    if (scene === 'finale' || scene === 'after') return pageFinale(s);
    return titled('Путеводитель', '');
  }
  function pageFinale(s) {
    var sq = s.questions[0], aq = s.questions[1], d = gDiary(), notes = d.notes;
    var h = '<header class="gfh">' + MPEEK('read') + '<h1>' + esc(s.title) + '</h1><p>' + esc(d.read >= LAST ? s.text.text : 'Прочитано ' + d.read + ' из ' + LAST + ' ' + plural(LAST, 'главы', 'глав', 'глав') + '. Вот что уже собрано.') + '</p></header>';
    h += '<div class="gspread"><section class="gleaf"><h2>Находки</h2>' + gTally(d.found, d.total, 'по всей книге') + '<ul class="gbars">' + FDIRS.map(function (k) {
      var x = d.dirs[k] || { n: 0, m: 0 };
      return '<li class="fc-' + k + '">' + gSign(k, 18) + '<span>' + FDIR[k].name + '</span><i><u style="transform:scaleX(' + (x.m ? x.n / x.m : 0).toFixed(3) + ')"></u></i><b>' + x.n + '</b></li>';
    }).join('') + '</ul><ul class="gimrow sm">' + d.images.map(function (t) {
      return '<li><button class="' + (t.met ? 'met' : '') + '" data-act="g" data-g="image" data-id="' + t.id + '" aria-label="Образ «' + esc(t.title) + '»: ' + t.met + ' из ' + t.total + '"><span class="gim-r" style="--p:' + Math.round(100 * t.met / t.total) + '">' + GIMGS(t.form, 22) + '</span><span>' + t.met + '/' + t.total + '</span></button></li>';
    }).join('') + '</ul></section>';
    h += '<section class="gleaf"><h2>Твои записи</h2>' + (notes.length ? '<ul class="gnotes">' + notes.slice(-3).reverse().map(gNoteHtml).join('') + '</ul>' + (notes.length > 3 ? '<button class="gto" data-act="g" data-g="plan">Все записи · ' + notes.length + GARR + '</button>' : '') : '<p class="gctx">Здесь соберутся ответы, которые ты запишешь по ходу чтения.</p>') + '</section></div>';
    var seen = {};
    if (sq.options.length) h += '<h2 class="gfq" id="gfq1">' + esc(sq.question) + '</h2><div class="gscenes gfsc" role="group" aria-labelledby="gfq1">' + sq.options.map(function (o) {
      var on = sq.chosen === o.id, art = gImg(o.chapter), k = seen[o.chapter] || 0; seen[o.chapter] = k + 1;
      var pic = art ? '<span class="gqpic"><img loading="lazy" decoding="async" data-k="' + k + '" data-inset="0,.4" src="' + esc(art.image) + '" alt=""><q>' + esc(o.quote) + '</q></span>'
        : '<span class="gqpic flat" style="' + tintVars(o.chapter) + '"><q>' + esc(o.quote) + '</q></span>';
      return '<button class="gmco q' + (on ? ' on' : '') + '" data-act="g" data-g="finscene" data-id="' + esc(o.id) + '" aria-pressed="' + on + '">' + pic + '<b>' + esc(o.title) + '</b><span>' + esc(o.label) + '</span></button>';
    }).join('') + '</div>';
    if (sq.options.length) requestAnimationFrame(gCrops);
    h += '<h2 class="gfq">' + esc(aq.question) + '</h2><div class="gown gfown"><textarea id="gfinq" rows="3" maxlength="500" placeholder="Можно записать здесь — видно только тебе" aria-label="' + esc(aq.question) + '">' + esc(aq.value) + '</textarea><button class="btn sm quiet" data-act="g" data-g="finsave">Сохранить</button></div>';
    var main = s.actions[0], icons = { map: 'map', persons: 'person', chronicle: 'fchrono' };
    h += '<div class="gfacts"><button class="btn w gmain" data-act="open" data-open="' + esc(main.open) + '" data-params="' + esc(JSON.stringify(main.params || {})) + '">' + esc(main.label) + '</button>' +
      s.actions.slice(1).map(function (a) { return '<button class="grow" data-act="open" data-open="' + esc(a.open) + '" data-params="' + esc(JSON.stringify(a.params || {})) + '">' + I(icons[a.id] || 'book', 20, 'currentColor', 1.8) + '<span>' + esc(a.label) + '</span>' + I('right', 16, 'currentColor', 2.4) + '</button>'; }).join('') + '</div>';
    return gPage('gscene gfinp', '<div class="gfin">' + h + '</div>');
  }
  function gMenu() {
    var p = gPlan() || {}, th = p.themes || {};
    openSheet('<div class="pad gmenu"><h2>Путеводитель</h2><h3>Тема вопросов у стихов</h3>' + ((p.likes || []).length > 1 ? '<p class="meta">Выбрано: ' + esc(p.likes.map(function (k) { return th[k]; }).join(' · ')) + '. Вопросы подбираются по первой теме.</p>' : '') + '<div class="chips">' + Object.keys(th).map(function (k) { return '<button class="tag' + (p.theme && p.theme.id === k ? ' on' : '') + '" data-act="g" data-g="theme" data-id="' + k + '" aria-pressed="' + !!(p.theme && p.theme.id === k) + '">' + esc(th[k]) + '</button>'; }).join('') + '</div>' +
      '<button class="setrow" data-act="g" data-g="clear">Удалить мои ответы</button><button class="setrow" data-act="g" data-g="restart">Начать экспедицию заново</button>' + (p.draft ? '<p class="meta">Тексты путеводителя — черновик, они ещё проверяются.</p>' : '') + '</div>', { label: 'Путеводитель' });
  }
  function gRerender() { var sc = app.querySelector('.screen > .scroll'), y = sc ? sc.scrollTop : 0; render(); var s2 = app.querySelector('.screen > .scroll'); if (s2) s2.scrollTop = y; }
  function guideAct(g, t) {
    var id = t.dataset.id;
    switch (g) {
      case 'q': case 'f': if (gOpenNow && gOpenNow.id === id) gCloseCloud(false, true); else gOpenCloud(g, id, t.dataset.v); break;
      case 'next': gOpenCloud(t.dataset.k, id, t.dataset.v); break;
      case 'toend': gCloseCloud(); var se = document.getElementById('rscroll'), en = document.getElementById('end'); if (se && en) { ui.gJump = Date.now() + 1500; se.scrollTo({ top: se.scrollTop + en.getBoundingClientRect().top - se.getBoundingClientRect().top - 100, behavior: reduced() ? 'auto' : 'smooth' }); } break;
      case 'close': gCloseCloud(false, true); break;
      case 'own': var w = t.parentNode.querySelector('.gown'); if (w) { w.hidden = false; t.hidden = true; w.querySelector('textarea').focus(); } break;
      case 'ans':
        var ow = t.closest('.gown'), txt = t.dataset.o === 'own' ? (ow && ow.querySelector('textarea') || {}).value : null;
        if (t.dataset.o === 'own' && !(txt || '').trim()) { if (ow) ow.querySelector('textarea').focus(); return; }
        var kb2 = t.matches(':focus-visible');
        gcmd('answer', { questionId: id, option: t.dataset.o, text: txt || undefined }); gReset(); if (gOpenNow) gRefresh(chOf(gOpenNow.vid));
        var cl = app.querySelector('.gsh:not(.out) .gcl'), m = gOpenNow && gMarkBy(id, gOpenNow.vid);
        if (cl && m) { var bd = cl.querySelector('.gbody'), y = bd ? bd.scrollTop : 0; cl.innerHTML = gQuestionHtml(m, gOpenNow.vid); cl.querySelector('.gbody').scrollTop = y; var gm = cl.querySelector('.gmas'); if (gm) gm.classList.add('hop'); (kb2 && cl.querySelector('.gopt.on') || cl).focus({ preventScroll: true }); }
        break;
      case 'ref': if (gOpenNow) { gPillOn(); gCloseCloud(true); scrollToVerse(t.dataset.v, true); } break;
      case 'back': var pp = gPill; gPillOff(); gPill = null; if (pp) { scrollToVerse(pp.vid, true); setTimeout(function () { gOpenCloud(pp.kind, pp.id, pp.vid, true); }, 380); } break;
      case 'intro': gIntroSheet(+t.dataset.ch); break;
      case 'gostart': closeSheet(); var sr = document.getElementById('rscroll'), a1 = document.getElementById('scr'); if (sr && a1 && sr.scrollTop < a1.offsetTop - 160) { ui.gJump = Date.now() + 1500; sr.scrollTo({ top: a1.offsetTop - 96, behavior: reduced() ? 'auto' : 'smooth' }); } break;
      case 'goto': gGoto(t.dataset.k, id, t.dataset.v); break;
      case 'chapter': gChapterSheet(+id); break;
      case 'image': gImageSheet(id); break;
      case 'notesall': ui.gNotesAll = true; gRerender(); break;
      case 'evopen': var pad = t.parentNode.querySelector('.ce-pad'); if (pad) { pad.hidden = false; t.hidden = true; pad.querySelector('textarea').focus({ preventScroll: true }); } break;
      case 'evsave':
        var box = t.closest('.geve'), ta2 = box && box.querySelector('textarea'); if (!ta2) break;
        gcmd('evening', { chapter: +t.dataset.ch, text: ta2.value }); gReset();
        box.querySelector('.gsaved').innerHTML = ta2.value.trim() ? GOK + 'Записано в дневник' : 'Запись стёрта';
        break;
      case 'plan': closeSheet(true); gCloseCloud(); gReset(); if (gTopItem() && gTopItem().id === 'research' && !(gTopItem().params || {}).page) render(); else { ui.stack.push({ id: 'research', params: {} }); render(); } break;
      case 'pqclose': var pq = app.querySelector('.gpq'); if (pq) pq.remove(); break;
      case 'chron': gCloseCloud(); closeSheet(true); ui.stack.push({ id: 'research', params: { page: 'chronicle' } }); render(); break;
      case 'scene': closeSheet(true); ui.stack.push({ id: 'research', params: { page: 'scene', scene: id } }); render(); break;
      case 'factsheet': gFactSheet(id, t.dataset.v); break;
      case 'menu': gMenu(); break;
      case 'theme': gcmd('setTheme', { like: id }); gReset(); closeSheet(); toast('Тема вопросов изменена'); break;
      case 'clear': gcmd('clearAnswers'); gReset(); closeSheet(); toast('Ответы удалены с устройства'); render(); break;
      case 'restart': gcmd('restart'); gReset(); ui.gShown = {}; ui.gIntro = {}; ui.gOnb = null; closeSheet(); render(); break;
      case 'ansshow': var v = t.nextElementSibling; if (v) { v.hidden = !v.hidden; t.textContent = v.hidden ? 'Твой ответ · показать' : 'Твой ответ · скрыть'; } break;
      // знакомство: выбор перерисовывает только нужное, фокус остаётся на карточке
      case 'onbpick': var oq = gpage({ page: 'scene', scene: 'onboard' }).questions[ui.gOnb.i], oa = ui.gOnb.a, ol = oa[oq.key] || []; oa[oq.key] = ol.indexOf(id) >= 0 ? ol.filter(function (k) { return k !== id; }) : ol.concat(id); var kb = t.matches(':focus-visible'); gRerender(); var fb = kb && app.querySelector('[data-g=onbpick][data-id="' + id + '"]'); if (fb) fb.focus({ preventScroll: true }); break;
      case 'onbnext': var sq2 = gpage({ page: 'scene', scene: 'onboard' }); if (ui.gOnb.i < sq2.questions.length - 1) { ui.gOnb.i++; render(); } else { var oan = ui.gOnb.a; gcmd('onboard', { answers: { like: (oan.like || [])[0], likes: oan.like || [] } }); ui.gOnb = null; gReset(); ui.stack[ui.stack.length - 1] = { id: 'research', params: {} }; render(); } break;
      case 'onbback': if (ui.gOnb && ui.gOnb.i > 0) { ui.gOnb.i--; render(); } else { ui.gOnb = null; ui.stack.pop(); render(); } break;
      case 'onbskip': gcmd('skipOnboard'); ui.gOnb = null; gReset(); ui.stack[ui.stack.length - 1] = { id: 'research', params: {} }; render(); break;
      // выбор сцены и заметка — без перерисовки, чтобы не сбивать прокрутку и набранный текст
      case 'finscene': gcmd('reflect', { scene: id }); var fs = gpage({ page: 'scene', scene: 'finale' }), rr = fs.actions[0], rb = app.querySelector('.gfin .gmain'); app.querySelectorAll('.gfsc .gmco').forEach(function (x) { var on = x.dataset.id === id; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); }); if (rb) { rb.textContent = rr.label; rb.dataset.open = rr.open; rb.dataset.params = JSON.stringify(rr.params); } break;
      case 'finsave': var ta = document.getElementById('gfinq'); if (ta) { gcmd('reflect', { question: ta.value.trim() }); toast('Сохранено на этом устройстве'); } break;
      case 'plbook': ui.plBook = !ui.plBook; render(); break;
      case 'plsrc': plSrcSheet(); break;
      case 'plsrcset': ui.plSrc = id; ui.plFi = 0; closeSheet(); render(); break;
      case 'plcat': ui.plCat = id; ui.plFi = 0; render(); break;
      case 'plfi': ui.plFi = +id; render(); break;
    }
  }
  function gTopItem() { return ui.stack[ui.stack.length - 1]; }
  ui.gShown = {}; ui.gIntro = {};
