import shutil, io
J = 'core/app-v3.js'
shutil.copy(J, 'work/app-v3_before_polish1.js'); shutil.copy('core/app-v3.css', 'work/app-v3_before_polish1.css')
s = io.open(J, encoding='utf-8', newline='').read()

# --- 3. lazy img (по строкам исходника), кроме первого экрана и игры
L = s.split('\n')
for n in [119, 134, 136, 149, 269, 395, 748, 942, 943, 944, 1235]:
    assert '<img' in L[n - 1], n
    L[n - 1] = L[n - 1].replace('<img ', '<img loading="lazy" decoding="async" ')
s = '\n'.join(L)

def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, (s.count(old), old)
    s = s.replace(old, new)

# --- 1. заглушки
rep("""function soonMsg(n) { return '«' + n + '» — идея формата. Появится в Мастерской'; }""",
    """function soonMsg(n) { return 'В полной версии: «' + n + '» — формат от сообщества.'; }""")
rep("""data-msg="' + x[1] + ': в прототипе только показ\"""",
    """data-msg="В полной версии: ' + { copy: 'копирование стиха', share: 'отправка стиха', mark: 'закладки на стихи' }[x[0]] + '.\"""")
rep('data-msg="Перетаскивание и удаление — в следующей версии"', 'data-msg="В полной версии: перетаскивание и удаление плиток."')
rep('data-msg="Добавление формата по QR-коду появится в следующей версии"', 'data-msg="В полной версии: добавление формата по QR-коду."')
rep('data-msg="Кабинет автора откроется вместе с Мастерской"', 'data-msg="В полной версии: кабинет автора."')
rep('data-msg="Отзывы появятся в открытой Мастерской"', 'data-msg="В полной версии: отзывы о форматах."')
rep('data-msg="Форматы сообщества появятся в открытой Мастерской"', 'data-msg="В полной версии: форматы от сообщества."')
rep("toast('Форматы сообщества появятся в открытой Мастерской')", "toast('В полной версии: форматы от сообщества.')")
rep("toast('Режим правки: порядок и состав — в следующей версии')", "toast('В полной версии: порядок и состав плиток.')")
rep("toast('Сборка добавлена. Идеи подключатся, когда появятся')", "toast('Сборка добавлена. В полной версии: подключение идей-форматов.')")

# --- 2. источники
rep("  function chOf(id) { return +String(id).split('.')[1]; }\n",
    "  function chOf(id) { return +String(id).split('.')[1]; }\n"
    "  function firstLine(e) { return e && e.firstRef ? '<p class=\"meta\" style=\"margin:6px 4px 0\">Первое упоминание · ' + esc(ref(e.firstRef)) + '</p>' : ''; }\n"
    "  function srcRefs(a) { return (a || []).map(function (x) { return x.ref; }).join('; '); }\n"
    "  var PLNOTE = '<p class=\"meta\" style=\"margin:6px 4px 0\">Описание — справочная сводка редакции BSA, требует проверки</p>';\n")
rep("""(d ? '<p class="desc">' + esc(d) + '</p>' : '') + pTiles(id, b, true)""",
    """(d ? '<p class="desc">' + esc(d) + '</p>' : '') + firstLine(e) + pTiles(id, b, true)""")
rep("""(d ? '<p class="desc">' + esc(d) + '</p>' : '') + pTiles(id, b, false)""",
    """(d ? '<p class="desc">' + esc(d) + '</p>' : '') + firstLine(e) + pTiles(id, b, false)""")
rep("""<p class="desc">' + esc(e.short || '') + '</p></div>');""",
    """<p class="desc">' + esc(e.short || '') + '</p>' + firstLine(e) + '</div>');""")
rep("""esc(x.short) + '</p><span class="mono">' + esc(ref(x.ref)) + '</span></div>'""",
    """esc(x.short) + '</p><span class="mono">' + esc(ref(x.ref)) + (srcRefs(x.sources) ? ' · Источник: ' + esc(srcRefs(x.sources)) : '') + '</span></div>'""")
rep("""esc(p) + '</p>'; }).join('') + '<button class="btn w" data-act="goverse\"""",
    """esc(p) + '</p>'; }).join('') + (srcRefs(f.mark.sources) ? '<p class="meta">Источники: ' + esc(srcRefs(f.mark.sources)) + '</p>' : '') + '<button class="btn w" data-act="goverse\"""")
rep("""esc(b.desc) + '</p>' : '') + plTiles(id, false, true)""", """esc(b.desc) + '</p>' + PLNOTE : '') + plTiles(id, false, true)""")
rep("""(b.desc ? '<p class="desc">' + esc(b.desc) + '</p>' : '') + plTiles(id, false) +""", """(b.desc ? '<p class="desc">' + esc(b.desc) + '</p>' + PLNOTE : '') + plTiles(id, false) +""")
io.open(J, 'w', encoding='utf-8', newline='').write(s)
print('ok')
