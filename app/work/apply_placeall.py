# Карточка места: дополнение Самуила 2026-12-01 (docs/briefs/place-card-brief.md).
# 1) превью у всех объектов карты (данные — из сообщения карты bsa-map-select, факты — data/place-facts-v1.js);
# 2) превью с живой карты — без плоской карты и без «На карте», «Досье места» на всю ширину;
# 3) в превью «Хроника» и «Факты» на всю ширину, одна под другой. Запуск: py -3.11 work/apply_placeall.py
import io, sys
ROOT = __file__.rsplit('work', 1)[0]
p = ROOT + 'core/app-v3.js'; s = io.open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    if s.count(a) != 1: sys.exit('NOT FOUND (%d): %s' % (s.count(a), a[:90]))
    s = s.replace(a, b)

# объекты карты вне Ин: id вида «map:<ключ карты>», карточка приходит от карты
rep("  function plFirst(k) {",
    "  var MOBJ = {};  // ключ карты → карточка из сообщения bsa-map-select {name, kind, sub, region, desc, certainty, color}\n"
    "  function isM(id) { return String(id).indexOf('map:') === 0; }\n"
    "  function mBlock(id) { var c = MOBJ[String(id).slice(4)] || {}; return { desc: c.desc || '', sub: c.sub || '', region: c.region || '', certainty: c.certainty || '', color: c.color, subtitle: c.kind || 'Место на карте', tagSet: c.kind ? { type: c.kind } : null }; }\n"
    "  function pBlock(id) { return isM(id) ? mBlock(id) : placeBlock(id) || {}; }\n"
    "  function pName(id) { return isM(id) ? (MOBJ[String(id).slice(4)] || {}).name || 'Место' : ent(id).name; }\n"
    "  // Факты карты для объектов вне Ин (data/place-facts-v1.js): тот же вид, что у фактов Путеводителя\n"
    "  function mFacts(key) { var a = (window.BSA_PLACE_FACTS || {})[key]; return a && a.length ? a.map(function (x) { return { cat: x.cat, title: x.text, short: x.note || '', ref: x.label || '', verseId: /^JHN\\.\\d+\\.\\d+/.test(x.ref || '') ? x.ref.split('-')[0] : null, source: x.source, src: x.src === 'history' ? 'history' : 'scripture' }; }) : null; }\n"
    "  function plFirst(k) {")
rep("  function plEvents(id) {\n    var name", "  function plEvents(id) {\n    if (isM(id)) return [];\n    var name")
rep("  function plInside(id) {\n", "  function plInside(id) {\n    if (isM(id)) return [];\n")
rep("  function plFacts(id) {\n", "  function plFacts(id) {\n    if (isM(id)) return mFacts(String(id).slice(4));\n")
rep("  function plPath(id, b) {\n    var e = ent(id), out = [];", "  function plPath(id, b) {\n    var e = { name: pName(id) }, out = [];")
# 3) превью: плитки на всю ширину (mode 'prev'): Хроника как в досье, Факты 2×2; «Внутри» только в досье
rep("  function plTiles(id, one) {\n    var evs = plEvents(id),", "  function plTiles(id, one, prev) {\n    var evs = plEvents(id),")
rep("    if (evs.length) {\n      var who = le ?", "    if (!evs.length && prev) t.push('<div class=\"ptile wide\">' + hd(chrIco('#5FC2C9'), 'Хроника', '') + '<span class=\"evl\">В прочитанных главах событий здесь нет</span></div>');\n    if (evs.length) {\n      var who = le ?")
rep("    if (ins.length && !one) t.push('<div class=\"ptile wide plins\">'", "    if (ins.length && !one && !prev) t.push('<div class=\"ptile wide plins\">'")
rep("hd(I('pin', 14, 'var(--m-place)', 2.2), ent(id).name && placeBlock(id) && placeBlock(id).tagSet",
    "hd(I('pin', 14, 'var(--m-place)', 2.2), placeBlock(id) && placeBlock(id).tagSet")
# 1/2) превью: id места Ин или объекта карты; onMap — без плоской карты и без «На карте»
rep("  function openPlace(id, verse) {\n    var e = ent(id), b = placeBlock(id) || {};\n    var h = (b.flatSvg || b.flat) ?",
    "  function plPlain(id, b, chip) { var path = plPath(id, b); return '<div class=\"pad plplain\">' + (chip ? '<span class=\"chip\">' + chip + '</span>' : '') + path + '<h2 style=\"font-size:' + nameSize(pName(id)) + 'px\">' + esc(pName(id)) + '</h2><span class=\"role\">' + esc(b.tagSet ? b.tagSet.type : b.subtitle || 'Место') + '</span>' + ({ 'предположительно': '<span class=\"meta\">Место установлено предположительно</span>', 'по преданию': '<span class=\"meta\">Место известно по преданию</span>' }[b.certainty] || '') + '</div>'; }\n"
    "  function openPlace(id, verse, onMap) {\n    var e = { name: pName(id) }, b = pBlock(id);\n    var h = onMap || isM(id) ? plPlain(id, b, verse ? esc(ref(verse)) : '') : (b.flatSvg || b.flat) ?")
rep("plTiles(id, true) +\n      '<div class=\"two\">' + (H.on('bsa.map') ?", "plTiles(id, false, true) +\n      '<div class=\"two\">' + (H.on('bsa.map') && !onMap ?")
rep("'<button class=\"btn nbtn\" data-act=\"page\" data-id=\"place\" data-p=\"' + esc(id) + '\">Досье места</button></div></div>';",
    "'<button class=\"btn nbtn\" data-act=\"page\" data-id=\"place\" data-p=\"' + esc(id) + '\"' + (onMap ? ' style=\"grid-column:1/-1\"' : '') + '>Досье места</button></div></div>';")
# досье и факты для объекта карты
rep("  function pagePlace(id) {\n    var e = ent(id), b = placeBlock(id) || {};\n    var body = plHead(id, b, '--ground') +",
    "  function pagePlace(id) {\n    var e = { name: pName(id) }, b = pBlock(id);\n    var body = (isM(id) || !(b.flatSvg || b.flat) ? '<div style=\"height:96px\"></div>' + plPlain(id, b) : plHead(id, b, '--ground')) +")
rep("    return shell(body, { right: H.on('bsa.map') ?", "    return shell(body, { right: H.on('bsa.map') && !isM(id) ?")
rep("  function pagePlFacts(id) {\n    var e = ent(id),", "  function pagePlFacts(id) {\n    var e = { name: pName(id) },")
# сообщение живой карты о выборе: превью поверх карты
rep("  // Панорама «Пути»: отдать journey по готовности",
    "  // Живая карта на странице: «Подробнее» в карточке карты → превью места/области в приложении (договор bsa-map-select)\n"
    "  window.addEventListener('message', function (e) {\n"
    "    var d = e.data || {}; if (d.type !== 'bsa-map-select' || !d.key) return;\n"
    "    var fr = app.querySelector('iframe.mapfull'); if (!fr || fr.contentWindow !== e.source) return;\n"
    "    var id = ENT.entities[d.key] && placeBlock(d.key) ? d.key : 'map:' + d.key; if (isM(id)) MOBJ[d.key] = d.card || { name: d.name || d.key };\n"
    "    openPlace(id, null, true);\n"
    "  });\n"
    "  // Панорама «Пути»: отдать journey по готовности")
rep("allow=\"fullscreen\" style=\"position:absolute;inset:0;width:100%;height:100%;border:0;background:#0f171b\"></iframe>",
    "allow=\"fullscreen\" class=\"mapfull\" style=\"position:absolute;inset:0;width:100%;height:100%;border:0;background:#0f171b\"></iframe>")
io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
c = ROOT + 'core/app-v3.css'; css = io.open(c, encoding='utf-8').read()
add = """
/* превью места без плоской карты (с живой карты и объекты вне Ин) */
.plplain{display:flex;flex-direction:column;gap:6px;padding-top:6px}
.plplain h2{margin:0;font:900 28px/1.05 var(--f);text-transform:uppercase}
.plplain .role{font:500 14px var(--f);color:var(--meta)}
.plplain .plpath{margin:0}
"""
m = '\n/* ---------- «Слон в претории»'; i = css.index(m)
io.open(c, 'w', encoding='utf-8', newline='\n').write(css[:i] + add + css[i:])
for f in [ROOT + 'index.html', r'C:\Users\Samuil843\Documents\Obsidian\BSAproject\.bsa-ui\app\index.html']:
    h = io.open(f, encoding='utf-8').read()
    if 'place-facts-v1.js' not in h:
        h = h.replace('<script src="core/sdk.js"></script>', '<script src="data/place-facts-v1.js"></script>\n<script src="core/sdk.js"></script>')
        assert 'place-facts-v1.js' in h, f
        io.open(f, 'w', encoding='utf-8', newline='\n').write(h)
print('ok')
