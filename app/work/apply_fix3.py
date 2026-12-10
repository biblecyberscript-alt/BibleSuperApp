import pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def sub(path, old, new):
    p = R / path; t = p.read_text(encoding='utf-8')
    assert t.count(old) == 1, (path, old[:60], t.count(old))
    p.write_text(t.replace(old, new), encoding='utf-8')
J = 'core/app-v3.js'; S = 'work/shots_v3.py'
# 1. NOPORT: видимые вне древа (связи в карточках Петра, Марии Клеоповой, Иисуса)
restored = ['clopas', 'joseph-barsabbas', 'mary-mother-mark', 'philip-evangelist', 'zebedee']
sub(J, ', "clopas", "joseph-barsabbas", "mary-mother-mark", "philip-evangelist", "zebedee"]);', ']);')
(R / 'work/noport_restored.txt').write_text(''.join('assets/chars/%s.webp\n' % i for i in restored), encoding='utf-8')
# 2. тур: после вставки шага «Установка формата» индексы +1
sub(S, 'BSA_UI.runStep(8);', 'BSA_UI.runStep(9);')
sub(S, 'BSA_UI.runStep(9);" + W.format(400),\n \'light_cover\'', 'BSA_UI.runStep(10);" + W.format(400),\n \'light_cover\'')
# 3. howto + ch7_adult
sub(S, " 'tour_map':", " 'howto': ON + \"BSA_UI.ui.tab='profile'; BSA_UI.render();\" + W.format(200) + \"document.querySelector('[data-act=howto]').click();\" + W.format(500),\n"
 " 'ch7_adult': rd(7, \"document.querySelector('.v[data-vid=\\\"JHN.7.53\\\"]').scrollIntoView({block:'center'});\" + W.format(300)),\n 'tour_map':")
# 4а. примечание перед Ин 7:53
sub(J, "    return '<div class=\"v\" data-vid=\"' + v.id + '\"><p><sup>'", "    return (v.id === 'JHN.7.53' ? '<p class=\"plnote vnote\">В древнейших рукописях отрывка Ин 7:53–8:11 нет; в Синодальном переводе он есть.</p>' : '') + '<div class=\"v\" data-vid=\"' + v.id + '\"><p><sup>'")
# 4б. «Иуда Иаковлев» — толкование
sub(J, "  var LAST = TEXT.chapters.length;", "  if (ENT.entities['person:thaddaeus']) ENT.entities['person:thaddaeus'].short += ' (толкование)';\n  var LAST = TEXT.chapters.length;")
# 5. lazy iframe превью места
sub(J, '<iframe class="live" src="', '<iframe class="live" loading="lazy" src="')
sub('core/app-v3.css', '.plnote{margin:6px 4px 0;font:400 12px/1.4 var(--f);color:var(--muted)}', '.plnote{margin:6px 4px 0;font:400 12px/1.4 var(--f);color:var(--muted)}\n.scr .plnote.vnote{margin:14px 0 4px}')
print('ok')
