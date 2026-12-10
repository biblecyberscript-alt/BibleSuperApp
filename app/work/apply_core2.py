# Бриф ядра v2 (core-brief-v2-handover.md): правки app-v3.js и app-v3.css. Запуск: py -3.11 work/apply_core2.py
import io, re, sys
ROOT = __file__.rsplit('work', 1)[0]
JS, CSS = ROOT + 'core/app-v3.js', ROOT + 'core/app-v3.css'
js = io.open(JS, encoding='utf-8').read()
css = io.open(CSS, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global js
    n = js.count(old)
    if n != cnt:
        sys.exit('NOT FOUND (%d): %s' % (n, old[:90]))
    js = js.replace(old, new)

def cut(start, end, new):
    """заменить кусок от start (включительно) до end (не включая)"""
    global js
    a = js.index(start); b = js.index(end, a)
    js = js[:a] + new + js[b:]

# 1. Текст 14 px по умолчанию + разовая миграция сохранённого размера
rep("theme: 'dark', fs: 18,", "theme: 'dark', fs: 14,")
rep("  ui.stack = []; ui.chTab = 'text'; ui.step = -1;\n",
    "  ui.stack = []; ui.chTab = 'text'; ui.step = -1;\n  if (ui.fsv !== 2) { ui.fs = 14; ui.fsv = 2; }\n")
rep("onboarded: ui.onboarded, wsTab:", "onboarded: ui.onboarded, fsv: ui.fsv, wsTab:")
rep("radio([[16, 'А', '14px'], [18, 'А', '17px'], [20, 'А', '20px'], [22, 'А', '23px']], ui.fs, 'fs')",
    "radio([[13, 'А', '12px'], [14, 'А', '14px'], [16, 'А', '16px'], [18, 'А', '18px'], [20, 'А', '20px'], [22, 'А', '22px']], ui.fs, 'fs')")
rep("font:400 ' + ui.fs + 'px/1.66 var(--f)", "font:400 ' + ui.fs + 'px/1.55 var(--f)")

# 2. Двухцветные иконки форматов (набор P2 из эскиза: белый контур + одна лаймовая деталь)
L = 'stroke="#B8E026"'
P2 = {
 'fmap': '<path d="M3 7l6-2.5 6 2.5 6-2.5v13l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4.5v13M15 7v13"/><circle cx="18" cy="9" r="1.6" L/>',
 'fperson': '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1-4 3.8-6 7-6s6 2 7 6"/><path d="M16.5 4.5a5 5 0 011.8 5" L/>',
 'fguide': '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4" L/><path d="M9.5 12h.01M14 12h.01M10 15.5c1.2.8 2.8.8 4 0"/>',
 'fill': '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="15.5" cy="8.5" r="1.7" L/><path d="M4.5 17l4.5-4.5 4 4 2.5-2.5 4 4"/>',
 'fevent': '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M9 14.5l2 2 4-4" L/>',
 'ftree': '<circle cx="12" cy="5" r="2" L/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><path d="M12 7v4M6 16v-3h12v3"/>',
 'ftext': '<path d="M5 6h14M5 10h14M5 14h14M5 18h8"/><path d="M16 18h3" L/>',
 'faudio': '<path d="M4 10v4M8 7v10M16 8v8M20 11v2"/><path d="M12 4v16" L/>',
 'fchrono': '<path d="M3 12h18"/><circle cx="7" cy="12" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="12" cy="12" r="2" L/>',
 'flex': '<path d="M6 19l6-14 6 14"/><path d="M8.5 14h7" L/>',
 'fmusic': '<path d="M9 17.5V6l10-2v11.5"/><circle cx="7" cy="17.5" r="2.2" L/><circle cx="17" cy="15.5" r="2.2"/>',
 'fquiz': '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 9h8M8 13h5"/><circle cx="16" cy="15.5" r="1.4" L/>',
 'fnotes': '<path d="M5 4h14v16H5z"/><path d="M8 9h8" L/><path d="M8 13h8M8 17h5"/>',
 'fcards': '<rect x="3.5" y="7" width="13" height="12" rx="2"/><path d="M7.5 4.5h11a2 2 0 012 2V16" L/>',
 'ffeast': '<path d="M12 3v3" L/><path d="M8 21h8M10 21l.5-8h3l.5 8M7 13h10l-1.5-4h-7z"/>',
 'ftr': '<rect x="3.5" y="5" width="7.5" height="14" rx="1.5"/><rect x="13" y="5" width="7.5" height="14" rx="1.5"/><path d="M9.5 3.5h5" L/>',
 'fpod': '<rect x="9" y="3.5" width="6" height="10" rx="3"/><path d="M6 11a6 6 0 0012 0M12 17v3.5"/><path d="M9.5 20.5h5" L/>',
 'ffriend': '<circle cx="8.5" cy="8.5" r="3"/><path d="M3 19c.8-3.4 3-5 5.5-5s4.7 1.6 5.5 5"/><circle cx="16.5" cy="9.5" r="2.5" L/><path d="M15 14.2c2.4 0 4.6 1.4 5.5 4.8" L/>',
 'fjournal': '<path d="M5 5.5A1.5 1.5 0 016.5 4H19v16H6.5A1.5 1.5 0 015 18.5z"/><path d="M14 4v6l2-1.5 2 1.5V4" L/>',
 'fcomic': '<path d="M4 5h16v10h-9l-4.5 4v-4H4z"/><path d="M9 10h.01M12 10h.01M15 10h.01" L/>',
 'fmem': '<path d="M12 6a4.5 4.5 0 014.5 4.5c0 2.5-2.5 3.3-2.5 5.5h-4c0-2.2-2.5-3-2.5-5.5A4.5 4.5 0 0112 6z"/><path d="M10 20h4"/><path d="M12 2.5v1.2M5.5 5l.9.9M18.5 5l-.9.9" L/>',
 'fws': '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M16.5 13v7M13 16.5h7" L/>',
 'fgame': '<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 10.5v4M6 12.5h4"/><path d="M15.5 12h.01M17.5 14h.01" L/>',
 'plus': '<path d="M12 6v12M6 12h12"/>',
 'layers': '<path d="M12 4l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
 'shield': '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
 'qr': '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2M20 14v6h-4M17 18h.01"/>',
}
ic = ''.join(",\n    %s: '%s'" % (k, v.replace(' L/', ' ' + L + '/')) for k, v in P2.items())
rep("wave: '<path d=\"M5 10v4M9 7v10M13 4v16M17 8v8M21 11v2\"/>'\n  };",
    "wave: '<path d=\"M5 10v4M9 7v10M13 4v16M17 8v8M21 11v2\"/>'" + ic + "\n  };")

# 3. Обложка в читалке: иллюстрация до верха, сверху по центру кнопка стиля, справа «Слои · N» и «Аа»
cut("    h += '<div class=\"top\"><span style=\"width:44px\"></span><div class=\"capsule\">",
    "  /* ---------- Читалка ---------- */",
    r"""    var sts = img ? styleSet(n) : null, on = OFFICIAL.filter(function (f) { return H.on(f); }).length;
    h += '<div class="top3"><span></span>' + (sts && sts.list.length > 1 ? styleBtn(n, b, sts) : '<span></span>') + '<div class="rbt"><button class="glass" data-act="layers" aria-label="Слои: включено ' + on + '">' + I('layers', 17, 'currentColor', 1.9) + '<em>' + on + '</em></button><button class="glass" data-act="aa" aria-label="Настройки чтения">Аа</button></div></div>';
    return h + '</section>';
  }

""")
rep("data-t=\"' + (mode === 'home' ? 0.26 : 0.42) + '\">", "data-t=\"' + (mode === 'home' ? 0.26 : 0.5) + '\">")
rep("    var cls = mode === 'home' ? 'cover home-cover' : 'cover';", "    var cls = mode === 'home' ? 'cover home-cover' : 'cover rc';")

# 4. Читалка: лента форматов + заголовок главы строкой; вкладка «События»
rep("    h += coverHtml(n);\n    if (ui.chTab !== 'text') h += entityTab(n, ui.chTab);",
    "    h += coverHtml(n) + ribbon(n) + chHead(n);\n    if (ui.chTab === 'events') h += eventsTab(n);\n    else if (ui.chTab !== 'text') h += entityTab(n, ui.chTab);")
rep("st.classList.toggle('show', sc.scrollTop > 560);", "st.classList.toggle('show', sc.scrollTop > 330);")
rep("  function afterReader() {\n    preloadChapter(ui.ch);",
    "  function afterReader() {\n    preloadChapter(ui.ch); wireRibbon();")
# Конец главы: строка «ещё N форматов» не нужна (её и не было в app-v3 — проверка ниже)

# 5. Главная — переписать целиком
cut("  function renderHome() {", "  /* ---------- Встреча (3 шага, один стих) ---------- */",
    io.open(ROOT + 'work/core2_new.js', encoding='utf-8').read() + "\n")
rep("    if (!top && ui.tab === 'bible') { afterReader(); gWireReader(); }",
    "    if (!top && ui.tab === 'bible') { afterReader(); gWireReader(); }\n    if (!top && ui.tab === 'home') afterHome();")

# 6. Мастерская: витрина → каталог (поиск, категории, сборки, новое на неделе, стать автором)
cut("    } else {\n      h += '<ul class=\"list\">' + VITRINE.map(", "  function setFormat(fid, on) {",
    "    } else h += wsShop();\n    return h + '<div class=\"pad-nav\"></div></div></div>';\n  }\n")
rep("data-act=\"ws\" data-id=\"shop\">Витрина</button>", "data-act=\"ws\" data-id=\"shop\">Каталог</button>")
rep("<h1 class=\"ptitle\">Мастерская</h1><div class=\"seg\"", "<h1 class=\"ptitle\">Мастерская</h1><button class=\"wsearch\" data-act=\"search\">' + I('search', 17, 'currentColor', 2) + 'Форматы, авторы, сборки</button><div class=\"seg\"")

# 7. Страницы: сборка, «Стать автором»
rep("      case 'search': return pageSearch();", "      case 'search': return pageSearch();\n      case 'pack': return pagePack(prm.id);\n      case 'author': return pageAuthor();")

# 8. Поиск: секция «Форматы»
rep("    var body = '<div class=\"search\"><label>", "    var fm = q.length > 1 ? fmtFind(q) : [];\n    var body = '<div class=\"search\"><label>")
rep("    if (people.length) body += '<div class=\"sec-h\">Люди и места</div>",
    "    if (fm.length) body += '<div class=\"sec-h\">Форматы</div><div class=\"elist\" style=\"padding-top:0\">' + fm.join('') + '</div>';\n    if (people.length) body += '<div class=\"sec-h\">Люди и места</div>")
rep("    if (q.length > 1 && !people.length && !verses.length)", "    if (q.length > 1 && !fm.length && !people.length && !verses.length)")
rep("placeholder=\"Слово, имя или место\"", "placeholder=\"Слово, имя, место или формат\"")

# 9. Встреча, шаг 3: «Что интересно?» — выбор форматов
rep("['Форматы делает<br>сообщество', 'Новые форматы появляются в Мастерской. Включаются только нужные.', 'Начать читать']",
    "['Что интересно?', 'Отметьте форматы — их можно поменять в любой момент. Новые приходят из Мастерской.', 'Начать читать']")
cut("    if (onb === 2) h += '<p class=\"verse dim\"", "    h += '<div class=\"foot\">",
    "    if (onb === 2) h += onbPick();\n")
rep("        else { ui.onboarded = true; onb = 0; saveUi();",
    "        else { if (id === 'done' && ui.onbSel) LIVE2.forEach(function (x) { setFormat(x[0], ui.onbSel.indexOf(x[0]) >= 0); }); ui.onbSel = null; ui.onboarded = true; onb = 0; saveUi();")

# 10. Профиль: путь → мои форматы → мои сборки → авторы → находки → настройки
rep("      '<div class=\"sec-h\">Находки</div><ul class=\"list\" style=\"margin-top:0\">'",
    "      profMine() +\n      '<div class=\"sec-h\">Находки</div><ul class=\"list\" style=\"margin-top:0\">'")

# 11. Действия
rep("      case 'toast': toast(t.dataset.msg); break;",
    r"""      case 'toast': toast(t.dataset.msg); break;
      case 'layers': openLayers(); break;
      case 'lswitch': setFormat(id, !H.status(id).wanted); render(); openLayers(); break;
      case 'nextstyle': nextStyle(+t.dataset.ch || ui.ch); break;
      case 'hedit': ui.hedit = !ui.hedit; render(); if (ui.hedit) toast('Режим правки: порядок и состав — в следующей версии'); break;
      case 'folder': openGames(); break;
      case 'wscat': ui.wsCat = id; render(); break;
      case 'onbsel': var sel = ui.onbSel || (ui.onbSel = LIVE2.filter(function (x) { return H.on(x[0]); }).map(function (x) { return x[0]; })), k = sel.indexOf(id); if (k >= 0) sel.splice(k, 1); else sel.push(id); showOnboarding(); break;
      case 'rguide': openTarget('page:research', {}); break;
      case 'lmarks': ui.marks = !ui.marks; saveUi(); render(); openLayers(); break;
      case 'lswitch2': setFormat(id, true); render(); toast('Формат добавлен'); break;
      case 'packadd': PACKS.filter(function (p) { return p.id === id; })[0].items.forEach(function (k) { if (k.indexOf('bsa.') === 0 && !H.status(k).wanted) setFormat(k, true); }); render(); toast('Сборка добавлена. Идеи подключатся, когда появятся'); break;""")

# 12. Показ
rep("{ t: 'Глава с обложкой', d: 'Иоанн 4: иллюстрация и вкладки.', say: 'Каждая глава начинается с иллюстрации. Вкладки показывают людей и места главы.'",
    "{ t: 'Глава с обложкой', d: 'Иоанн 4: иллюстрация и лента форматов.', say: 'Каждая глава начинается с иллюстрации. Под ней лента форматов: люди, места, события главы — и всё, что ещё подключено.'")
rep("{ t: 'Встреча', d: 'Три шага: текст, инструменты, сообщество.'", "{ t: 'Встреча', d: 'Три шага: текст, разметка, выбор форматов.'")
rep("{ t: 'Главная', d: 'Продолжить с закладки.', say: 'Главная ведёт назад к чтению — с того места, где остановились.'",
    "{ t: 'Главная', d: 'Продолжить и 20 форматов.', say: 'Сверху — продолжение чтения с закладки. Ниже все форматы: живые, идеи сообщества и пустые места под новые. Это экосистема, а не одна читалка.'")
rep("{ t: 'Мастерская', d: 'Мои форматы и витрина.'", "{ t: 'Мастерская', d: 'Каталог: сборки, новое, авторы.'")
rep("run: function () { ui.wsTab = 'mine'; go('workshop'); }", "run: function () { ui.wsTab = 'shop'; go('workshop'); }")

io.open(JS, 'w', encoding='utf-8', newline='\n').write(js)
css += io.open(ROOT + 'work/core2_new.css', encoding='utf-8').read()
io.open(CSS, 'w', encoding='utf-8', newline='\n').write(css)
print('ok', len(js), len(css))
