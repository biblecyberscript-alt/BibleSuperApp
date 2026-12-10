# Встраивает экраны Путеводителя в core/app-v3.js и стили в core/app-v3.css
p = 'core/app-v3.js'; s = open(p, encoding='utf-8', newline='').read()
mod = open('work/guide_ui.js', encoding='utf-8', newline='').read()
mod = mod.replace('function top() { return ui.stack[ui.stack.length - 1]; }', 'function gTopItem() { return ui.stack[ui.stack.length - 1]; }').replace('if (top() && top().id', 'if (gTopItem() && gTopItem().id').replace('!(top().params', '!(gTopItem().params')
mod += "  ui.gHookOff = {}; ui.gShown = {}; ui.gTruthSeen = {};\n"
R = []
def rep(a, b, n=1):
    global s
    assert s.count(a) >= 1, a[:70]
    s = s.replace(a, b, n)
anchor = '  /* ---------- Путеводитель ---------- */\n  var TOUR'
rep(anchor, mod + '\n' + anchor)
# значки на полях
rep("""      var q = gutterMarks(chOf(v.id)).filter(function (g) { return g.verseId === v.id; })[0];
      var r = H.on('bsa.map') ? (ROUTES[v.id] || [])[0] : null;
      if (q) {""", """      var gg = G() ? gGutter(v) : '', q = null;
      var r = H.on('bsa.map') ? (ROUTES[v.id] || [])[0] : null;
      if (gg) gm = gg;
      else if (q) {""")
# чип шага поверх читалки
rep("""    else h += '<article class="scr' + (ui.marks ? '' : ' clean') + '" id="scr" aria-label="Текст главы">' + CH[n].verses.map(function (v) { return verseRow(v); }).join('') + '</article>' + chapterEnd(n);
    return h + '<div class="pad-nav"></div></div></div>';""", """    else h += '<article class="scr' + (ui.marks ? '' : ' clean') + '" id="scr" aria-label="Текст главы">' + CH[n].verses.map(function (v) { return verseRow(v); }).join('') + '</article>' + chapterEnd(n);
    return h + '<div class="pad-nav"></div></div>' + (G() && ui.marks && ui.chTab === 'text' ? gChipHtml(n) : '') + '</div>';""")
# конец главы — блок пути
rep("""    h += '<section class="end" id="end"><div class="ok">'""", """    var ge = G() ? gEnd(n) : '';
    if (ge) h += ge + '<div id="jend"></div>'; else h += '<section class="end" id="end"><div class="ok">'""")
rep("""var hh = end.querySelector('h2'); if (hh) hh.textContent = 'Глава ' + n + ' прочитана';""", """var hh = end.querySelector('h2'); if (hh) hh.textContent = hh.dataset.done || ('Глава ' + n + ' прочитана'); var gok = end.querySelector('.ok'); if (gok) gok.classList.add('on'); gReset();""")
rep("""    if (!top && ui.tab === 'bible') afterReader();""", """    gOpenNow = null;
    if (!top && ui.tab === 'bible') { afterReader(); gWireReader(); }
    if (top && top.id === 'research' && !(top.params || {}).page && G()) setTimeout(gAfterPlan, 350);""")
# страницы
rep("      case 'research': return pageFacts();", "      case 'research': return G() ? pageGuide(prm) : pageFacts();")
# цели переходов: chapter: и полные параметры
rep("""  function openTarget(open, params) {
    var m = /^page:([\\w.-]+)/.exec(open || ''); if (!m) return;
    var id = m[1] === 'dossier' && params && params.entityId ? 'person' : m[1];
    closeSheet(true); ui.stack.push({ id: id, params: { id: params && (params.entityId || params.routeId || params.eventId) } }); render();""", """  function openTarget(open, params) {
    var c = /^chapter:JHN\\.(\\d+)/.exec(open || '');
    if (c) { var mo = app.querySelector('.gmo'); if (mo) mo.remove(); var n = +c[1]; ui.gStep = params && params.stepId ? { id: params.stepId, ch: n } : null; gReset(); goRead(n, params && params.verseId && params.verseId !== 'JHN.' + n + '.1' ? params.verseId : null); return; }
    var m = /^page:([\\w.-]+)/.exec(open || ''); if (!m) return;
    var id = m[1] === 'dossier' && params && params.entityId ? 'person' : m[1];
    closeSheet(true); var mo2 = app.querySelector('.gmo'); if (mo2) mo2.remove(); ui.stack.push({ id: id, params: Object.assign({}, params || {}, { id: params && (params.entityId || params.routeId || params.eventId) }) }); render();""")
# клики: действия Путеводителя и закрытие облака нажатием мимо
rep("""    var t = e.target.closest('[data-act]'); if (!t) return;
    var a = t.dataset.act, id = t.dataset.id;""", """    if (gOpenNow && !e.target.closest('.gcl') && !e.target.closest('.gm.g')) { gCloseCloud(); if (!e.target.closest('[data-act]')) return; }
    var t = e.target.closest('[data-act]'); if (!t) return;
    var a = t.dataset.act, id = t.dataset.id;""")
rep("      case 'tab': closeSheet(true);", "      case 'g': guideAct(t.dataset.g, t); break;\n      case 'tab': closeSheet(true);")
rep("""  app.addEventListener('input', function (e) {""", """  app.addEventListener('change', function (e) { if (e.target.id === 'gcity') { ui.gCity = e.target.value.trim(); render(); } });
  app.addEventListener('input', function (e) {""")
# формат в меню и Мастерской
rep("""    'bsa.research': { name: 'Исследование', sub: function () { return 'Вопросы на полях и факты'; }, icon: 'owl', page: 'research' },""", """    'bsa.research': { name: 'Путеводитель', sub: function () { var p = gPlan(); return p ? 'План · ' + H.readCount() + ' из ' + LAST : 'План чтения с маскотом'; }, icon: 'mascot', page: 'research' },""")
rep("""function fthumb(fid) { var f = FMT[fid]; if (f.icon === 'owl') return OWL(34);""", """function fthumb(fid) { var f = FMT[fid]; if (f.icon === 'mascot') return MASCOT(40, 'calm'); if (f.icon === 'owl') return OWL(34);""")
# главная: баннер Путеводителя вместо «Находки дня»
rep("""    if (H.on('bsa.research')) for (var c = 1; c <= LAST && !find; c++) gutterMarks(c).forEach(function (g) { if (!find && !H.isOpen('fact', g.mark.id)) find = g; });""", """    var gb = gz('home.banners')[0];
    if (gb) h += '<button class="card gban" style="margin-top:22px" data-act="open" data-open="' + esc(gb.open) + '" data-params="' + esc(JSON.stringify(gb.params || {})) + '"><span class="thumb" style="background:none">' + MASCOT(52, 'joy') + '</span><span class="t"><span class="mono" style="font-size:10px">Путеводитель</span><b style="font:700 17px/1.25 var(--f)">' + esc(gb.title) + '</b><span class="meta">' + esc(gb.subtitle || '') + '</span></span><span class="gbcta">' + esc(gb.cta || 'Открыть') + '</span></button>';""")
open(p, 'w', encoding='utf-8', newline='').write(s)
c = open('core/app-v3.css', encoding='utf-8', newline='').read()
css = open('work/guide_ui.css', encoding='utf-8', newline='').read()
css += ".gbcta{height:36px;padding:0 14px;border-radius:18px;background:var(--lime);color:var(--ground);font:700 14px var(--f);display:flex;align-items:center;flex:none}\n"
if '/* ---------- Путеводитель ---------- */' not in c: c += '\n' + css
open('core/app-v3.css', 'w', encoding='utf-8', newline='').write(c)
print('ok')
