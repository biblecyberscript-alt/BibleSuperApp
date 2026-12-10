# Карточка места по аудиту place-card-audit.md (сверка с холстом PAVMYJrmToQZEcrn9cTTJy). py -3.11 work/apply_placeaudit.py
import io, sys
ROOT = __file__.rsplit('work', 1)[0]
p = ROOT + 'core/app-v3.js'; s = io.open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    if s.count(a) != 1: sys.exit('NOT FOUND (%d): %s' % (s.count(a), a[:90]))
    s = s.replace(a, b)
# значки категорий фактов (линейные, 24×24) и короткие имена для вкладок
rep("  var PCAT = { power: ['Власть и политика', '#A596E0'], faith: ['Вера и обычаи', '#D9AE5E'], life: ['Занятия и быт', '#D08A6E'], nature: ['Природа и климат', '#7DBB93'] };",
    "  var PCAT = { power: ['Власть и политика', '#A596E0'], faith: ['Вера и обычаи', '#D9AE5E'], life: ['Занятия и быт', '#D08A6E'], nature: ['Природа и климат', '#7DBB93'] };\n"
    "  var PCS = { power: 'Власть', faith: 'Вера', life: 'Быт', nature: 'Природа' };\n"
    "  var PCI = { power: '<path d=\"M4 20h16M6 20V10M10 20V10M14 20V10M18 20V10M3 10h18L12 4z\"/>', faith: '<path d=\"M12 3c2 2.5 3 4.5 3 6.5a3 3 0 0 1-6 0C9 7.5 10 5.5 12 3z\"/><path d=\"M7 15h10l-1.5 6h-7z\"/>', life: '<path d=\"M9 3h6M10 3v3c-3 1.5-4.5 4.5-4 8 .5 4 3 7 6 7s5.5-3 6-7c.5-3.5-1-6.5-4-8V3\"/>', nature: '<path d=\"M5 20c0-9 6-15 15-15-.5 9-6 15-15 15z\"/><path d=\"M5 20l9-9\"/>' };\n"
    "  function pcIco(c, sz, col) { return I('x', sz, col || PCAT[c][1], 2).replace('</svg>', (PCI[c] || '') + '</svg>'); }\n"
    "  // Место «внутри» открыто, когда прочитана глава его первого упоминания (без спойлеров)\n"
    "  function plFirst(k) { var x = INNER_BY[k]; if (x && x.firstRef) return chOf(x.firstRef); var m = 99; (ENT.mentions || []).forEach(function (r) { if (r.e === k) m = Math.min(m, chOf(r.v)); }); return m === 99 ? 0 : m; }")
# 1) превью и досье: без «впереди N» — последнее прочитанное или тихая строка
rep("'<span class=\"evl\">Впереди ' + evs.length + ' ' + plural(evs.length, 'событие', 'события', 'событий') + '</span>') + '</button>');",
    "'<span class=\"evl\">В прочитанных главах событий здесь пока нет</span>') + '</button>');")
# 3/5) плитка фактов: значок категории в плашке её цвета, полное название; в превью — одна строка
rep("'<span class=\"plc\"><span class=\"pi\" style=\"background:' + PCAT[c][1] + '33;color:' + PCAT[c][1] + '\">' + PCAT[c][0].charAt(0) + '</span>",
    "'<span class=\"plc\"><span class=\"pi\" style=\"background:' + PCAT[c][1] + '2E\">' + pcIco(c, 16) + '</span>")
rep("'<span class=\"evl\">' + esc(fs[0].title) + (fs.length > 1 ? ' и ещё ' + (fs.length - 1) : '') + '</span>') + '</button>');",
    "'<span class=\"evl\">' + fs.length + ' ' + plural(fs.length, 'факт', 'факта', 'фактов') + (cats.length ? ' · ' + cats.map(function (c) { return PCS[c].toLowerCase(); }).join(', ') : '') + '</span>') + '</button>');")
# 6) «Внутри»: только места с прочитанным первым упоминанием, остальное — чип «ещё N»
rep("    if (ins.length && !one) t.push('<div class=\"ptile wide plins\">'",
    "    var insOpen = ins.filter(function (k) { return chOpen(plFirst(k)); }), insMore = ins.length - insOpen.length;\n    if (ins.length && !one) t.push('<div class=\"ptile wide plins\">'")
rep("'<span class=\"tags\">' + ins.map(function (k) {", "'<span class=\"tags\">' + insOpen.map(function (k) {")
rep("(ent(k).type === 'place' ? '</button>' : '</span>'); }).join('') + '</span></div>');",
    "(ent(k).type === 'place' ? '</button>' : '</span>'); }).join('') + (insMore ? '<span class=\"tag more\">ещё ' + insMore + '</span>' : '') + '</span></div>');")
# 2) превью: без тегов, обе кнопки нейтральные одного веса
rep("plHead(id, b, '--sheet', verse ? esc(ref(verse)) : '') + (b.tagSet ? placeTags(b.tagSet) : '') :", "plHead(id, b, '--sheet', verse ? esc(ref(verse)) : '') :")
rep("'<div class=\"two\">' + (H.on('bsa.map') ? '<button class=\"btn\" data-act=\"page\" data-id=\"map\"", "'<div class=\"two\">' + (H.on('bsa.map') ? '<button class=\"btn nbtn\" data-act=\"page\" data-id=\"map\"")
rep("'<button class=\"btn\" data-act=\"page\" data-id=\"place\" data-p=\"' + esc(id) + '\">Досье места</button></div></div>';",
    "'<button class=\"btn nbtn\" data-act=\"page\" data-id=\"place\" data-p=\"' + esc(id) + '\">Досье места</button></div></div>';")
# 4) досье: без тегов и абзаца «В Евангелиях» (события — в Хронике)
rep("var body = plHead(id, b, '--ground') + (b.tagSet ? placeTags(b.tagSet) : '') + '<div class=\"pbody hub\" style=\"padding-top:12px\">' + (b.desc ? '<p class=\"desc\">' + esc(b.desc) + '</p>' : '') + (b.gospel ? '<p class=\"desc\" style=\"color:var(--meta)\">' + esc(b.gospel) + '</p>' : '') + plTiles(id, false) + '</div>';",
    "var body = plHead(id, b, '--ground') + '<div class=\"pbody hub\" style=\"padding-top:12px\">' + (b.desc ? '<p class=\"desc\">' + esc(b.desc) + '</p>' : '') + plTiles(id, false) + '</div>';")
# 8) вкладки фактов: 4 равные плитки — значок + короткое имя + число
rep("'<div class=\"pltabs\">' + cats.map(function (c) { return '<button class=\"' + (c === cat ? 'on' : '') + '\" style=\"--c:' + PCAT[c][1] + '\" data-act=\"g\" data-g=\"plcat\" data-id=\"' + c + '\">' + PCAT[c][0] + '</button>'; }).join('') + '</div>';",
    "'<div class=\"pltabs\">' + cats.map(function (c) { var n = fs.filter(function (f) { return f.cat === c; }).length; return '<button class=\"' + (c === cat ? 'on' : '') + '\" style=\"--c:' + PCAT[c][1] + '\" data-act=\"g\" data-g=\"plcat\" data-id=\"' + c + '\" aria-label=\"' + PCAT[c][0] + ', ' + n + '\">' + pcIco(c, 18) + '<b>' + PCS[c] + '</b><i>' + n + '</i></button>'; }).join('') + '</div>';")
# 9) шапка карточки: значок категории вместо «i»; водяной знак — значок категории
rep("<div class=\"plfh\"><span class=\"pi\">' + I('info', 18, col, 2) + '</span>",
    "<span class=\"plwm\" aria-hidden=\"true\">' + (f.cat ? pcIco(f.cat, 150, col) : '') + '</span><div class=\"plfh\"><span class=\"pi\">' + (f.cat ? pcIco(f.cat, 20, col) : I('info', 18, col, 2)) + '</span>")
# 10) источник: «· об источнике ›»
rep("f.source ? '<span class=\"plfr\"><i class=\"h\" style=\"border:1.4px solid currentColor;border-radius:50%;box-sizing:border-box\"></i>' + esc(f.source) + '</span>' : '')",
    "f.source ? '<button class=\"plfr\" data-act=\"toast\" data-msg=\"' + esc('Источник: ' + f.source) + '\"><i class=\"h\" style=\"border:1.4px solid currentColor;border-radius:50%;box-sizing:border-box\"></i>' + esc(f.source) + ' · об источнике ›</button>' : '')")
io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
c = ROOT + 'core/app-v3.css'; css = io.open(c, encoding='utf-8').read()
add = """
/* карточка места по аудиту (холст PAVMYJrmToQZEcrn9cTTJy) */
.btn.nbtn{background:var(--surface-2);color:var(--ink)}
.plc b{white-space:normal;overflow:visible;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.plc .pi{width:30px;height:30px}
.tag.more{background:none;border:1px dashed var(--line-2);color:var(--muted)}
.pltabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;overflow:visible}
.pltabs button{height:auto;min-height:64px;padding:8px 4px;border-radius:14px;display:flex;flex-direction:column;align-items:center;gap:3px;color:var(--ink)}
.pltabs button b{font:600 11.5px var(--f)}.pltabs button i{font:700 11px var(--mono);font-style:normal;color:var(--muted)}
.pltabs button.on{background:color-mix(in srgb,var(--c) 16%,var(--surface));border-color:color-mix(in srgb,var(--c) 55%,transparent)}
.plfact::after{display:none}
.plwm{position:absolute;right:-18px;bottom:-18px;opacity:.06;pointer-events:none}
.plfr{background:none;border:0;padding:0;font:inherit;text-align:center}
"""
m = '\n/* ---------- «Слон в претории»'; i = css.index(m)
io.open(c, 'w', encoding='utf-8', newline='\n').write(css[:i] + add + css[i:])
print('ok')
