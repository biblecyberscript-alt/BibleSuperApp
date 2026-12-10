import io
def rw(p, reps):
    s = io.open(p, encoding='utf-8').read()
    for a, b in reps:
        assert s.count(a) == 1, (p, a[:60], s.count(a))
        s = s.replace(a, b)
    io.open(p, 'w', encoding='utf-8', newline='').write(s)

old_foot_start = "    var foot = [['Библия.<br>Слово в слово.'"
js = io.open('core/app-v3.js', encoding='utf-8').read()
i = js.index(old_foot_start); j = js.index("[onb];", i) + len("[onb];")
new_foot = """    var foot = [['Библия.<br>Слово в слово.', 'Текст не меняется. Всё остальное — рядом с ним.', 'Дальше'], ['Текст раскрывается<br>нажатием', 'Имена и места подчёркнуты. Вопросы — на поле справа.', 'Дальше'], ['Форматы —<br>как приложения', 'Карта, персонажи, путеводитель, иллюстрации, игра — это форматы. Их ставят из Мастерской и убирают одним нажатием.', 'Дальше'], ['Форматы<br>работают вместе', 'Одно нажатие на место в тексте — и карта покажет его, персонажи — кто там был, путеводитель — что важно знать.', 'Дальше'], ['Что интересно?', 'Отметьте форматы — их можно поменять в любой момент. Новые приходят из Мастерской.', 'Начать читать']][onb];"""
js = js[:i] + new_foot + js[j:]
io.open('core/app-v3.js', 'w', encoding='utf-8', newline='').write(js)

rw('core/app-v3.js', [
 ("    if (onb === 2) h += onbPick();\n    h += '<div class=\"foot\"><span class=\"mono\">0' + (onb + 1) + ' / 03</span>",
  """    if (onb === 2) h += '<div class="opick st">' + LIVE2.concat([['bsa.game', 'fgame', 'Игра']]).map(function (x) { return '<div><i>' + I(x[1], 24) + '</i><span>' + x[2] + '</span></div>'; }).join('') + '<div><i>' + I('fws', 24) + '</i><span>Мастерская</span></div></div>';
    if (onb === 3) h += '<p class="verse" style="margin:0;top:140px"><span><sup class="mono" style="letter-spacing:0;margin-right:6px">4:5</sup>' + esc(VERSE['JHN.4.5'].t).replace('Сихарь', '<span class="e place">Сихарь</span>') + '</span></p><div class="orows">' + [['fmap', 'Карта', 'где это'], ['fperson', 'Персонажи', 'кто там был'], ['fguide', 'Путеводитель', 'что важно знать']].map(function (x) { return '<div><i>' + I(x[0], 22) + '</i><span><b>' + x[1] + '</b> — ' + x[2] + '</span></div>'; }).join('') + '</div>';
    if (onb === 4) h += onbPick();
    h += '<div class="foot"><span class="mono">0' + (onb + 1) + ' / 05</span>"""),
 ("(onb === 2 ? 'done' : 'next')", "(onb === 4 ? 'done' : 'next')"),
 ("Встреча (3 шага, один стих)", "Встреча (5 шагов)"),
 ("      '<button class=\"setrow\" data-act=\"demo\" data-id=\"reset\" style=\"color:var(--meta)\">Начать заново</button>';",
  "      '<button class=\"setrow\" data-act=\"howto\">Как пользоваться BSA' + I('right', 18, 'var(--accent)', 2) + '</button>' +\n      '<button class=\"setrow\" data-act=\"demo\" data-id=\"reset\" style=\"color:var(--meta)\">Начать заново</button>';"),
 ("      case 'onb':\n", "      case 'howto': onb = 0; showOnboarding(); break;\n      case 'onb':\n"),
 ("d: 'Три шага: текст, разметка, выбор форматов.', say: 'Приложение начинается с главного: текст Библии неизменен, а всё остальное — рядом с ним.'",
  "d: 'Пять шагов: текст, нажатие, форматы, вместе, выбор.', say: 'Приложение начинается с главного: текст Библии неизменен, а всё остальное — форматы, как приложения в телефоне, рядом с ним.'"),
 ("run: function () { ui.wsTab = 'shop'; go('workshop'); } },\n",
  "run: function () { ui.wsTab = 'shop'; go('workshop'); } },\n    { t: 'Установка формата', d: 'Страница формата и кнопка установки.', say: 'У каждого формата своя страница: что он делает, кто автор. Установил — и он появился в ленте главы и на главной.', run: function () { ui.tab = 'workshop'; ui.stack = [{ id: 'format', params: { id: 'bsa.research' } }]; render(); } },\n"),
 ("""'<p class="meta" style="margin:6px 4px 0">Описание""", """'<p class="plnote">Описание"""),
])
rw('core/app-v3.css', [
 (".opick .soon i{", """.opick.st{grid-template-columns:repeat(3,minmax(0,1fr));gap:22px 6px}.opick.st>div{display:flex;flex-direction:column;align-items:center;gap:8px;color:var(--text);font:500 13px var(--f)}
.onb .orows{position:absolute;left:20px;right:20px;top:310px;display:flex;flex-direction:column;gap:10px}.onb .orows>div{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:16px;background:var(--surface);font:400 15px/1.3 var(--f);color:var(--meta)}.onb .orows b{color:var(--ink);font-weight:700}.onb .orows i{width:40px;height:40px;border-radius:12px;background:var(--surface-2);display:flex;align-items:center;justify-content:center;flex:none;color:var(--ink)}
.plnote{margin:6px 4px 0;font:400 12px/1.4 var(--f);color:var(--muted)}
.opick .soon i{"""),
])
s = io.open('work/shots_v3.py', encoding='utf-8').read().split('\n')
for k, l in enumerate(s):
    if l.startswith(" 'onb3':"):
        nxt = "document.querySelector('[data-act=onb][data-id=next]').click();"
        s[k] = " 'onb3': " + '"' + nxt + '"' + " + W.format(100) + " + '"' + nxt + '"' + " + W.format(600),"
        s.insert(k+1, " 'onb4': " + '"' + nxt + '"' + " + W.format(100) + " + '"' + nxt + '"' + " + W.format(100) + " + '"' + nxt + '"' + " + W.format(600),")
        s.insert(k+2, " 'onb5': " + '"' + nxt + '"' + " + W.format(100) + " + '"' + nxt + '"' + " + W.format(100) + " + '"' + nxt + '"' + " + W.format(100) + " + '"' + nxt + '"' + " + W.format(600),")
        break
else: raise SystemExit('no onb3')
io.open('work/shots_v3.py', 'w', encoding='utf-8', newline='').write('\n'.join(s))
