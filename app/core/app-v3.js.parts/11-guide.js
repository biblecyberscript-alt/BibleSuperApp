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
  function MFIG(name) { return '<img class="gfig" src="' + GMA + name + '.webp" alt="" aria-hidden="true" decoding="async">'; }
  // Знак истины: оригами-сердце (знаки истин 2–4 — TODO, пока тоже сердце)
  function TRUTH(s, c) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 104 L16 58 L28 24 L60 40 L92 24 L104 58 Z" fill="' + (c || '#19252A') + '"/><path d="M60 40 L60 104 L16 58 Z" fill="' + (c || '#19252A') + '" opacity=".72"/></svg>'; }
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
  var gPlanCache = null;
  function gPlan() { if (!G()) return null; if (!gPlanCache) gPlanCache = gpage({}); return gPlanCache; }
  function gReset() { gPlanCache = null; gMarkCache = {}; }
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
  function gMarkBy(id, vid) { var r = gMarks(chOf(vid)).filter(function (g) { return g.mark.id === id; })[0]; return r && r.mark; }
  function gCloseCloud(keep) {
    var c = app.querySelector('.gcl'); if (c) c.remove(); app.querySelectorAll('.gpkw').forEach(function (x) { x.remove(); });
    app.querySelectorAll('.v mark.g').forEach(function (m) { var v = m.closest('.v'); if (v) v.querySelector('p').innerHTML = '<sup>' + vOf(v.dataset.vid) + '</sup>' + verseText(VERSE[v.dataset.vid]); });
    var was = gOpenNow; if (!keep) gOpenNow = null;
    if (was) { var b = app.querySelector('.gm.g.on'); if (b) { b.classList.remove('on'); var m = gMarkBy(was.id, was.vid); if (m && gDone(m)) { b.classList.add('done'); b.innerHTML = GOK; } } }
  }
  function gOpenCloud(kind, id, vid, keepScroll) {
    gCloseCloud(); gPillOff(); app.querySelectorAll('.gbub,.shint').forEach(function (x) { x.remove(); });
    var m = gMarkBy(id, vid), sc = document.getElementById('rscroll'), row = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!m || !row) return;
    gOpenNow = { kind: kind, id: id, vid: vid };
    if (kind === 'f' && !m.open) { gcmd('openFact', { factId: id }); gMarkCache = {}; }
    if (m.phrase) row.querySelector('p').innerHTML = '<sup>' + vOf(vid) + '</sup>' + verseText(VERSE[vid], m.phrase).replace('<mark class="ask">', '<mark class="ask g">');
    var btn = row.querySelector('.gm.g[data-id="' + id + '"]'); if (btn) { btn.classList.add('on'); btn.classList.remove('done'); btn.innerHTML = kind === 'q' ? GQ : GI; }
    var d = document.createElement('div'); d.className = 'gcl'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', kind === 'q' ? 'Вопрос' : 'Факт');
    d.innerHTML = kind === 'q' ? gQuestionHtml(m) : gFactHtml(m, vid);
    sc.appendChild(d);
    // под строкой, если хватает места до чипа, иначе над ней; строку не перекрывает (ui-rules §1)
    var scr = document.getElementById('scr'), top = row.offsetTop + scr.offsetTop, hb = row.offsetHeight, ch = d.offsetHeight, view = sc.clientHeight, chip = 150, PK = 92;  // PK — сколько маскот выглядывает над облаком
    var below = top + hb + 8 + PK, rel = below - sc.scrollTop;
    var up = rel + ch > view - chip && top - ch - 8 - PK - sc.scrollTop > 70;
    d.style.top = (up ? top - ch - 8 : below) + 'px'; d.classList.add(up ? 'up' : 'down');
    d.style.minHeight = ch + 'px';
    var pk = document.createElement('div'); pk.className = 'gpkw'; pk.innerHTML = MPEEK(kind === 'q' ? (m.answered ? 'joy' : 'think') : 'fact'); pk.style.top = (parseFloat(d.style.top) - PK) + 'px'; sc.appendChild(pk);
    if (!keepScroll) { var ct = up ? top - ch - 8 - PK : top, cb = up ? top + hb : below + ch; if (ct - sc.scrollTop < 112 || cb - sc.scrollTop > view - chip) sc.scrollTo({ top: Math.max(0, ct - 112), behavior: 'smooth' }); }
    gSwipe(d);
  }
  function gQuestionHtml(m) {
    var a = m.answered, h = '<p class="gq">' + esc(m.text) + '</p>';
    var ao = a && a.option;
    h += '<div class="gopts">' + m.options.map(function (o) { return '<button class="gopt' + (ao === o.id ? ' on' : '') + '" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="' + o.id + '" aria-pressed="' + (ao === o.id) + '">' + esc(o.label) + '</button>'; }).join('') + (m.own ? '<button class="gopt own' + (ao === 'own' ? ' on' : '') + '" data-act="g" data-g="own"' + (ao === 'own' ? ' hidden' : '') + '>Свои мысли</button><div class="gown"' + (ao === 'own' ? '' : ' hidden') + '><textarea rows="3" placeholder="Твои мысли — видны только тебе" aria-label="Свои мысли">' + esc(ao === 'own' ? a.text || '' : '') + '</textarea><button class="btn sm" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="own">Сохранить</button></div>' : '') + '</div>';
    if (a) {
      if (m.reply) h += '<p class="grep">' + gText(m.reply) + '</p>';
      if (m.truth) h += '<span class="gtr">' + TRUTH(16, '#4A5A61') + 'Истина ' + m.truth.n + (m.truth.line ? ' · ' + esc(m.truth.line) : ' · скоро') + '</span>';
    }
    return h + '<button class="gcx" data-act="g" data-g="close" aria-label="Закрыть">×</button><button class="sr" data-act="g" data-g="close">Закрыть</button>';
  }
  function gFactHtml(m, vid) {
    var h = '<span class="glab">Факт · ' + esc(ref(m.origin || vid)) + '</span><b class="gft">' + esc(m.title) + '</b>' + (m.body || []).map(function (p) { return '<p class="gfb">' + lr(esc(p)) + '</p>'; }).join('');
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

  /* --- итог шага и истина: «карта момента» поверх затемнения --- */
  function gMoment(html) { var o = app.querySelector('.gmo'); if (o) o.remove(); var d = document.createElement('div'); d.className = 'gmo'; d.setAttribute('role', 'dialog'); d.innerHTML = html; (app.querySelector('.screen') || app).appendChild(d); return d; }
  function gEvList(evs) { return '<div class="gevs">' + evs.map(function (e) { return '<div class="gerow ' + e.state + '"><span class="gdot">' + (e.state === 'done' ? I('check', 11, 'currentColor', 3.6) : '') + '</span><span class="t">' + esc(e.title) + '</span>' + (e.ref ? '<span class="r">' + esc(rangeRef(e.ref).replace('Ин ', '')) + '</span>' : '') + '</div>'; }).join('') + '</div>'; }
  function gSummary(b) {
    var nx = b.next, h = '<div class="gmc pk">' + MPEEK('joy', 'top') + '<span class="glab">Иоанн ' + b.chapter.n + '</span><b class="gtt">' + esc(b.chapter.title) + '</b>' + gEvList(b.chapter.events.map(function (e) { return Object.assign({}, e, { state: e.state === 'current' ? 'done' : e.state }); })) + '<i class="gsep"></i>' +
      (b.thought ? '<p class="gth">' + gTextPlain(b.thought) + '</p>' : '') +
      ((b.opened || []).length ? '<div class="gop"><span class="glab">Открыто · факты</span><div>' + b.opened.map(function (f) { return '<button class="gfc" data-act="g" data-g="factsheet" data-id="' + esc(f.factId) + '"><i></i>' + esc(f.title) + '</button>'; }).join('') + '</div></div>' : '') + '</div>';
    h += '<div class="gbtm">' + (b.finale ? '<button class="btn w" data-act="g" data-g="scene" data-id="finale">К финалу</button>' : nx ? '<button class="btn w" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">Дальше: ' + esc(nx.label) + ' · ~' + nx.minutes + ' мин</button>' : '') + '<button class="glink" data-act="g" data-g="plan">' + esc(b.toPathLabel || 'К плану') + '</button></div>';
    return h;
  }
  function gTruthHtml(t, cells, mode) {
    var h = '<div class="gmc truth"><span class="glab">Истина ' + t.n + ' из 4</span><span class="gorig">' + TRUTH(96, '#19252A') + '</span><b class="gtt">' + esc(t.title || t.line) + '</b>' + (t.verse ? '<p class="gverse">«' + esc(t.verse.text) + '»<span>' + esc(ref(t.verse.id)) + '</span></p>' : '') + (t.text ? '<p class="gth">' + gTextPlain(t.text) + '</p>' : '') +
      (cells ? '<div class="gcells">' + cells.map(function (c) { return '<span class="' + (c.open ? 'on' : '') + '">' + (c.open ? TRUTH(22, '#19252A') : LOCK) + '</span>'; }).join('') + '</div>' : '') + (mode === 'read' ? '<span class="glab" style="text-align:center">Открылась, пока ты читал(а)</span>' : '') + '</div>';
    return h + '<div class="gbtm">' + (mode === 'step' ? '<button class="btn w" data-act="g" data-g="plan">К плану</button><button class="glink" data-act="g" data-g="truthnext">Читать дальше</button>' : '<button class="btn w" data-act="g" data-g="mclose">Продолжить</button>') + '</div>';
  }
  var gSum = null;
  function gStepEnd(n) {
    var sm = gInline(n).filter(function (x) { return (x.block || {}).type === 'guideSummary'; })[0]; if (!sm) return;
    var b = sm.block; if (ui.gShown[b.stepId]) return; ui.gShown[b.stepId] = 1;
    gcmd('stepDone', { stepId: b.stepId }); gReset(); gSum = b;
    hintAdd(function () { gPlaque(b); return true; });
  }
  // Нижняя плашка конца шага: не закрывает текст, не блокирует прокрутку; крестик или свайп вниз закрывает
  function gCnt() { var r = H.readCount(), a = BSA.discoveries.list('bsa.research', 'fact').length; return 'Прочитано ' + r + ' из ' + LAST + ' глав · осталось ' + (LAST - r) + (a ? ' · ответов: ' + a : ''); }
  function gPlaque(b) {
    var o = app.querySelector('.gpq'); if (o) o.remove(); var c = document.getElementById('gchip'); if (c) c.remove(); var bb = document.getElementById('gbub'); if (bb) bb.remove();
    var nx = b.next, d = document.createElement('div'); d.className = 'gpq'; d.setAttribute('role', 'status');
    var cur = ((b.chapter || {}).events || []).filter(function (e) { return e.state === 'current'; })[0], left = LAST - H.readCount();
    d.innerHTML = '<span class="t"><b>' + (b.finale ? 'План пройден' : 'Пройдено' + (cur ? ': ' + esc(cur.title) : '')) + '</b><span>' + (b.truth ? 'Открылась истина · ' : '') + (nx ? 'Дальше: ' + esc(nx.title || nx.label) + ' · осталось ' + left : gCnt()) + '</span></span>' +
      (b.finale ? '<button class="gl" data-act="g" data-g="scene" data-id="finale">К финалу</button>' : nx ? '<button class="gl" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">Дальше</button>' : '') +
      '<button class="gx" data-act="g" data-g="pqclose" aria-label="Закрыть">' + I('close', 18, 'currentColor', 2.4) + '</button>';
    var y0 = 0; d.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    d.addEventListener('touchend', function (e) { if (e.changedTouches[0].clientY - y0 > 36) d.remove(); }, { passive: true });
    (app.querySelector('.screen') || app).appendChild(d); pqEnd();
  }
  // у конца главы плашка не закрывает «дверь» и «Читать главу N»
  function pqEnd() {
    var sc = document.getElementById('rscroll'), end = document.getElementById('end'), q = app.querySelector('.gpq');
    if (q && sc && end) q.classList.toggle('off', sc.scrollTop + sc.clientHeight > end.offsetTop - 80);
  }
  // Читалка: следит за прокруткой — зацепка уходит, прогресс шага, подсказка у своего стиха, итог у последнего стиха
  function gWireReader() {
    var sc = document.getElementById('rscroll'); if (!sc || !G() || ui.chTab !== 'text') return;
    var n = ui.ch, chip = document.getElementById('gchip'), ctx = gCtx(n), y0 = sc.scrollTop;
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
    chipCover();
    sc.addEventListener('scroll', function () {
      chipCover(); if (hintQ.length) hintPump();
      var bub = document.getElementById('gbub'); if (bub && !bub.classList.contains('wait') && Math.abs(sc.scrollTop - y0) > 160) bubClose();
      if (st && sm) { var a = sc.querySelector('.v[data-vid="' + st.before + '"]'), z = sc.querySelector('.v[data-vid="' + sm.after + '"]'), pr = document.getElementById('gprog'); if (a && z && pr) { var p = (sc.scrollTop + sc.clientHeight * .6 - a.offsetTop) / Math.max(1, z.offsetTop - a.offsetTop); pr.style.width = Math.max(0, Math.min(1, p)) * 100 + '%'; } }
      if (hintOk && !gHintDone[hint.formatId] && !hintBusy() && !document.getElementById('gbub') && st.block.n > 1 && vis(hint.verseId, .6)) { gHintDone[hint.formatId] = 1; gHint(hint); }
      pqEnd();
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
    if (b.truth) h += '<p class="gtline">' + TRUTH(16, '#B8E026') + 'Открылась истина ' + (b.truth.n || '') + (b.truth.line ? ' · ' + esc(b.truth.line) : '') + '</p>';
    return h + '<button class="gto" data-act="g" data-g="plan">' + esc(b.label || 'К плану') + ' ›</button></section>';
  }

  /* --- План · Знакомство с Евангелием (S2b/S2c, A5) --- */
  function gTop(title, right) { return '<div class="gtop" style="padding-left:72px;padding-top:0;min-height:44px"><b>' + esc(title) + '</b>' + (right || '') + '</div>'; }
  function gMenuBtn() { return '<button class="gib" data-act="g" data-g="menu" aria-label="Ещё"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg></button>'; }
  function pageGuide(prm) {
    prm = prm || {};
    if (prm.page === 'chronicle') return pageGChron();
    if (prm.page === 'churches') return pageGChurches();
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
    var t = p.truths;
    body += '<div class="gtruths"><span class="cells">' + t.items.map(function (x) { return '<span class="' + (x.open ? 'on' : '') + '">' + (x.open ? TRUTH(22, '#19252A') : LOCK) + '</span>'; }).join('') + '</span><span class="t"><b>Истины · ' + t.open + ' из ' + t.total + '</b><span>Откроются сами по ходу чтения — где именно, секрет.</span></span></div>';
    if (p.draft) body += '<p class="gdraft">Тексты — черновик</p>';
    return '<div class="screen">' + body + '</div></div>';
  }
  function gAfterPlan() {
    var p = gPlan(); if (!p) return;
    var pt = (p.pendingTruths || [])[0]; if (pt && !ui.gTruthSeen[pt.id]) { ui.gTruthSeen[pt.id] = 1; gMoment(gTruthHtml(pt, p.truths.items, 'read')); gcmd('seen', { kind: 'scene', id: pt.id }); gReset(); }
    else if (p.mascot && p.mascot.text && !ui.gWelcome) { ui.gWelcome = 1; gThought({ text: p.mascot.text, refs: p.mascot.refs }, 'О плане'); }
  }
  function gThought(t, label) {
    var d = gMoment('<div class="gmc glass"><span class="glab">' + esc(label || 'О главе целиком') + '</span><p class="gth big">' + gTextPlain(t) + '</p><div class="two"><button class="btn" data-act="g" data-g="mclose">Понятно</button></div></div>');
    d.classList.add('soft');
  }

  /* --- Хроника (H1): ответы скрыты, только найденные факты --- */
  function pageGChron() {
    var c = gpage({ page: 'chronicle' }); if (!c) return titled('Хроника', '');
    var body = gTop('Хроника', gMenuBtn()), t = c.truths;
    body += '<div class="gtruths top"><span class="cells">' + t.items.map(function (x) { return '<span class="' + (x.open ? 'on' : '') + '">' + (x.open ? TRUTH(22, '#19252A') : LOCK) + '</span>'; }).join('') + '</span><span class="t"><b>Истины · ' + t.open + ' из ' + t.total + '</b><span>' + esc(t.items.filter(function (x) { return x.open; }).map(function (x) { return x.line; }).join(' · ') || 'Пока закрыты') + '</span></span></div>';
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

  /* --- Вход (Q6/Q7), финал (F4), после выбора (G13), церкви (G14): «выбор картами» --- */
  function pageGScene(scene) {
    var s = gpage({ page: 'scene', scene: scene }); if (!s) return titled('Путеводитель', '');
    if (scene === 'onboard') {
      var o = ui.gOnb || (ui.gOnb = { i: 0, a: {} }), q = s.questions[o.i], pk = o.a[q.key], pick = q.multi ? (pk && pk.length ? pk[0] : null) : pk;
      return '<div class="screen gscene">' + '<div class="gtop"><button class="glass" data-act="g" data-g="onbback" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span class="gdots">' + s.questions.map(function (x, i) { return '<i class="' + (i <= o.i ? 'on' : '') + '"></i>'; }).join('') + '</span><button class="glink" data-act="g" data-g="onbskip">Пропустить всё</button></div>' +
        '<div class="gsc">' + MPEEK(pick ? 'joy' : 'hello', 'big') + '<div class="gsay"><b>' + esc(q.question) + '</b><span>' + esc(pick ? q.reply[pick] : q.subtitle) + '</span></div>' +
        '<div class="gcards">' + q.cards.map(function (c) { var on = q.multi ? pk && pk.indexOf(c.id) >= 0 : pick === c.id; return '<button class="gcardo' + (on ? ' on' : '') + '" data-act="g" data-g="onbpick" data-id="' + esc(c.id) + '" aria-pressed="' + !!on + '">' + esc(c.label) + '</button>'; }).join('') + '</div></div>' +
        '<div class="gbtm fixed"><button class="btn w"' + (pick ? '' : ' disabled') + ' data-act="g" data-g="onbnext">' + (o.i < s.questions.length - 1 ? 'Далее' : 'Начнём') + '</button></div>' + (s.draft ? '<p class="gdraft abs">Тексты — черновик</p>' : '') + '</div>';
    }
    if (scene === 'finale') {
      var ch = s.chosen;
      return '<div class="screen gscene">' + '<div class="gtop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span></span></div>' +
        '<div class="gsc">' + MPEEK('read', 'big') + '<div class="gsay"><span class="gverse">«' + esc(s.verse.text) + '»<i>' + esc(ref(s.verse.id)) + '</i></span><b>' + gTextPlain(s.text) + '</b></div>' +
        '<div class="gmcs">' + s.options.map(function (c) { return '<button class="gmco' + (ch === c.id ? ' on' : '') + '" data-act="g" data-g="finpick" data-id="' + esc(c.id) + '">' + esc(c.label) + '</button>'; }).join('') + '</div></div>' + (s.draft ? '<p class="gdraft abs">Тексты — черновик</p>' : '') + '</div>';
    }
    if (scene === 'after') {
      var c2 = s.content || {};
      return '<div class="screen gscene">' + '<div class="gtop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span></span></div>' +
        '<div class="gsc">' + MPEEK('joy', 'big') + '<div class="gsay"><b>' + esc(c2.title || '') + '</b><span>' + esc(c2.line || '') + '</span>' + (c2.prayer ? '<p class="gprayer">' + esc(c2.prayer) + '</p>' : '') + '</div>' +
        '<div class="gmcs">' + (s.actions || []).map(function (a, i) { return '<button class="gmco' + (i ? '' : ' main') + '" data-act="open" data-open="' + esc(a.open) + '" data-params="' + esc(JSON.stringify(a.params || {})) + '">' + esc(a.label) + '</button>'; }).join('') + '</div></div>' + (s.draft ? '<p class="gdraft abs">Тексты — черновик</p>' : '') + '</div>';
    }
    return titled('Путеводитель', '');
  }
  function pageGChurches() {
    var q = ui.gCity || '', s = gpage({ page: 'churches', query: q }) || {};
    var body = gTop('Церкви рядом') + '<div class="search" style="padding-top:8px"><label>' + I('search', 20, 'currentColor', 2) + '<input id="gcity" type="search" placeholder="Город" value="' + esc(q) + '" aria-label="Город"></label></div>';
    if (q && (s.results || []).length) body += '<div class="elist">' + s.results.map(function (r) { return '<div class="erow" style="align-items:flex-start"><span class="av s40" style="background:var(--surface-2)">' + I('pin', 18, 'var(--m-place)') + '</span><span class="t"><b>' + esc(r.name) + '</b><span>' + esc(r.address) + '</span>' + (r.contacts || []).map(function (c) { return '<span>' + esc(c.value) + '</span>'; }).join('') + '</span></div>'; }).join('') + '</div>';
    else if (q) body += '<div class="empty">' + esc((s.empty && s.empty.line) || 'Пока не нашли церковь в этом городе') + '<button class="btn sm" data-act="toast" data-msg="Напишите нам — поможем найти">Напиши нам</button></div>';
    else body += '<div class="chips" style="margin:16px">' + (s.cities || []).map(function (c) { return '<button class="tag" data-act="g" data-g="city" data-id="' + esc(c.split(',')[0]) + '">' + esc(c) + '</button>'; }).join('') + '</div>';
    if (s.stub) body += '<p class="gdraft">Список — пример, не настоящие адреса</p>';
    return shell('<div style="padding-top:44px">' + body + '</div>');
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
      case 'own': var w = t.parentNode.querySelector('.gown'); if (w) { w.hidden = false; t.hidden = true; w.querySelector('textarea').focus(); } break;
      case 'ans':
        var txt = t.dataset.o === 'own' ? (t.parentNode.querySelector('textarea') || {}).value : null;
        if (t.dataset.o === 'own' && !(txt || '').trim()) return;
        gcmd('answer', { questionId: id, option: t.dataset.o, text: txt || undefined }); gMarkCache = {};
        var cl = app.querySelector('.gcl'), m = gMarkBy(id, gOpenNow.vid); if (cl && m) { cl.innerHTML = gQuestionHtml(m); var pw = app.querySelector('.gpkw'); if (pw) pw.innerHTML = MPEEK('joy'); }
        break;
      case 'ref': if (gOpenNow) { gPillOn(); gCloseCloud(true); scrollToVerse(t.dataset.v, true); } break;
      case 'back': var pp = gPill; gPillOff(); gPill = null; if (pp) { scrollToVerse(pp.vid, true); setTimeout(function () { gOpenCloud(pp.kind, pp.id, pp.vid, true); }, 380); } break;
      case 'hint': var c = document.getElementById('gchip'), h = c && c._hint; if (h) openTarget(h.open, h.params); break;
      case 'plan': closeSheet(true); var mo = app.querySelector('.gmo'); if (mo) mo.remove(); gReset(); ui.planCh = 0; if (gTopItem() && gTopItem().id === 'research' && !(gTopItem().params || {}).page) render(); else { ui.stack.push({ id: 'research', params: {} }); render(); } break;
      case 'truthnext': if (gSum) gMoment(gSummary(gSum)); else { var mo2 = app.querySelector('.gmo'); if (mo2) mo2.remove(); } break;
      case 'pqclose': var pq = app.querySelector('.gpq'); if (pq) pq.remove(); break;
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
      case 'finpick': gcmd('choose', { choice: id }); ui.stack[ui.stack.length - 1] = { id: 'research', params: { page: 'scene', scene: 'after' } }; render(); break;
      case 'city': ui.gCity = id; render(); break;
      case 'plbook': ui.plBook = !ui.plBook; render(); break;
      case 'plsrc': plSrcSheet(); break;
      case 'plsrcset': ui.plSrc = id; ui.plFi = 0; closeSheet(); render(); break;
      case 'plcat': ui.plCat = id; ui.plFi = 0; render(); break;
      case 'plfi': ui.plFi = +id; render(); break;
    }
  }
  function gTopItem() { return ui.stack[ui.stack.length - 1]; }
  ui.gHookOff = {}; ui.gShown = {}; ui.gTruthSeen = {};

