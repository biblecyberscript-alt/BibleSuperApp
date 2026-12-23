  /* ---------- Путеводитель (bsa.research): экраны по холсту 9AX8hahYYFSbBBXVZMfjot и guide/ui-rules.md ---------- */
  var GR = 'bsa.research';
  function G() { return H.on(GR); }
  function gz(zone, ctx) { return G() ? H.zone(zone, ctx || {}).filter(function (x) { return x.formatId === GR; }) : []; }
  function gpage(p) { return gz('pages', p || {})[0] || null; }
  function gcmd(name, p) { return BSA.command(GR, name, p || {}); }
  // Маскот — молодой учёный, лоу-поли (нарисован в Codex, исходники design/guide-mascot/v3, сборка work/guide_mascot.py).
  // MASCOT — голова в круге (чип, пилюля, значки); MPEEK — поза по пояс, «выглядывает из-за окна»; MFIG — фигурка в рост.
  var GMA = 'assets/guide/';
  var MPOSE = { calm: 'w6-lean', think: 'w2-think', fact: 'w3-point', joy: 'w5-joy', hello: 'w1-hello', read: 'w4-book' };
  function MASCOT(s) { return '<span class="mascot mhead" style="width:' + s + 'px;height:' + s + 'px"><img src="' + GMA + 'icon-head.webp" alt="" decoding="async"></span>'; }
  function MPEEK(face, cls) { return '<img class="gpk' + (cls ? ' ' + cls : '') + '" src="' + GMA + (MPOSE[face] || MPOSE.calm) + '.webp" alt="" aria-hidden="true" decoding="async">'; }
  // Позы готовятся заранее, в простое: иначе при первом открытии окна картинка ещё грузится и маскот опаздывает к выезду
  var gPoses = null;
  function gWarm() {
    if (gPoses || !G()) return; gPoses = [];
    (window.requestIdleCallback || setTimeout)(function () { ['w3-point', 'w2-think', 'w5-joy', 'w4-book', 'w1-hello', 'w6-lean'].forEach(function (n) { var im = new Image(); im.src = GMA + n + '.webp'; if (im.decode) im.decode().catch(function () {}); gPoses.push(im); }); });
  }
  // Маскот выходит из-за края, когда его картинка готова
  function gPeekIn(box) {
    var im = box.querySelector('img'), done = false; if (!im) return;
    function go() { if (!done) { done = true; box.classList.add('in'); } }
    if (im.decode) im.decode().then(go, go); else if (im.complete) go(); else im.onload = go;
    setTimeout(go, 1800);
  }
  setTimeout(gWarm, 1500);
  function MFIG(name) { return '<img class="gfig" src="' + GMA + name + '.webp" alt="" aria-hidden="true" decoding="async">'; }
  // Значки образов: плоское «оригами» — тёмная фигура и тень на половине
  var GIMG = {
    drop: ['M60 12 L94 70 C100 92 82 108 60 108 C38 108 20 92 26 70 Z', 'M60 12 L60 108 C38 108 20 92 26 70 Z'],
    bread: ['M14 66 C16 40 38 30 60 30 C82 30 104 40 106 66 L96 92 L24 92 Z', 'M60 30 C38 30 16 40 14 66 L24 92 L60 92 Z'],
    lamp: ['M16 72 L38 60 L80 60 L106 70 L84 94 L40 94 Z M88 58 C104 46 100 32 90 18 C80 34 76 48 88 58 Z', 'M16 72 L38 60 L60 60 L60 94 L40 94 Z'],
    gate: ['M22 106 L22 52 C22 30 39 14 60 14 C81 14 98 30 98 52 L98 106 L76 106 L76 56 C76 46 69 38 60 38 C51 38 44 46 44 56 L44 106 Z', 'M22 106 L22 52 C22 30 39 14 60 14 L60 38 C51 38 44 46 44 56 L44 106 Z'],
    vine: ['M60 12 L84 18 L76 38 L60 32 L44 38 L36 18 Z M45 44 a13 13 0 1 0 .1 0 Z M75 44 a13 13 0 1 0 .1 0 Z M60 64 a13 13 0 1 0 .1 0 Z M60 86 a11 11 0 1 0 .1 0 Z', 'M60 12 L60 32 L44 38 L36 18 Z M45 44 a13 13 0 1 0 .1 0 Z']};
  function GIMGS(form, s, c) { var d = GIMG[form] || GIMG.drop; c = c || '#19252A'; return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 120 120" aria-hidden="true"><path d="' + d[0] + '" fill="' + c + '" opacity=".78"/><path d="' + d[1] + '" fill="' + c + '"/></svg>'; }
  function gCells(items) { return items.map(function (c) { return '<span class="' + (c.open ? 'on' : '') + '">' + (c.open ? GIMGS(c.form, 22) : LOCK) + '</span>'; }).join(''); }
  var LOCK = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2" fill="#B5C3C9"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#B5C3C9" stroke-width="2"/></svg>';
  function gref(id) { var p = String(id).split('.'); return p[1] + ':' + p[2]; }
  // Текст реплики: ссылки «4:10» нажимаемы (ui-rules §1)
  function gText(t) {
    if (!t) return ''; var s = esc(t.text || t);
    (t.refs || []).forEach(function (r) { var l = gref(r); s = s.replace(l, '<button class="gref" data-act="g" data-g="ref" data-v="' + r + '">' + l + '</button>'); });
    return lr(s);
  }
  function gTextPlain(t) { return lr(esc((t && (t.text || t)) || '')); }

  /* --- читалка: контекст, значки на полях --- */
  var gPlanCache = null, gBookCache = {};
  function gPlan() { if (!G()) return null; if (!gPlanCache) gPlanCache = gpage({}); return gPlanCache; }
  function gReset() { gPlanCache = null; gMarkCache = {}; gBookCache = {}; }
  // Находки главы из формата: остановки по направлениям, вопросы, что уже открыто
  function gBook(n) { if (!gBookCache[n]) gBookCache[n] = gpage({ page: 'book', chapter: n }); return gBookCache[n]; }
  function gStop(n, id) { var b = gBook(n); return b ? b.stops.filter(function (s) { return s.id === id; })[0] : null; }
  var GCERT = { disputed: '<b>Исследователи спорят.</b> Источники расходятся или читаются по-разному.', likely: '<b>Вероятно.</b> Это вероятное объяснение, а не установленный факт.', tradition: '<b>По преданию.</b> Так рассказывает предание; в самом тексте этого нет.' };
  function gCtx(n) {
    var st = ui.gStep && ui.gStep.ch === n ? ui.gStep : null;
    if (!st) { var p = gPlan(), nx = p && p.next; if (nx && nx.chapterId === 'JHN.' + n) st = { id: nx.stepId, ch: n }; }
    return st ? { chapterId: 'JHN.' + n, mode: 'step', stepId: st.id } : { chapterId: 'JHN.' + n, mode: 'read' };
  }
  var gMarkCache = {};
  function gMarks(n) { var k = n + ':' + JSON.stringify(gCtx(n)); if (!gMarkCache[k]) gMarkCache[k] = gz('reader.gutter', gCtx(n)); return gMarkCache[k]; }
  function gInline(n) { return gz('reader.inline', gCtx(n)); }
  var GQ = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.1" fill="currentColor"/></svg>';
  var GI = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 11v5.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor"/></svg>';
  var GOK = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 12.3l3 3 6-6.3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var GFLAG = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 4h11l-2.5 4L17 12H6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  function gDone(m) { return m.kind === 'question' ? !!m.answered : !!(m.open || H.isOpen('fact', m.id)); }
  // Значки стиха: «?» > «i» > флажок конца шага (ui-rules §4); не больше двух
  function gGutter(v) {
    var n = chOf(v.id), ms = gMarks(n).filter(function (g) { return g.verseId === v.id; }).sort(function (a, b) { return (a.mark.kind === 'question' ? 0 : 1) - (b.mark.kind === 'question' ? 0 : 1); }).slice(0, 2);
    var h = ms.map(function (g) { var m = g.mark, d = gDone(m), on = gOpenNow && gOpenNow.id === m.id; return '<button class="gm g' + (on ? ' on' : d ? ' done' : '') + '" data-act="g" data-g="' + (m.kind === 'question' ? 'q' : 'f') + '" data-id="' + esc(m.id) + '" data-v="' + v.id + '" aria-label="' + (m.kind === 'question' ? 'Вопрос к стиху ' : 'Факт к стиху ') + vOf(v.id) + '">' + (d && !on ? GOK : m.kind === 'question' ? GQ : GI) + '</button>'; }).join('');
    if (ms.length < 2 && gCtx(n).mode === 'step') { var sm = gInline(n).filter(function (x) { return x.after === v.id && (x.block || {}).type === 'guideSummary'; })[0]; if (sm) h += '<span class="gm g flag" aria-hidden="true">' + GFLAG + '</span>'; }
    return h ? '<span class="gms">' + h + '</span>' : '';
  }

  /* --- облако у стиха (вопрос / факт) --- */
  var gOpenNow = null, gPill = null;
  function gAllMarks(n) { var k = 'all' + n; if (!gMarkCache[k]) gMarkCache[k] = gz('reader.gutter', { chapterId: 'JHN.' + n }); return gMarkCache[k]; }
  function gMarkBy(id, vid) {
    var f = function (g) { return g.mark.id === id; }, n = chOf(vid), r = gMarks(n).filter(f)[0] || gAllMarks(n).filter(f)[0];
    return r && r.mark;
  }
  function gCloseCloud(keep) {
    // шторка уезжает вниз и удаляется; .gone — чтобы новая шторка не путалась со старой, пока та уезжает
    app.querySelectorAll('.gsh:not(.out)').forEach(function (w) { w.classList.add('out'); var g = w.querySelector('.gcl'); if (g) g.classList.add('gone'); setTimeout(function () { w.remove(); }, 260); });
    app.querySelectorAll('.gpkw').forEach(function (x) { if (!x.closest('.gsh')) x.remove(); });
    unlit(false);
    var was = gOpenNow; if (!keep) gOpenNow = null;
    if (was) { var b = app.querySelector('.gm.g.on'); if (b) { b.classList.remove('on'); b.classList.add('dim'); var m = gMarkBy(was.id, was.vid); if (m && gDone(m)) { b.classList.add('done'); b.innerHTML = GOK; } } }
  }
  // Окно не выше, чем нужно, чтобы над ним остался весь стих; на низком экране учёный меньше
  function gFit(w, row) {
    var sc = document.getElementById('rscroll'), d = w.querySelector('.gcl'); if (!sc || !row) return;
    var H0 = sc.clientHeight, small = H0 < 700;
    w.classList.toggle('sm', small);
    var free = H0 - 104 - row.offsetHeight - 16 - (small ? 64 : 112);
    d.style.maxHeight = free < H0 * 0.56 ? Math.max(230, free) + 'px' : '';
    showVerseAbove(row, w.offsetTop - sc.offsetTop);
  }
  function gOpenCloud(kind, id, vid, keepScroll) {
    laterFlush();
    var prevW = app.querySelector('.gsh:not(.out)'); if (prevW) prevW.remove();  // окно уже открыто — меняется только содержимое, без повторного выезда
    gnClose(); gCloseCloud(); gPillOff(); app.querySelectorAll('.gbub,.shint').forEach(function (x) { x.remove(); });
    var m = gMarkBy(id, vid), sc = document.getElementById('rscroll'), row = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!m || !row) return;
    var fresh = false;
    gOpenNow = { kind: kind, id: id, vid: vid };
    if (kind === 'f' && !m.open) { fresh = gcmd('openFact', { factId: id }); gMarkCache = {}; m = gMarkBy(id, vid) || m; setTimeout(function () { gRefresh(chOf(vid)); }, 420); }
    // боковая кнопка подсвечивает фразу в тексте, а если у находки нет своей фразы — весь стих
    litWrap(vid, !m.origin || m.origin === vid || m.origin.verseId === vid ? m.phrase : null);
    var btn = row.querySelector('.gm.g[data-id="' + id + '"]'); if (btn) { btn.classList.add('on'); btn.classList.remove('done', 'dim'); btn.innerHTML = kind === 'q' ? GQ : GI; }
    // путеводитель — шторка снизу экрана (2026-12-16): маскот выглядывает из-за её края, стих остаётся виден над ней
    var d = document.createElement('div'); d.className = 'gcl gsheet'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', kind === 'q' ? 'Вопрос' : 'Факт');
    d.innerHTML = kind === 'q' ? gQuestionHtml(m, vid) : gFactHtml(m, vid);
    var host = app.querySelector('.screen') || app, w = document.createElement('div'); w.className = 'gsh';
    // цвет окна: у факта — цвет его направления, у вопроса — лайм маскота
    var st0 = kind === 'f' && gStop(chOf(vid), id), dir = st0 && factDir(st0);
    w.dataset.kind = kind; w.style.setProperty('--gd', dir ? FDIR[dir].color : '#B8E026'); row.style.setProperty('--gd', dir ? FDIR[dir].color : '#B8E026');
    var pk = document.createElement('div'); pk.className = 'gpkw'; pk.innerHTML = MPEEK(kind === 'q' ? (m.answered ? 'joy' : 'think') : 'fact');
    w.appendChild(pk); w.appendChild(d); host.appendChild(w);
    if (fresh) gNoteFact(id, vid);  // окно уже на экране: карточка дождётся, пока его закроют
    gPeekIn(pk);
    if (prevW) { w.style.animation = 'none'; if (d.animate && !reduced() && d.firstElementChild) d.firstElementChild.animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE_IN }); }
    if (!keepScroll) gFit(w, row);
    gSwipe(d);
  }
  function gQuestionHtml(m, vid) {
    var a = m.answered, h = '<p class="gq">' + esc(m.text) + '</p>';
    var ao = a && a.option;
    h = '<span class="gdir"><i>' + GQ + '</i><span><b>Вопрос</b>' + esc(ref(vid)) + '</span></span>' + h;
    h += '<div class="gopts">' + m.options.map(function (o) { return '<button class="gopt' + (ao === o.id ? ' on' : '') + '" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="' + o.id + '" aria-pressed="' + (ao === o.id) + '">' + esc(o.label) + '</button>'; }).join('') + (m.own ? '<button class="gopt own' + (ao === 'own' ? ' on' : '') + '" data-act="g" data-g="own"' + (ao === 'own' ? ' hidden' : '') + '>Своими словами</button><div class="gown"' + (ao === 'own' ? '' : ' hidden') + '><textarea rows="3" maxlength="500" placeholder="Твой ответ виден только тебе" aria-label="Ответ своими словами">' + esc(ao === 'own' ? a.text || '' : '') + '</textarea><button class="btn sm" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="own">Сохранить</button></div>' : '') + '</div>';
    if (a) h += '<p class="gsaved" role="status">' + I('check', 14, 'currentColor', 3) + 'Записано в дневник</p>' + (m.reply ? '<div class="gnote"><b>Пометка на полях</b><p class="grep">' + gText(m.reply) + '</p></div>' : '');
    return h + '<button class="gcx" data-act="g" data-g="close" aria-label="Закрыть">×</button><button class="sr" data-act="g" data-g="close">Закрыть</button>';
  }
  function gFactHtml(m, vid) {
    var s = gStop(chOf(vid), m.id), dir = s && factDir(s), at = esc(ref((s && s.origin) || vid));
    var h = (dir ? factPattern(dir, 'gpat') + '<span class="gdir"><i>' + factIcon(dir, 20, 'currentColor') + '</i><span><b>' + FDIR[dir].name + '</b>' + at + '</span></span>' : '<span class="glab">Факт · ' + at + '</span>') +
      '<b class="gft">' + esc(m.title) + '</b>' + (m.body || []).map(function (p) { return '<p class="gfb">' + lr(esc(p)) + '</p>'; }).join('') + (s && GCERT[s.certainty] ? '<p class="gcert">' + GCERT[s.certainty] + '</p>' : '');
    if ((m.sources || []).length) h += '<details class="gsrc" ontoggle="if(this.open)this.scrollIntoView(false)"><summary>Источники · ' + m.sources.length + '</summary>' + m.sources.map(function (s) { return '<div><b>' + esc(s.ref) + '</b>' + (s.title ? ' · ' + esc(s.title) : '') + (s.text ? s.text.map(function (x) { return '<p><sup>' + esc(x[0]) + '</sup>' + esc(x[1]) + '</p>'; }).join('') : '') + '</div>'; }).join('') + '</details>';
    if (m.event) h += '<button class="gev" data-act="g" data-g="chron"><i></i>К событию «' + esc(m.event.title) + '» в хронике</button>';
    return h + '<button class="gcx" data-act="g" data-g="close" aria-label="Закрыть">×</button><button class="sr" data-act="g" data-g="close">Закрыть</button>';
  }
  function gSwipe(d) { var y0 = null; d.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true }); d.addEventListener('touchend', function (e) { if (y0 != null && e.changedTouches[0].clientY - y0 > 70) gCloseCloud(); y0 = null; }); }
  function gPillOn() { gPillOff(); if (!gOpenNow) return; gPill = gOpenNow; var d = document.createElement('button'); d.className = 'gpill'; d.setAttribute('data-act', 'g'); d.setAttribute('data-g', 'back'); d.innerHTML = MASCOT(26, 'calm') + 'Вернуться к мысли у ' + gref(gPill.vid); (app.querySelector('.screen') || app).appendChild(d); setTimeout(function () { if (d.isConnected) d.remove(); }, 20000); }
  function gPillOff() { var p = app.querySelector('.gpill'); if (p) p.remove(); }

  /* --- чип шага, зацепка, подсказка формата, глава вне очереди --- */
  function gChipHtml(n) {
    var st = gInline(n).filter(function (x) { return (x.block || {}).type === 'guideStep'; })[0]; if (!st) return '';
    var b = st.block;
    if (b.offPlan) { var pa = b.offPlan.planAt; return '<div class="gchip quiet" id="gchip">' + MASCOT(30, 'calm') + '<span class="t">' + esc(b.offPlan.label) + ' засчитается в план.' + (pa ? ' Он ждёт на ' + esc(pa.label) : '') + '</span>' + (pa ? '<button class="gl" data-act="open" data-open="' + esc(pa.open) + '" data-params="' + esc(JSON.stringify(pa.params || {})) + '">К ' + esc(pa.label.split(':')[0]) + '</button>' : '') + '</div>'; }
    var msg = b.welcome || b.hook, cloud = '';
    if (msg && !ui.gHookOff[b.stepId]) cloud = '<div class="gbub" id="gbub">' + (b.welcome ? '<span class="glab">С возвращением</span>' : b.hook.theme ? '<span class="glab">Тема «' + esc(b.hook.theme.title) + '»</span>' : '') + '<p>' + gText(msg) + '</p></div>';
    return cloud + '<div class="gchip' + (ui.gChipMode === 'fig' ? ' fig' : '') + '" id="gchip" data-step="' + esc(b.stepId) + '"' + (b.hint ? ' data-hint="' + esc(JSON.stringify(b.hint)) + '"' : '') + '>' + gChipMas() + '<span class="t"><b>' + esc(b.title) + '</b><span class="gcn">' + gCnt() + '</span><span class="gpr"><i id="gprog"></i></span></span><span class="gmin">~' + b.minutes + ' мин</span></div>';
  }
  // Маскот в чипе: голова в круге (по умолчанию) или фигурка в рост у правого края — переключается в «⋯» плана (тест)
  function gChipMas() { return ui.gChipMode === 'fig' ? MFIG('f1-read') : '<span class="gcm">' + MASCOT(40) + '</span>'; }
  function gHint(h) {
    var c = document.getElementById('gchip'); if (!c || c.classList.contains('hint') || gOpenNow) return;
    var old = c.innerHTML; c.classList.add('hint');
    c.innerHTML = gChipMas() + '<span class="t"><b>' + esc(h.text) + '</b></span><button class="gl" data-act="g" data-g="hint">Открыть</button>';
    c._hint = h; gcmd('seen', { kind: 'hint', id: h.formatId });
    setTimeout(function () { if (c.isConnected && c.classList.contains('hint')) { c.classList.remove('hint'); c.innerHTML = old; } }, 9000);
  }

  /* --- итог шага и образ: «карта момента» поверх затемнения --- */
  function gMoment(html) { var o = app.querySelector('.gmo'); if (o) o.remove(); var d = document.createElement('div'); d.className = 'gmo'; d.setAttribute('role', 'dialog'); d.innerHTML = html; (app.querySelector('.screen') || app).appendChild(d); return d; }
  function gEvList(evs) { return '<div class="gevs">' + evs.map(function (e) { return '<div class="gerow ' + e.state + '"><span class="gdot">' + (e.state === 'done' ? I('check', 11, 'currentColor', 3.6) : '') + '</span><span class="t">' + esc(e.title) + '</span>' + (e.ref ? '<span class="r">' + esc(rangeRef(e.ref).replace('Ин ', '')) + '</span>' : '') + '</div>'; }).join('') + '</div>'; }
  function gSummary(b) {
    var nx = b.next, h = '<div class="gmc pk">' + MPEEK('joy', 'top') + '<span class="glab">Иоанн ' + b.chapter.n + '</span><b class="gtt">' + esc(b.chapter.title) + '</b>' + gEvList(b.chapter.events.map(function (e) { return Object.assign({}, e, { state: e.state === 'current' ? 'done' : e.state }); })) + '<i class="gsep"></i>' +
      (b.thought ? '<p class="gth">' + gTextPlain(b.thought) + '</p>' : '') +
      ((b.opened || []).length ? '<div class="gop"><span class="glab">Открыто · факты</span><div>' + b.opened.map(function (f) { return '<button class="gfc" data-act="g" data-g="factsheet" data-id="' + esc(f.factId) + '"><i></i>' + esc(f.title) + '</button>'; }).join('') + '</div></div>' : '') + '</div>';
    h += '<div class="gbtm">' + (b.finale ? '<button class="btn w" data-act="g" data-g="scene" data-id="finale">Оглянуться на книгу</button>' : nx ? '<button class="btn w" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">Дальше: ' + esc(nx.label) + ' · ~' + nx.minutes + ' мин</button>' : '') + '<button class="glink" data-act="g" data-g="plan">' + esc(b.toPathLabel || 'К плану') + '</button></div>';
    return h;
  }
  function gImageHtml(t, cells, note) {
    var h = '<div class="gmc truth"><span class="glab">Образ ' + t.n + ' из ' + (cells ? cells.length : 5) + '</span><span class="gorig">' + GIMGS(t.form, 84) + '</span><b class="gtt">' + esc(t.title || t.line) + '</b>' + (t.verse ? '<p class="gverse">«' + esc(t.verse.text) + '»<span>' + esc(ref(t.verse.id)) + '</span></p>' : '') + (t.text ? '<p class="gth">' + gTextPlain(t.text) + '</p>' : '') +
      (t.question ? '<p class="gth gimq">' + esc(t.question) + '</p>' : '') +
      (cells ? '<div class="gcells">' + gCells(cells) + '</div>' : '') + (note ? '<span class="glab" style="text-align:center">' + esc(note) + '</span>' : '') + '</div>';
    return h + '<div class="gbtm"><button class="btn w" data-act="g" data-g="mclose">Продолжить</button></div>';
  }
  var gSum = null;
  function gStepEnd(n) {
    var sm = gInline(n).filter(function (x) { return (x.block || {}).type === 'guideSummary'; })[0]; if (!sm) return;
    var b = sm.block; if (ui.gShown[b.stepId]) return; ui.gShown[b.stepId] = 1;
    gcmd('stepDone', { stepId: b.stepId }); gReset(); gSum = b;
    gPlaque(b);
  }
  function gCnt() { var r = H.readCount(), a = BSA.discoveries.list('bsa.research', 'fact').length; return 'Прочитано ' + r + ' из ' + LAST + ' глав · осталось ' + (LAST - r) + (a ? ' · ответов: ' + a : ''); }

  /* ---------- Уведомление путеводителя: одна карточка на все события (образец — лендинг v2, «.hq-ach») ----------
     gNote({ key, title, name, done, total, label, go, badge }): ставит в очередь. Показывается по одной, не чаще раза в 4 с,
     ждёт, пока закроются окна. done из total — настоящая доля: кольцо дорастает от прежнего значения к новому. */
  var gnQ = [], gnCur = null, gnAt = 0, gnT = 0, GN_C = 204.8;  // GN_C — длина окружности кольца (r = 32.6)
  function gNote(o) {
    // несколько событий одного рода, пока карточка ждёт, — одна карточка с «+N»
    var i = gnQ.map(function (x) { return x.key; }).indexOf(o.key);
    if (i >= 0) { o.n = (gnQ[i].n || 1) + (o.n || 1); gnQ[i] = o; } else gnQ.push(o);
    gnPump();
  }
  function gnBusy() {
    var top = ui.stack[ui.stack.length - 1];  // в игре и на карте карточка ждёт
    return document.hidden || !!viewer || (!!top && (top.id === 'game' || top.id === 'map')) || !!app.querySelector('.gsh:not(.out),.qwin,.gmo,#layer .sheet,.onb,.coach,.gbub:not(.wait):not(.out),.gchip.hint');
  }
  function gnPump() {
    clearTimeout(gnT); gnT = 0;
    if (gnCur && !gnCur.el.isConnected) { clearTimeout(gnCur.t); gnCur = null; }  // экран перерисовали — карточка ушла вместе с ним
    if (!gnQ.length) return;
    if (!gnCur && !gnBusy() && Date.now() - gnAt >= 4000) gnShow(gnQ.shift());
    if (gnQ.length) gnT = setTimeout(gnPump, 400);
  }
  function gnShow(o) {
    var n = o.n || 1, total = Math.max(1, o.total), to = Math.min(1, o.done / total), from = Math.max(0, o.done - n) / total;
    var ring = function (cls, extra) { return '<circle class="' + cls + '" cx="35" cy="35" r="32.6"' + (extra || '') + '/>'; };
    var el = document.createElement('div'); el.className = 'gn'; el.setAttribute('role', 'status'); app.appendChild(el);
    el.innerHTML = '<button class="gn-c" aria-label="' + esc([o.title, o.name.replace(/[.?!…]+$/, ''), o.label, o.act || 'Открыть'].join('. ')) + '">' +
      '<span class="gn-ar" aria-hidden="true"><svg viewBox="0 0 70 70">' + ring('tr') + ring('fl', ' style="stroke-dashoffset:' + (GN_C * (1 - from)).toFixed(1) + '"') + ring('nt') + '</svg><img src="' + GMA + 'icon-head.webp" alt="" decoding="async">' + (o.dir ? '<i class="gn-d" style="--d:' + FDIR[o.dir].color + '">' + factIcon(o.dir, 15, 'currentColor') + '</i>' : '') + '</span>' +
      '<span class="gn-t"><b>' + esc(o.title) + '</b><em>' + esc(o.name) + '</em><small>' + esc(o.label) + '</small></span>' +
      '<span class="gn-p">' + esc(o.badge || '+' + n) + '</span></button>';
    var c = gnCur = { el: el, t: 0 }, b = el.firstChild, y0 = null, moved = false;
    gnAt = Date.now();
    void el.offsetWidth;  // начальное положение записано — дальше всё едет переходами
    el.classList.add('in');
    el.querySelector('.fl').style.strokeDashoffset = (GN_C * (1 - to)).toFixed(1);
    function wait(ms) { clearTimeout(c.t); c.t = setTimeout(function () { if (gnCur === c) gnClose(); }, ms); }
    wait(4800);
    // смахнуть вниз — закрыть; нажать — открыть то, о чём карточка
    b.addEventListener('pointerdown', function (e) { y0 = e.clientY; moved = false; clearTimeout(c.t); if (b.setPointerCapture) b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', function (e) {
      if (y0 == null) return; var d = e.clientY - y0; if (Math.abs(d) > 6) moved = true;
      if (moved) { el.classList.add('drag'); el.style.transform = 'translateY(' + Math.max(-6, d) + 'px)'; }
    });
    function up(e) {
      if (y0 == null) return; var d = e.clientY - y0; y0 = null; el.classList.remove('drag'); el.style.transform = '';
      if (d > 30 && e.type === 'pointerup') gnClose(); else wait(3000);
    }
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    b.addEventListener('click', function (e) { e.stopPropagation(); if (moved) { moved = false; return; } gnClose(); if (o.go) o.go(); });
  }
  function gnClose() {
    var c = gnCur; if (!c) return; clearTimeout(c.t); gnCur = null;
    c.el.classList.add('out'); setTimeout(function () { c.el.remove(); gnPump(); }, 340);
  }
  // Родительный падеж после «из N»: из 1 находки, из 21 главы, из 9 находок
  function gOf(n, one, many) { return n % 10 === 1 && n % 100 !== 11 ? one : many; }
  // К стиху и открыть окно находки или вопроса
  function gNoteGo(kind, id, vid) {
    function open() { scrollToVerse(vid); gOpenCloud(kind, id, vid); }
    if (!ui.stack.length && app.querySelector('#rscroll .v[data-vid="' + vid + '"]')) return open();
    goRead(chOf(vid), vid); setTimeout(open, 450);
  }
  function gNoteFact(id, vid) {
    gBookCache = {};
    var n = chOf(vid), b = gBook(n), s = b && gStop(n, id); if (!s) return;
    gNote({ key: 'fact:' + n, dir: factDir(s), title: 'Факт открыт', name: s.title, done: b.found, total: b.total,
      label: b.found + ' из ' + b.total + ' ' + gOf(b.total, 'находки', 'находок') + ' главы', go: function () { gNoteGo('f', id, vid); } });
  }
  function gNoteQuestion(id, vid) {
    gBookCache = {};
    var n = chOf(vid), b = gBook(n), q = b && b.questions.filter(function (x) { return x.id === id; })[0]; if (!q) return;
    var done = b.questions.filter(function (x) { return x.answered; }).length, total = b.questions.length;
    gNote({ key: 'q:' + n, title: 'Вопрос закрыт', name: q.text, done: done, total: total,
      label: done + ' из ' + total + ' ' + gOf(total, 'вопроса', 'вопросов') + ' главы', go: function () { gNoteGo('q', id, vid); } });
  }
  function gNoteChapter(n) {
    if (!G()) return;
    var r = H.readCount();
    gNote({ key: 'ch', title: 'Глава прочитана', name: 'Иоанна ' + n, done: r, total: LAST,
      label: 'прочитано ' + r + ' из ' + LAST + ' ' + gOf(LAST, 'главы', 'глав'), go: function () { guideAct('plan', { dataset: {} }); } });
  }
  // Конец шага плана. Нажатие ведёт дальше по плану (или к финалу книги)
  function gPlaque(b) {
    var c = document.getElementById('gchip'); if (c) c.remove(); var bb = document.getElementById('gbub'); if (bb) bb.remove();
    var nx = b.next, evs = (b.chapter || {}).events || [], cur = evs.filter(function (e) { return e.state === 'current'; });
    var done = cur.length + evs.filter(function (e) { return e.state === 'done'; }).length;
    var name = (cur[0] ? cur[0].title : b.chapter.title) + (b.image ? ' · открылся образ' : '');
    gNote({ key: 'step:' + b.chapter.n, n: cur.length || 1, title: b.finale ? 'Книга прочитана до конца' : 'Шаг пройден', name: name,
      done: done, total: evs.length, label: done + ' из ' + evs.length + ' ' + gOf(evs.length, 'события', 'событий') + ' главы',
      badge: !b.finale && nx ? 'Дальше ›' : '+1', act: !b.finale && nx ? 'Дальше: ' + nx.label : 'Открыть',
      go: function () {
        if (b.finale) guideAct('scene', { dataset: { id: 'finale' } });
        else if (nx) openTarget(nx.open, nx.params || {});
        else guideAct('plan', { dataset: {} });
      } });
  }
  // у конца главы чип шага не закрывает «Находки главы»
  function pqEnd() {
    var sc = document.getElementById('rscroll'), c = document.getElementById('gchip');
    if (!sc || !c) return;
    var f = sc.querySelector('.gfn'), seen = false;
    if (f) { var fr = f.getBoundingClientRect(), sr = sc.getBoundingClientRect(); seen = fr.top < sr.bottom - 150 && fr.bottom > sr.bottom - 150; }
    c.classList.toggle('fin', seen);
  }
  // Читалка: следит за прокруткой — зацепка уходит, прогресс шага, подсказка у своего стиха, итог у последнего стиха
  function gWireReader() {
    var sc = document.getElementById('rscroll'); if (!sc || !G() || ui.chTab !== 'text') return;
    var n = ui.ch, chip = document.getElementById('gchip'), ctx = gCtx(n), y0 = sc.scrollTop;
    gFindWatch(sc);
    setTimeout(function () { if (sc.isConnected) gBook(n); }, 900);  // находки главы — заранее, чтобы окно открывалось сразу
    var inl = gInline(n), st = inl.filter(function (x) { return (x.block || {}).type === 'guideStep' && !x.block.offPlan; })[0], sm = inl.filter(function (x) { return (x.block || {}).type === 'guideSummary'; })[0];
    var hint = st && st.block.hint, hintOk = hint && H.on(hint.formatId);
    function reached(vid) { var r = sc.querySelector('.v[data-vid="' + vid + '"]'); if (!r) return false; return r.getBoundingClientRect().bottom < sc.getBoundingClientRect().top + sc.clientHeight * .5; }
    function vis(vid, k) { var r = sc.querySelector('.v[data-vid="' + vid + '"]'); if (!r) return false; var b = r.getBoundingClientRect(), s = sc.getBoundingClientRect(); return b.top < s.top + s.height * (k || .7) && b.bottom > s.top; }
    var bub0 = document.getElementById('gbub'); if (bub0) bub0.classList.add('wait');  // зацепка — не на обложке и заголовке: ждёт, пока её стих окажется в видимой части текста
    function bubClose() { var b = document.getElementById('gbub'); if (!b) return; b.classList.add('out'); ui.gHookOff[st ? st.block.stepId : ''] = 1; setTimeout(function () { b.remove(); }, 300); }
    if (bub0) hintAdd(function () {
      var b = document.getElementById('gbub'); if (!b) return true;
      var r = sc.querySelector('.v[data-vid="' + (st && st.before) + '"]') || sc.querySelector('.v'), s = sc.getBoundingClientRect();
      if (!r) return true; var rb = r.getBoundingClientRect(); if (rb.top > s.top + s.height * .5 || rb.bottom < s.top + 110) return false;
      b.classList.remove('wait'); y0 = sc.scrollTop; setTimeout(bubClose, 9000); return true;
    });
    function chipCover() { var c = document.getElementById('gchip'); if (c) c.classList.toggle('cov', sc.scrollTop < 120); }
    chipCover(); pqEnd();
    sc.addEventListener('scroll', function () {
      chipCover(); pqEnd(); if (hintQ.length) hintPump();
      var bub = document.getElementById('gbub'); if (bub && !bub.classList.contains('wait') && Math.abs(sc.scrollTop - y0) > 160) bubClose();
      if (st && sm) { var a = sc.querySelector('.v[data-vid="' + st.before + '"]'), z = sc.querySelector('.v[data-vid="' + sm.after + '"]'), pr = document.getElementById('gprog'); if (a && z && pr) { var p = (sc.scrollTop + sc.clientHeight * .6 - a.offsetTop) / Math.max(1, z.offsetTop - a.offsetTop); pr.style.width = Math.max(0, Math.min(1, p)) * 100 + '%'; } }
      if (hintOk && !gHintDone[hint.formatId] && !hintBusy() && !document.getElementById('gbub') && st.block.n > 1 && vis(hint.verseId, .6)) { gHintDone[hint.formatId] = 1; gHint(hint); }
      if (ctx.mode === 'step' && sm && Date.now() > (ui.gJump || 0) && reached(sm.after)) gStepEnd(n);
      if (gPill && Math.abs(sc.scrollTop - (gPill.y || (gPill.y = sc.scrollTop))) > 1400) { gPillOff(); gPill = null; }
    }, { passive: true });
  }
  var gHintDone = {};

  /* --- конец главы (E2 / S3n): блок пути на фоне читалки --- */
  function gEnd(n) {
    var f = gz('chapter.footer', gCtx(n)).filter(function (x) { return (x.block || {}).type === 'guidePath'; })[0]; if (!f) return '';
    var b = f.block, read = H.isRead(n), segs = '';
    for (var i = 1; i <= b.path.total; i++) segs += '<i class="' + (H.isRead(i) ? 'on' : i === n ? 'now' : '') + '"></i>';
    var h = '<section class="gend" id="end"><div class="gh"><span class="ok' + (read ? ' on' : '') + '">' + I('check', 18, 'currentColor', 2.6) + '</span><span><h2 data-done="Ин ' + n + ' пройдена">' + (read ? 'Ин ' + n + ' пройдена' : 'Ин ' + n) + '</h2>' + (b.title ? '<span class="meta">' + esc(b.title) + '</span>' : '') + '</span></div>' +
      '<div class="gseg">' + segs + '</div><span class="meta gpl">' + gCnt() + '</span>';
    if (b.empty || !(b.events || []).length) h += '<p class="meta gempty">События этой главы появятся позже</p>';
    else h += '<div class="grail">' + b.events.map(function (e) {
      var ppl = H.on('bsa.dossier') ? (e.people || []).filter(function (p) { return ent(p).type === 'person'; }) : [];
      return '<div class="gnode ' + (read || e.state === 'done' ? 'done' : '') + '"><span class="gdot">' + (read || e.state === 'done' ? I('check', 11, 'currentColor', 3.4) : '') + '</span><span class="x"><b>' + esc(e.title) + '</b>' + (e.key ? '<button class="gkey" data-act="goverse" data-id="' + e.key.ref + '"><i>«' + esc(e.key.text) + '»</i> ' + esc(gref(e.key.ref)) + '</button>' : '') + '</span>' + (ppl.length ? '<span class="stack sm">' + ppl.slice(0, 3).map(function (p) { return avatarOf(p, 's28'); }).join('') + '</span>' : '') + '</div>';
    }).join('') + '</div>';
    if (b.image) h += '<p class="gtline">' + GIMGS(b.image.form, 16, '#B8E026') + 'Открылся образ «' + esc(b.image.line || '') + '»</p>';
    return h + gFindSlot(n) + '<button class="gto" data-act="g" data-g="plan">' + esc(b.label || 'К плану') + ' ›</button></section>';
  }

  /* ---------- Находки главы: шесть направлений, карусель находок и раскрытие одной из них под каруселью ---------- */
  var GDIRS = ['power', 'life', 'faith', 'nature', 'word', 'people'], gfnOpen = null;
  function gFnPanel(n, id) {
    var s = gStop(n, id); if (!s) return '';
    var d = factDir(s) || 'word', v = s.verseId, at = gref(v), head = '<div class="gfn-p" style="--d:' + FDIR[d].color + '">';
    if (!s.open) return head + '<p class="gfn-x">Эта находка ждёт в тексте, у стиха ' + at + '. Её открывает значок на поле.</p><button class="gfn-go" data-act="g" data-g="goto" data-id="' + esc(s.id) + '" data-v="' + v + '">Открыть у стиха ' + at + I('arrow', 16, 'currentColor', 2.4) + '</button></div>';
    var m = gMarkBy(s.id, v), body = (m && m.body) || [s.short];
    var src = (s.sources || []).filter(function (x) { return x.ref || x.title; }).map(function (x) { return '<li>' + esc(x.ref || '') + (x.title && x.title !== x.ref ? '<span>' + esc(x.title) + '</span>' : '') + '</li>'; }).join('');
    return head + '<h4>' + esc(s.title) + '</h4>' + body.map(function (t) { return '<p>' + lr(esc(t)) + '</p>'; }).join('') +
      (GCERT[s.certainty] ? '<p class="gfn-cert">' + GCERT[s.certainty] + '</p>' : '') +
      (src ? '<div class="gfn-src"><span>Источники</span><ul>' + src + '</ul></div>' : '') +
      '<button class="gfn-go" data-act="goverse" data-id="' + (s.origin || v) + '">' + esc(ref(s.origin || v)) + I('arrow', 16, 'currentColor', 2.4) + '</button></div>';
  }
  function gFindBlock(n) {
    var b = gBook(n); if (!b || !b.stops.length) return '';
    var on = gfnOpen && gfnOpen.n === n ? gfnOpen.id : null;
    var six = GDIRS.map(function (d) {
      var x = b.dirs[d] || { n: 0, m: 0 };
      return '<button class="gfn-d' + (x.m ? '' : ' none') + (x.n ? ' has' : '') + '" style="--d:' + FDIR[d].color + '" data-act="g" data-g="fdir" data-id="' + d + '"' + (x.m ? '' : ' disabled') + ' aria-label="' + FDIR[d].name + ': найдено ' + x.n + ' из ' + x.m + '"><i>' + factIcon(d, 22, 'currentColor') + '</i><b>' + (x.m ? x.n + '<small>/' + x.m + '</small>' : '<small>—</small>') + '</b><span>' + FDIR[d].short + '</span></button>';
    }).join('');
    var tiles = b.stops.map(function (s) {
      var d = factDir(s) || 'word', at = gref(s.verseId);
      return '<button class="gfn-t' + (s.open ? ' open' : '') + '" style="--d:' + FDIR[d].color + '" data-act="g" data-g="fnd" data-id="' + esc(s.id) + '" data-ch="' + n + '" data-dir="' + d + '" aria-expanded="' + (on === s.id) + '" aria-controls="gfn-acc">' + factPattern(d, 'gpt') + '<i>' + factIcon(d, 28, 'currentColor') + '</i><em>' + FDIR[d].name + '</em><b>' + (s.open ? esc(s.title) : 'Ждёт у стиха ' + at) + '</b><span>' + (s.open ? 'Стих ' + at : 'Ещё не открыта') + '</span></button>';
    }).join('');
    var sum = b.found ? '<b>' + b.found + '</b><span>из ' + b.total + ' найдено</span>' : '<b>' + b.total + '</b><span>' + plural(b.total, 'находка ждёт', 'находки ждут', 'находок ждут') + ' в тексте</span>';
    return '<div class="gfn" data-ch="' + n + '"><div class="gfn-top"><div><h3>Находки главы</h3><p class="gfn-sum">' + sum + '</p></div><span class="gfn-m">' + MPEEK(b.found ? 'joy' : 'read') + '</span></div><div class="gfn-six">' + six + '</div><div class="gfn-car" role="group" aria-label="Находки: листается вбок">' + tiles + '</div><div class="gfn-acc" id="gfn-acc">' + (on ? gFnPanel(n, on) : '') + '</div></div>';
  }
  // Блок строится, когда читатель подходит к концу главы: переход между главами не тратит на это время
  function gFindSlot(n) { return '<div class="gfn" data-ch="' + n + '" data-lazy></div>'; }
  function gFindFill(el) { var d = document.createElement('div'); d.innerHTML = gFindBlock(+el.dataset.ch); if (d.firstChild) el.parentNode.replaceChild(d.firstChild, el); else el.remove(); }
  function gFindWatch(sc) {
    var el = sc.querySelector('.gfn[data-lazy]'); if (!el) return;
    if (!window.IntersectionObserver) return gFindFill(el);
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); if (el.isConnected) gFindFill(el); } }, { root: sc, rootMargin: '0px 0px 900px 0px' });
    io.observe(el);
  }
  // Открыли остановку или ответили — находки в конце главы обновляются на месте
  function gRefresh(n) {
    gBookCache = {};
    var old = document.querySelector('#rscroll .gfn[data-ch="' + n + '"]:not([data-lazy])'); if (!old) return;
    var x = old.querySelector('.gfn-car').scrollLeft, d = document.createElement('div'); d.innerHTML = gFindBlock(n);
    var nw = d.firstChild; if (!nw) return;
    old.parentNode.replaceChild(nw, old); nw.querySelector('.gfn-car').scrollLeft = x;
  }
  function gFnHeight(acc, a, b, done) {
    if (acc.getAnimations) acc.getAnimations().forEach(function (x) { x.cancel(); });
    if (reduced() || !acc.animate) { if (done) done(); return; }
    var an = acc.animate([{ height: a + 'px' }, { height: b + 'px' }], { duration: 320, easing: EASE_MOVE, fill: 'forwards' });
    an.onfinish = function () { if (done) done(); an.cancel(); };
  }
  function gCarTo(car, el, center) { car.scrollTo({ left: el.offsetLeft - car.offsetLeft - (center ? (car.clientWidth - el.offsetWidth) / 2 : 20), behavior: reduced() ? 'auto' : 'smooth' }); }
  function gFnToggle(t) {
    var box = t.closest('.gfn'), acc = box.querySelector('.gfn-acc'), car = box.querySelector('.gfn-car'), n = +t.dataset.ch, id = t.dataset.id;
    var was = t.getAttribute('aria-expanded') === 'true', h0 = acc.offsetHeight;
    box.querySelectorAll('.gfn-t').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
    if (was) { gfnOpen = null; gFnHeight(acc, h0, 0, function () { acc.innerHTML = ''; }); return; }
    t.setAttribute('aria-expanded', 'true'); gfnOpen = { n: n, id: id };
    if (acc.getAnimations) acc.getAnimations().forEach(function (x) { x.cancel(); });
    acc.innerHTML = gFnPanel(n, id);
    var h1 = acc.offsetHeight; gFnHeight(acc, h0, h1);
    if (acc.firstChild && acc.firstChild.animate && !reduced()) acc.firstChild.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 60, easing: EASE_IN, fill: 'backwards' });
    gCarTo(car, t, true);
    // если раскрытое уходит за нижний край, страница мягко поднимается; карусель остаётся на виду
    var sc = document.getElementById('rscroll'); if (!sc) return;
    var top = car.getBoundingClientRect().top - sc.getBoundingClientRect().top, over = top + car.offsetHeight + h1 - (sc.clientHeight - 90);
    if (over > 0 && top > 104) { ui.gJump = Date.now() + 1500; sc.scrollBy({ top: Math.min(over, top - 104), behavior: reduced() ? 'auto' : 'smooth' }); }
  }

  /* --- План · Знакомство с Евангелием (S2b/S2c, A5) --- */
  function gTop(title, right) { return '<div class="gtop" style="padding-left:72px;padding-top:0;min-height:44px"><b>' + esc(title) + '</b>' + (right || '') + '</div>'; }
  function gMenuBtn() { return '<button class="gib" data-act="g" data-g="menu" aria-label="Ещё"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg></button>'; }
  function pageGuide(prm) {
    prm = prm || {};
    if (prm.page === 'chronicle') return pageGChron();
    if (prm.page === 'scene') return pageGScene(prm.scene || 'onboard');
    gReset(); var p = gPlan(); if (!p) return titled('Путеводитель', '<div class="empty">Включите формат «Путеводитель» в Мастерской</div>');
    if (!p.onboarded && !p.started) return pageGScene('onboard');  // анкета — только пока Путеводитель не начат
    var here = (p.here && p.here.chapter) || 1, cn = Math.max(1, Math.min(LAST, ui.planCh || here)), c = p.chapters[cn - 1], cur = cn === here;
    var body = '<div class="gplan">' + '<div class="gtop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><b>' + esc(p.plan.title) + '</b><button class="gib s" data-act="g" data-g="chron" aria-label="Хроника"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="11" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M18 7v12a2 2 0 0 1-2 2H8" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>' + gMenuBtn() + '</div>';
    body += '<div class="gareas" role="img" aria-label="План: ты на ' + here + '-й главе">' + p.areas.map(function (a) {
      var mine = a.state === 'done' || a.state === 'current', nextA = a.state === 'open', d = '';
      for (var k = a.from; k <= a.to; k++) d += '<i class="' + (H.isRead(k) ? 'r' : k === here ? 'c' : '') + '"></i>';
      return '<button class="ga ' + (mine ? 'mine' : nextA ? 'next' : 'fog') + (a.state === 'current' ? ' cur' : '') + '" style="flex:' + (a.to - a.from + 1) + '" data-act="g" data-g="pch" data-id="' + a.from + '"><span class="bx">' + d + '</span><span class="nm">' + esc(mine || a.reveal ? a.title : '···') + '</span></button>';
    }).join('') + '<span class="ga soon" style="flex:2.2"><span class="bx"></span><span class="nm">скоро</span></span></div>';
    var nx = p.next;  // карусель глав: листается, соседние карточки видны с краёв, точки — по главам
    body += '<p class="meta gcnt" style="margin:8px 20px 0">' + gCnt() + '</p><div class="gstage" id="gcar" data-start="' + (cn - 1) + '">' + p.chapters.map(function (c, i) { var cn = i + 1, cur = cn === here, steps = c.steps || []; return '<div class="gcw" data-ch="' + cn + '"><div class="gccard"><span class="corner"></span><span class="glab">Глава ' + cn + ' · Ин ' + cn + '</span><b class="gtt">' + esc(c.title || 'Глава ' + cn) + '</b>' +
      ((c.events || []).length ? gEvList(c.events.map(function (e) { return Object.assign({}, e, { state: e.state === 'current' ? 'current' : e.state }); })) : '<p class="meta" style="color:#4A5A61;margin:0">События этой главы появятся позже</p>') + '<span style="margin-top:auto"></span>' +
      (cur && nx ? '<button class="gcta" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">' + esc(nx.cta || 'Продолжить') + ': ' + esc(nx.title) + ' <span>· ~' + nx.minutes + ' мин</span></button>' : '<button class="gcta ghost" data-act="read" data-ch="' + cn + '">' + (c.state === 'done' ? 'Перечитать Ин ' + cn : 'Читать Ин ' + cn) + '</button>') + '</div>' +
      (c.thought ? '<button class="gmasb" data-act="g" data-g="thought" data-id="' + cn + '" aria-label="Мысль маскота о главе">' + MASCOT(72, 'joy') + (cur ? '<i></i>' : '') + '</button>' : '') + '</div>'; }).join('') + '</div><div class="hdots gdots" id="gdots" aria-hidden="true">' + p.chapters.map(function (x, i) { return '<i class="' + (i === cn - 1 ? 'on' : '') + '"></i>'; }).join('') + '</div>';
    var t = p.images;
    body += '<div class="gtruths"><span class="cells">' + gCells(t.items) + '</span><span class="t"><b>Образы · ' + t.open + ' из ' + t.total + '</b><span>Открываются по ходу чтения.</span></span></div>';
    if (p.draft) body += '<p class="gdraft">Тексты — черновик</p>';
    return '<div class="screen">' + body + '</div></div>';
  }
  function gAfterPlan() {
    var p = gPlan(); if (!p || !document.getElementById('gcar')) return;  // на вопросах знакомства плана ещё нет: мысль закрыла бы их
    var pt = (p.pendingImages || [])[0]; if (pt && !ui.gImageSeen[pt.id]) { ui.gImageSeen[pt.id] = 1; gMoment(gImageHtml(pt, p.images.items, 'Открылся по ходу чтения')); gcmd('seen', { kind: 'scene', id: pt.id }); gReset(); }
    else if (p.mascot && p.mascot.text && !ui.gWelcome) { ui.gWelcome = 1; gThought({ text: p.mascot.text, refs: p.mascot.refs }, 'О плане'); }
  }
  function gThought(t, label) {
    var d = gMoment('<div class="gmc glass pk">' + MPEEK('fact', 'top') + '<span class="glab">' + esc(label || 'О главе целиком') + '</span><p class="gth big">' + gTextPlain(t) + '</p><div class="two"><button class="btn" data-act="g" data-g="mclose">Понятно</button></div></div>');
    d.classList.add('soft');
  }

  /* --- Хроника (H1): ответы скрыты, только найденные факты --- */
  function pageGChron() {
    var c = gpage({ page: 'chronicle' }); if (!c) return titled('Хроника', '');
    var body = gTop('Хроника', gMenuBtn()), t = c.images;
    var got = t.items.filter(function (x) { return x.open; });
    body += '<div class="gtruths top"><span class="cells">' + gCells(t.items) + '</span><span class="t"><b>Образы · ' + t.open + ' из ' + t.total + '</b><span class="gimgs">' + (got.length ? got.map(function (x) { return '<button class="glink" data-act="g" data-g="image" data-id="' + esc(x.id) + '">' + esc(x.line) + '</button>'; }).join('') : 'Пока не открыты') + '</span></span></div>';
    var chs = c.chapters || [];
    if (!chs.length) body += '<div class="empty">Здесь появятся события, когда пройдёшь первый шаг</div>';
    body += '<div class="grail chron">' + chs.map(function (ch) {
      return '<div class="gchap"><span class="c">' + ch.chapter + '</span><b>' + esc(ch.title || 'Глава ' + ch.chapter) + '</b></div>' + ch.events.map(function (e) {
        var ppl = H.on('bsa.dossier') ? (e.people || []).filter(function (p) { return ent(p).type === 'person'; }) : [];
        return '<div class="gnode done"><span class="gdot">' + I('check', 11, 'currentColor', 3.4) + '</span><span class="x"><b>' + esc(e.title) + '</b><span class="meta">' + esc(e.label) + (e.place && H.on('bsa.map') ? ' · ' + esc(ent(e.place).name) : '') + '</span>' +
          (e.thought ? '<p class="gcth">' + gTextPlain(e.thought) + '</p>' : '') +
          (e.answer ? '<button class="gansb" data-act="g" data-g="ansshow">Твой ответ · показать</button><span class="gansv" hidden>«' + esc(e.answer.text || e.answer.label) + '»</span>' : '') +
          ((e.facts || []).length ? '<span class="gfcs">' + e.facts.map(function (f) { return '<button class="gfc dark" data-act="g" data-g="factsheet" data-id="' + esc(f.factId) + '"><i></i>' + esc(f.title) + '</button>'; }).join('') + '</span>' : '') +
          (ppl.length ? '<span class="stack sm">' + ppl.slice(0, 4).map(function (p) { return avatarOf(p, 's28'); }).join('') + '</span>' : '') + '</span></div>';
      }).join('');
    }).join('') + '</div>';
    return shell('<div style="padding-top:44px">' + body + '</div>');
  }
  function gFactSheet(fid) {
    var f = null; for (var c = 1; c <= LAST && !f; c++) gMarks(c).forEach(function (g) { if (!f && g.mark.id === fid) f = g; });
    if (!f) { var ch = gpage({ page: 'chronicle' }); (ch && ch.chapters || []).forEach(function (x) { x.events.forEach(function (e) { (e.facts || []).forEach(function (y) { if (y.factId === fid) f = { verseId: y.ref, mark: { title: y.title, body: [y.short] } }; }); }); }); }
    if (!f) return;
    openSheet('<div class="pad"><span class="mono">Факт · ' + esc(ref(f.verseId)) + '</span><h2 style="font-size:22px">' + esc(f.mark.title) + '</h2>' + (f.mark.body || []).map(function (p) { return '<p class="desc">' + esc(p) + '</p>'; }).join('') + (srcRefs(f.mark.sources) ? '<p class="meta">Источники: ' + esc(srcRefs(f.mark.sources)) + '</p>' : '') + '<button class="btn w" data-act="goverse" data-id="' + f.verseId + '">Читать ' + esc(ref(f.verseId)) + '</button></div>', { label: f.mark.title });
  }

  /* --- Вход (Q6/Q7) и финал «Оглянуться на книгу»: «выбор картами» --- */
  function pageGScene(scene) {
    var s = gpage({ page: 'scene', scene: scene }); if (!s) return titled('Путеводитель', '');
    if (scene === 'onboard') {
      var o = ui.gOnb || (ui.gOnb = { i: 0, a: {} }), q = s.questions[o.i], pk = o.a[q.key], pick = q.multi ? (pk && pk.length ? pk[0] : null) : pk;
      return '<div class="screen gscene">' + '<div class="gtop"><button class="glass" data-act="g" data-g="onbback" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span class="gdots">' + s.questions.map(function (x, i) { return '<i class="' + (i <= o.i ? 'on' : '') + '"></i>'; }).join('') + '</span><button class="glink" data-act="g" data-g="onbskip">Пропустить всё</button></div>' +
        '<div class="gsc">' + MPEEK(pick ? 'joy' : 'hello', 'big') + '<div class="gsay"><b>' + esc(q.question) + '</b><span>' + esc(pick ? q.reply[pick] : q.subtitle) + '</span></div>' +
        '<div class="gcards">' + q.cards.map(function (c) { var on = q.multi ? pk && pk.indexOf(c.id) >= 0 : pick === c.id; return '<button class="gcardo' + (on ? ' on' : '') + '" data-act="g" data-g="onbpick" data-id="' + esc(c.id) + '" aria-pressed="' + !!on + '">' + esc(c.label) + '</button>'; }).join('') + '</div></div>' +
        '<div class="gbtm fixed"><button class="btn w"' + (pick ? '' : ' disabled') + ' data-act="g" data-g="onbnext">' + (o.i < s.questions.length - 1 ? 'Далее' : 'Начнём') + '</button></div>' + (s.draft ? '<p class="gdraft abs">Тексты — черновик</p>' : '') + '</div>';
    }
    if (scene === 'finale' || scene === 'after') {
      var sq = s.questions[0], aq = s.questions[1];
      return '<div class="screen gscene">' + '<div class="gtop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span></span></div>' +
        '<div class="gsc gfin">' + MPEEK('read', 'big') + '<div class="gsay"><b>' + esc(s.title) + '</b><span>' + gTextPlain(s.text) + '</span></div>' +
        (sq.options.length ? '<p class="gfq">' + esc(sq.question) + '</p><div class="gmcs gfsc">' + sq.options.map(function (o) { var on = sq.chosen === o.id; return '<button class="gmco' + (on ? ' on' : '') + '" data-act="g" data-g="finscene" data-id="' + esc(o.id) + '" aria-pressed="' + on + '">' + esc(o.title) + '<span>' + esc(o.label) + '</span></button>'; }).join('') + '</div>' : '') +
        '<p class="gfq">' + esc(aq.question) + '</p><div class="gown gfown"><textarea id="gfinq" rows="3" placeholder="Можно записать здесь — видно только тебе" aria-label="' + esc(aq.question) + '">' + esc(aq.value) + '</textarea><button class="btn sm" data-act="g" data-g="finsave">Сохранить</button></div>' +
        '<div class="gmcs">' + s.actions.map(function (a, i) { return '<button class="gmco' + (i ? '' : ' main') + '" data-act="open" data-open="' + esc(a.open) + '" data-params="' + esc(JSON.stringify(a.params || {})) + '">' + esc(a.label) + '</button>'; }).join('') + '</div>' + (s.draft ? '<p class="gdraft">Тексты — черновик</p>' : '') + '</div></div>';
    }
    return titled('Путеводитель', '');
  }
  function gMenu() {
    var p = gPlan() || {}, th = p.themes || {};
    openSheet('<div class="pad"><h2 style="font-size:22px">План</h2><span class="mono">Тема вопросов</span>' + ((p.likes || []).length > 1 ? '<p class="meta">Выбрано: ' + esc(p.likes.map(function (k) { return th[k]; }).join(' · ')) + '. Вопросы подбираются по первой теме.</p>' : '') + '<div class="chips">' + Object.keys(th).map(function (k) { return '<button class="tag' + (p.theme && p.theme.id === k ? ' on' : '') + '" data-act="g" data-g="theme" data-id="' + k + '">' + esc(th[k]) + '</button>'; }).join('') + '</div>' +
      '<button class="setrow" data-act="g" data-g="chipmode">Маскот у плашки шага: ' + (ui.gChipMode === 'fig' ? 'в полный рост' : 'в кружке') + '</button><button class="setrow" data-act="g" data-g="clear">Удалить мои ответы</button><button class="setrow" data-act="g" data-g="restart" style="color:var(--meta)">Начать план заново</button></div>', { label: 'План' });
  }
  function guideAct(g, t) {
    var id = t.dataset.id;
    switch (g) {
      case 'q': case 'f': if (gOpenNow && gOpenNow.id === id) gCloseCloud(); else gOpenCloud(g, id, t.dataset.v); break;
      case 'close': gCloseCloud(); break;
      case 'fnd': gFnToggle(t); break;
      case 'fdir': var car = t.closest('.gfn').querySelector('.gfn-car'), first = car.querySelector('.gfn-t[data-dir="' + id + '"]'); if (first) { gCarTo(car, first); if (first.getAttribute('aria-expanded') !== 'true') gFnToggle(first); } break;
      case 'goto': var gv = t.dataset.v; if (!ui.marks) { ui.marks = true; saveUi(); render(); } gOpenCloud('f', id, gv); break;
      case 'own': var w = t.parentNode.querySelector('.gown'); if (w) { w.hidden = false; t.hidden = true; w.querySelector('textarea').focus(); } break;
      case 'ans':
        var txt = t.dataset.o === 'own' ? (t.parentNode.querySelector('textarea') || {}).value : null;
        if (t.dataset.o === 'own' && !(txt || '').trim()) return;
        var was = (gMarkBy(id, gOpenNow.vid) || {}).answered;
        gcmd('answer', { questionId: id, option: t.dataset.o, text: txt || undefined }); gMarkCache = {};
        if (!was) gNoteQuestion(id, gOpenNow.vid);
        var cl = app.querySelector('.gcl:not(.gone)'), m = gMarkBy(id, gOpenNow.vid); if (cl && m) { cl.innerHTML = gQuestionHtml(m, gOpenNow.vid); var pw = app.querySelector('.gsh:not(.out) .gpkw'); if (pw) { pw.classList.remove('in'); pw.innerHTML = MPEEK('joy'); void pw.offsetWidth; gPeekIn(pw); } var rw = app.querySelector('.v[data-vid="' + gOpenNow.vid + '"]'); gFit(cl.parentNode, rw); }
        gRefresh(chOf(gOpenNow.vid));
        break;
      case 'ref': if (gOpenNow) { gPillOn(); gCloseCloud(true); scrollToVerse(t.dataset.v, true); } break;
      case 'back': var pp = gPill; gPillOff(); gPill = null; if (pp) { scrollToVerse(pp.vid, true); setTimeout(function () { gOpenCloud(pp.kind, pp.id, pp.vid, true); }, 380); } break;
      case 'hint': var c = document.getElementById('gchip'), h = c && c._hint; if (h) openTarget(h.open, h.params); break;
      case 'plan': closeSheet(true); var mo = app.querySelector('.gmo'); if (mo) mo.remove(); gReset(); ui.planCh = 0; if (gTopItem() && gTopItem().id === 'research' && !(gTopItem().params || {}).page) render(); else { ui.stack.push({ id: 'research', params: {} }); render(); } break;
      case 'image': var iv = gpage({ page: 'scene', scene: 'image', imageId: id }); if (iv && iv.image.open) gMoment(gImageHtml(iv.image, iv.cells)); break;
      case 'mclose': var mo3= app.querySelector('.gmo'); if (mo3) mo3.remove(); break;
      case 'chron': gCloseCloud(); closeSheet(true); ui.stack.push({ id: 'research', params: { page: 'chronicle' } }); render(); break;
      case 'scene': var mo4 = app.querySelector('.gmo'); if (mo4) mo4.remove(); ui.stack.push({ id: 'research', params: { page: 'scene', scene: id } }); render(); break;
      case 'factsheet': gFactSheet(id); break;
      case 'pch': ui.planCh = +id; render(); break;
      case 'thought': var pl = gPlan(); gThought(pl.chapters[+id - 1].thought); break;
      case 'menu': gMenu(); break;
      case 'chipmode': ui.gChipMode = ui.gChipMode === 'fig' ? 'circle' : 'fig'; saveUi(); closeSheet(); toast(ui.gChipMode === 'fig' ? 'Маскот у плашки — в полный рост' : 'Маскот у плашки — в кружке'); render(); break;
      case 'theme': gcmd('setTheme', { like: id }); gReset(); closeSheet(); toast('Тема вопросов изменена'); break;
      case 'clear': gcmd('clearAnswers'); gReset(); closeSheet(); toast('Ответы удалены с устройства'); render(); break;
      case 'restart': gcmd('restart'); gReset(); ui.gShown = {}; ui.gOnb = null; closeSheet(); render(); break;
      case 'ansshow': var v = t.nextElementSibling; if (v) { v.hidden = !v.hidden; t.textContent = v.hidden ? 'Твой ответ · показать' : 'Твой ответ · скрыть'; } break;
      case 'onbpick': var oq = gpage({ page: 'scene', scene: 'onboard' }).questions[ui.gOnb.i], oa = ui.gOnb.a; if (oq.multi) { var ol = oa[oq.key] || []; oa[oq.key] = ol.indexOf(id) >= 0 ? ol.filter(function (k) { return k !== id; }) : ol.concat(id); } else oa[oq.key] = id; render(); break;
      case 'onbnext': var sq2 = gpage({ page: 'scene', scene: 'onboard' }); if (ui.gOnb.i < sq2.questions.length - 1) { ui.gOnb.i++; render(); } else { var oan = ui.gOnb.a; gcmd('onboard', { answers: { like: (oan.like || [])[0], likes: oan.like || [] } }); ui.gOnb = null; gReset(); ui.stack[ui.stack.length - 1] = { id: 'research', params: {} }; render(); } break;
      case 'onbback': if (ui.gOnb && ui.gOnb.i > 0) { ui.gOnb.i--; render(); } else { ui.gOnb = null; ui.stack.pop(); render(); } break;
      case 'onbskip': gcmd('skipOnboard'); ui.gOnb = null; gReset(); ui.stack[ui.stack.length - 1] = { id: 'research', params: {} }; render(); break;
      // выбор сцены и заметка — без перерисовки, чтобы не сбивать прокрутку и набранный текст
      case 'finscene': gcmd('reflect', { scene: id }); var fs = gpage({ page: 'scene', scene: 'finale' }), rr = fs.actions[0], rb = app.querySelector('.gfin .gmco.main'); app.querySelectorAll('.gfsc .gmco').forEach(function (x) { var on = x.dataset.id === id; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); }); if (rb) { rb.textContent = rr.label; rb.dataset.open = rr.open; rb.dataset.params = JSON.stringify(rr.params); } break;
      case 'finsave': var ta = document.getElementById('gfinq'); if (ta) { gcmd('reflect', { question: ta.value.trim() }); toast('Сохранено на этом устройстве'); } break;
      case 'plbook': ui.plBook = !ui.plBook; render(); break;
      case 'plsrc': plSrcSheet(); break;
      case 'plsrcset': ui.plSrc = id; ui.plFi = 0; closeSheet(); render(); break;
      case 'plcat': ui.plCat = id; ui.plFi = 0; render(); break;
      case 'plfi': ui.plFi = +id; render(); break;
    }
  }
  function gTopItem() { return ui.stack[ui.stack.length - 1]; }
  ui.gHookOff = {}; ui.gShown = {}; ui.gImageSeen = {};

