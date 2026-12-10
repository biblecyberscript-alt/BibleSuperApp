# Правки по аудиту «пожилой пастор» (work/pastor_audit/REPORT.md). Запуск: py -3.11 work/apply_pastor.py
import pathlib, shutil
W = pathlib.Path(__file__).resolve().parent; R = W.parent
JS, CSS, RS = R / 'core/app-v3.js', R / 'core/app-v3.css', R / 'formats/research/index.js'
for src, bk in ((JS, 'app-v3_before_pastor.js'), (CSS, 'app-v3_before_pastor.css'), (RS, 'research_before_pastor.js')):
    if not (W / bk).exists(): shutil.copy(src, W / bk)

def rep(s, old, new, name):
    assert s.count(old) == 1, (name, s.count(old))
    return s.replace(old, new)
def rd(p): return open(p, encoding='utf-8', newline='').read()

# ---------- JS ----------
js = rd(JS)
# P1-6 видимый «×» в листах человека/места
js = rep(js, "Закрыть</button><div class=\"body\">' + html + ", "Закрыть</button>' + (opt.x ? '<button class=\"sx\" data-act=\"sclose\" aria-label=\"Закрыть\">' + I('close', 18, 'currentColor', 2.4) + '</button>' : '') + '<div class=\"body\">' + html + ", 'sheet-x')
js = rep(js, "data-p=\"' + esc(id) + '\">Досье</button></div>';\n    openSheet(h, { label: e.name });", "data-p=\"' + esc(id) + '\">Досье</button></div>';\n    openSheet(h, { label: e.name, x: 1 });", 'person-x')
js = rep(js, "'>Досье места</button></div></div>';\n    openSheet(h, { label: e.name });", "'>Досье места</button></div></div>';\n    openSheet(h, { label: e.name, x: 1 });", 'place-x')
# P1-1 карта итога шага: не раньше, чем последний стих шага прошёл середину экрана
js = rep(js, "return r.getBoundingClientRect().top < sc.getBoundingClientRect().top + sc.clientHeight * .55; }", "return r.getBoundingClientRect().bottom < sc.getBoundingClientRect().top + sc.clientHeight * .5; }", 'reached')
# P2-12 новичку «Начать»
js = rep(js, "<span class=\"t\"><b>Продолжить</b><span class=\"s\">' + (bm.v > 1 ? 'с ' + n + ':' + bm.v + ' · ещё ' + left + ' мин' : 'с начала · ' + chMeta(n))",
         "<span class=\"t\"><b>' + (bm.v > 1 || H.readCount() ? 'Продолжить' : 'Начать') + '</b><span class=\"s\">' + (bm.v > 1 ? 'с ' + n + ':' + bm.v + ' · ещё ' + left + ' мин' : (H.readCount() ? 'с начала · ' : '') + chMeta(n))", 'go3')
js = rep(js, "h += '<button class=\"btn go\" data-act=\"continue\">Продолжить' + I('arrow'", "h += '<button class=\"btn go\" data-act=\"continue\">' + (bm.v > 1 || H.readCount() ? 'Продолжить' : 'Начать') + I('arrow'", 'btn-go')
# P2-13 грамматика
js = rep(js, "aria-label=\"Прочитано ' + j.read.length + ' из ' + LAST + ' глав\">", "aria-label=\"Прочитано ' + j.read.length + ' ' + plural(j.read.length, 'глава', 'главы', 'глав') + ' из ' + LAST + '\">", 'gram1')
js = rep(js, "H.readCount() + ' из ' + LAST + ' глав · события на карте и списком", "H.readCount() + ' ' + plural(H.readCount(), 'глава', 'главы', 'глав') + ' из ' + LAST + ' · события на карте и списком", 'gram2')
# P2-15 пустой поиск: примеры запросов
js = rep(js, "    return '<div class=\"screen\"><div class=\"scroll\">' + body + '<div class=\"pad-nav\"></div></div></div>';\n  }\n\n  /* ---------- Карточка места",
         "    if (q.length < 2) body += '<div class=\"sec-h\">Попробуйте</div><div class=\"sqex\">' + ['Никодим', 'колодец', 'свет', 'Иордан', 'Карта'].map(function (w) { return '<button data-act=\"sqex\" data-id=\"' + w + '\">' + w + '</button>'; }).join('') + '</div>';\n    return '<div class=\"screen\"><div class=\"scroll\">' + body + '<div class=\"pad-nav\"></div></div></div>';\n  }\n\n  /* ---------- Карточка места", 'search-ex')
js = rep(js, "      case 'search': sq = ''; ui.stack.push(", "      case 'sqex': sq = id; render(); setTimeout(function () { var i = document.getElementById('sq'); if (i) { i.focus(); i.setSelectionRange(sq.length, sq.length); } }, 50); break;\n      case 'search': sq = ''; ui.stack.push(", 'sqex-case')
# P3-17 пометка «Пример» у рейтингов и отзывов Мастерской
js = rep(js, "+ x.dl + '</span></span>'; }", "+ x.dl + '</span><span class=\"exm\">Пример</span></span>'; }", 'vmeta')
js = rep(js, "<div class=\"sec-h\" style=\"margin:10px 0 0\">Отзывы<a href", "<div class=\"sec-h\" style=\"margin:10px 0 0\">Отзывы · пример<a href", 'rev-h')
js = rep(js, "<span class=\"meta\">Оценки читателей</span>", "<span class=\"meta\">Оценки читателей · пример</span>", 'rev-m')
JS_NEW = js

# ---------- research ----------
rs = rd(RS)
# P1-3 «?» — в любой открытой главе, кроме режима «тихо»
rs = rep(rs, "const ask = mode === 'step' ? mascotMode() !== 'quiet' : mascotMode() === 'always';", "const ask = mascotMode() !== 'quiet';", 'ask')
rs = rep(rs, "{id: 'steps', name: 'Только в шагах плана'}", "{id: 'steps', name: 'Вопросы везде, шаги — по плану'}", 'opt')
# P1-1 следующий шаг — первый непройденный после текущего (пройденные главой не предлагаем)
rs = rep(rs, "next: nextView(all[i + 1]), finale:", "next: nextView(all.slice(i + 1).find(x => !done.includes(x.id)) || all[i + 1]), finale:", 'next')

# ---------- CSS ----------
css = rd(CSS)
css = rep(css, "@media (min-width:760px){\n  .device{", "@media (min-width:1080px){\n  .device{", 'frame')  # P1-5
css = rep(css, ".gmo{position:absolute;inset:0;z-index:60;background:rgba(15,22,25,.82)", ".gmo{position:absolute;inset:0;z-index:60;background:rgba(15,22,25,.95)", 'gmo')
css = rep(css, ".ap>span{font:500 10px/1.15", ".ap>span{font:500 11px/1.15", 'ap')
css = rep(css, ".rib button{flex:none;width:52px;", ".rib button{flex:none;width:62px;", 'rib-w')
css = rep(css, ".rib button>span{font:500 9.5px", ".rib button>span{font:500 11px", 'rib')
css = rep(css, ".bn .idt em{display:block;font:500 9.5px/1.5", ".bn .idt em{display:block;font:500 11px/1.5", 'idt')
css = rep(css, ".bn.txt .m{font:500 10px/1", ".bn.txt .m{font:500 11px/1", 'bntxt')
css = rep(css, ".flow3 .bh button{min-height:32px;font:500 10.5px/1", ".flow3 .bh button{min-height:32px;font:500 11px/1", 'bh')
css = rep(css, ".chh .md em{font:500 9px/1", ".chh .md em{font:500 11px/1", 'md')
css = rep(css, ".sbtn3 .ct{font:500 10px", ".sbtn3 .ct{font:500 11px", 'ct')
EXTRA = """
/* --- правки по аудиту «пастор» --- */
.app[data-theme=light] .gm.g{color:#4F6673}
.app[data-theme=light] :is(.gm.g.done,.gm.g.flag){color:#5A6B72}
.app[data-theme=light] .gm.g.on{color:var(--ground)}
.sheet .sx{position:absolute;top:8px;right:8px;z-index:4;width:44px;height:44px;border-radius:22px;display:flex;align-items:center;justify-content:center;background:rgba(15,23,26,.6);color:#F2F6F8}
:is(.nav button,.sbtn3,.bn.txt .cta,.wsearch,.flow3 .bh button,button.glass[data-act=search],button.glass[data-act=layers],button.glass[data-act=aa],.ap.empty,.sec-h button,.seg button,.switch){position:relative}
:is(.nav button,.sbtn3,.bn.txt .cta,.wsearch,.flow3 .bh button,button.glass[data-act=search],button.glass[data-act=layers],button.glass[data-act=aa],.ap.empty,.sec-h button,.seg button,.st)::before{content:"";position:absolute;left:50%;top:50%;width:max(100%,44px);height:max(100%,44px);transform:translate(-50%,-50%)}
.switch::before{content:"";position:absolute;inset:-7px -4px}
.vmeta .exm{font:500 11px var(--f);color:var(--muted);border:1px dashed var(--line-2);border-radius:8px;padding:0 6px}
.sqex{display:flex;flex-wrap:wrap;gap:8px;margin:0 20px}
.sqex button{min-height:44px;padding:0 16px;border-radius:22px;background:var(--surface);color:var(--text);font:500 15px var(--f)}
"""
assert '--- правки по аудиту «пастор»' not in css
css = css.rstrip('\n') + '\n' + EXTRA

# --- запись: файлы прочитаны с диска выше, пишем сразу одним действием ---
JS.write_text(JS_NEW, encoding='utf-8', newline='')
RS.write_text(rs, encoding='utf-8', newline='')
CSS.write_text(css, encoding='utf-8', newline='')
print('ok')

# ---------- второй проход: P3-19 «Источники · N» раскрываются внутри облака ----------
js = rd(JS); css = rd(CSS)
js = rep(js, "<details class=\"gsrc\"><summary>", "<details class=\"gsrc\" ontoggle=\"if(this.open)this.scrollIntoView(false)\"><summary>", 'gsrc')
css = rep(css, "/* --- правки по аудиту «пастор» --- */\n", "/* --- правки по аудиту «пастор» --- */\n.gcl:has(.gsrc[open]){max-height:58vh}\n.gsrc summary{min-height:44px}\n", 'gsrc-css')
JS.write_text(js, encoding='utf-8', newline=''); CSS.write_text(css, encoding='utf-8', newline='')
print('ok2')
