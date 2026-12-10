import os, json
# V9 Дом: ведомость с выбором (NARRATIVE §3.3a, C_falls.json → ledger). 4 состояния одной раскладки:
# окно = ведомость-документ с галочками и живым «Останется»; карта в колоде = предпросмотр семьи; стол = печать «Выдано».
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'mk_win.py'), encoding='utf-8').read().split('\nS0 = [50')[0])

CSS_L = '''
.lgr{display:grid;grid-template-columns:20px 1fr auto;column-gap:8px;row-gap:2px;align-items:center;font:400 13px/18px Roboto,sans-serif;color:#2A221C}
.lgr b{font:700 12px/19px 'JetBrains Mono',monospace;text-align:right}
.lgr .off{color:#8E7F6B}
.lgr .off b{color:#8E7F6B;text-decoration:line-through}
.lgr .x{font-size:12px;color:#6B5E50}
.lgr hr{grid-column:1/4;border:0;border-top:1px dashed rgba(42,34,28,.3);margin:2px 0;width:100%}
.ck{width:16px;height:16px;border:1.5px solid #6B5E50;border-radius:3px;position:relative;box-sizing:border-box}
.ck svg{position:absolute;left:-1px;top:-5px}
.lk{width:16px;height:16px;display:flex;align-items:center;justify-content:center;color:#8E7F6B}
.auto{font:400 8px/10px 'JetBrains Mono',monospace;letter-spacing:.06em;color:#8C3A30;margin-left:6px}
.left{display:flex;align-items:baseline;justify-content:space-between;padding:5px 10px;border-radius:10px;background:#F4E6C6;box-shadow:inset 0 0 0 1.5px rgba(36,28,23,.25)}
.left span{font:700 14px/18px Roboto,sans-serif}
.left b{font:700 16px/18px 'JetBrains Mono',monospace}
.sub{font:400 10px/13px 'JetBrains Mono',monospace;letter-spacing:.06em;color:#6B5E50;text-align:right}
.fam{position:absolute;left:22px;right:22px;top:46px;display:flex;flex-direction:column;gap:6px}
.fam div{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:6px 10px;border-radius:8px;background:rgba(42,34,28,.06);font:400 13px/17px Roboto,sans-serif}
.fam div span:first-child{font:700 12px/17px Roboto,sans-serif;text-transform:uppercase;letter-spacing:.04em}
.fam div.w1 span:last-child{color:#8C3A30;font-weight:500}
.fam div.w2{background:#4A1A15;color:#F6EFE3}
.fam div.w2 span:last-child{font-weight:700}
.fam div.gone{background:none;color:#8E7F6B;font-style:italic}
.stamp{width:92px;height:92px;border-radius:50%;border:0;background:radial-gradient(circle at 40% 35%,#6B4A2C,#3E2A18);box-shadow:0 8px 16px rgba(0,0,0,.55),inset 0 0 0 3px #8A6A44;color:#F4E6C6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer}
.stamp b{font:900 15px/16px Roboto,sans-serif;letter-spacing:.06em}
.stamp span{font:400 8px/10px 'JetBrains Mono',monospace;letter-spacing:.1em;color:#CDBFA8}
'''
PEN = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 11c2 1 3.5 3 4.5 5 2.5-6 6-10.5 10-13" fill="none" stroke="#241C17" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
LOCK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'

def ledger(purse, salary, rows, left, sub):
    """rows: (kind, label, cost, note) kind: lock | on | off | auto | xon | xoff"""
    ps = f'{purse}' if purse >= 0 else f'−{-purse}'
    h = []
    for k, lab, c, note in rows:
        box = {'lock': f'<span class="lk" aria-label="обязательно">{LOCK}</span>',
               'on': f'<span class="ck" role="checkbox" aria-checked="true">{PEN}</span>', 'xon': f'<span class="ck" role="checkbox" aria-checked="true">{PEN}</span>',
               'off': '<span class="ck" role="checkbox" aria-checked="false"></span>', 'xoff': '<span class="ck" role="checkbox" aria-checked="false"></span>',
               'auto': '<span class="ck" role="checkbox" aria-checked="false"></span>'}[k]
        if k in ('xon', 'xoff') and '<hr>' not in h[-1]:
            h.append('<hr>')
        cls = ' class="off"' if k in ('off', 'auto', 'xoff') else ''
        lab2 = lab + (f'<span class="auto">{note}</span>' if note else '')
        lc = ' class="x"' if k in ('xon', 'xoff') else ''
        h.append(f'{box}<span{cls}><span{lc}>{lab2}</span></span><span{cls}><b>{c}</b></span>')
    return (f'<div class="sub" style="text-align: left; margin-top: -4px;">В КОШЕЛЬКЕ {ps} · ЖАЛОВАНЬЕ ЗА МЕСЯЦ +{salary}</div>\n    <div class="lgr">\n      ' + '\n      '.join(h) + '\n    </div>@@FOOT@@'
            + f'<div style="position: absolute; left: 1px; right: 1px; bottom: 1px; padding: 6px 11px 9px; border-radius: 0 0 8px 8px; background: #EFE4CF; display: flex; flex-direction: column; gap: 3px;"><div class="left"><span>Останется</span><b>{left}</b></div><div class="sub">{sub}</div></div>')

_win = win
def win(body, style='paper', tail=None, mid=True, more=False):
    """Ведомость: строки прокручиваются, «Останется» закреплено внизу окна."""
    if '@@FOOT@@' not in body:
        return _win(body, style, tail, mid, more)
    b, f = body.split('@@FOOT@@')
    w = _win(b, style, tail, mid, more).replace('<div class="wb">', '<div class="wb" style="padding-bottom: 66px;">', 1)
    w = w.replace('class="more" aria-hidden="true" style="', 'class="more" aria-hidden="true" style="bottom: 56px; border-radius: 0; ')
    i = w.rstrip().rfind('</div>')
    return w[:i] + f + w[i:]

def famcard(rows, plate='СЕМЬЯ · ЕСЛИ ВЫДАТЬ ТАК'):
    r = '\n      '.join(f'<div class="{c}"><span>{a}</span><span>{b}</span></div>' for a, b, c in rows)
    return f'''  <!-- Карта в колоде: предпросмотр семьи, меняется от галочек вживую; без лиц и чисел -->
  <div class="card" style="background: #EFE4CF; color: #2A221C;">
    <div style="position: absolute; inset: 12px; border: 1px solid rgba(42,34,28,.2); border-radius: 12px;"></div>
    <span class="meta" style="position: absolute; left: 24px; top: 24px;">{plate}</span>
    <div class="fam">
      {r}
    </div>
  </div>
'''
def stamp(dis=False):
    st = ' style="opacity: .45; filter: grayscale(1);" disabled' if dis else ''
    return f'''  <!-- Стол: печать «Выдано» — подтверждение ведомости -->
  <div class="desk poor"></div>
  <div style="position: absolute; left: 0; right: 0; bottom: 26px; display: flex; justify-content: center;"><button class="stamp"{st}><b>ВЫДАНО</b><span>ПОСТАВИТЬ ПЕЧАТЬ</span></button></div>
'''
def HL(t, post, purse, sub, case, rule, sc, bg=EVE):
    return H(t, bg, post, purse, None, case, rule, sc).replace('</style>', CSS_L + '</style>')
# Правка Самуила: последствия не показываем — игрок догадывается сам. На карте просто дом.
_DRAW = '<path d="M30 180h190" stroke="#7FA7D8" stroke-width="6" stroke-linecap="round"/><path d="M150 172l2-70" stroke="#5A4130" stroke-width="4"/><path d="M152 104l40 48h-40z" fill="#D64B3C"/><path d="M118 172h70l-10 14h-50z" fill="#8A5A3A"/><circle cx="205" cy="40" r="16" fill="#F2C94C"/>'
def famcard(rows=None, plate=''):
    inner = '''<span class="flame" style="top: 40px; left: 64px;"></span>
    <div style="position: absolute; left: 52px; top: 70px; width: 42px; height: 22px; border-radius: 50% 50% 40% 40%; background: linear-gradient(180deg,#B48A55,#7A5A33); box-shadow: 0 10px 18px rgba(0,0,0,.5);"></div>
    <div style="position: absolute; left: 118px; top: 60px; width: 96px; height: 120px; background: #F4EFE6; transform: rotate(6deg); box-shadow: 0 10px 20px rgba(0,0,0,.5);"><svg width="96" height="120" viewBox="0 0 250 250" aria-hidden="true">''' + _DRAW + '</svg></div>'
    return card('night', None, 'X', '', '', inner).replace("font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;\">X", "font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #CDBFA8;\">ДОМ")
out = []
def put(n, s, t): save(n, s, t); out.append((n, t))
OK = ''

# L1 · дом 1, денег с запасом: одеяло отмечено, «Рим: N из 600»
s = HL('L1 · Дом 1: одеяло', 'ЗАМЕСТИТЕЛЬ · ДОМ', 75, 'РИМ 15/600', 2, '<b>ДОМ 1</b>Конец месяца в Кесарии', scales([65, 65, 70, 80]))
s += win(meta('ВЕДОМОСТЬ · МЕСЯЦ 1 · КЕСАРИЯ') + '\n    ' + ledger(-25, 100, [
    ('lock', 'Хозяину за комнату', 25, ''), ('on', 'Хлеб на месяц', 20, ''), ('on', 'Масло для лампы и жаровни', 5, ''),
    ('xon', 'Одеяло из верблюжьей шерсти дочери', 10, '')], 15, ''), 'doc', None, mid=False)
s += DECK + famcard([('Жена', 'сыта, в тепле', ''), ('Сын', 'сыт, в тепле', ''), ('Дочь', 'больна', ''), ('Мать жены', 'сыта, в тепле', '')]) + stamp()
put('R15-L1-Dom1.dc.html', s, 'L1 · Дом 1: денег с запасом, одеяло · утверждено')

# L2 · дом 2 после перевода: переезд + лечение, не хватает → лечение снято само
s = HL('L2 · Дом 2: снято само', 'МЫТАРЬ · ДОМ', 80, 'ЗАПАС 10', 4, '<b>ДОМ 2</b>Переезд к заставе под Иерихоном', scales([50, 50, 50, 60]))
s += win(meta('ВЕДОМОСТЬ · МЕСЯЦ 2 · ПЕРЕЕЗД') + '\n    ' + ledger(-20, 100, [
    ('lock', 'Хозяину за комнату', 25, ''), ('lock', 'Переезд', 20, ''), ('on', 'Хлеб на месяц', 20, ''), ('on', 'Масло для лампы и жаровни', 5, ''),
    ('auto', 'Лекарю за месяц', 21, 'СНЯТО: НЕ ХВАТАЕТ'), ('xoff', 'Сандалии сыну', 5, '')], 10, 'ЗАПАС НА ЛЕЧЕНИЕ: 10'), 'doc', None, mid=False, more=True)
s += DECK + famcard([('Жена', 'сыта, в тепле', ''), ('Сын', 'сыт, в тепле', ''), ('Дочь', 'будет хуже', 'w1'), ('Мать жены', 'сыта, в тепле', '')]) + stamp()
put('R15-L2-Dom2.dc.html', s, 'L2 · Дом 2: переезд и лечение, не хватает — галочка снята сама · утверждено')

# L3 · дом 3, второй пропуск хлеба подряд: «мать жены уедет к сестре» тяжёлым тоном
s = HL('L3 · Дом 3: второй пропуск хлеба', 'МЫТАРЬ · ДОМ', 37, 'ЗАПАС 2', 13, '<b>ДОМ 3</b>Конец месяца на заставе', scales([35, 60, 60, 40]))
s += win(meta('ВЕДОМОСТЬ · МЕСЯЦ 3 · ЗАСТАВА') + '\n    ' + ledger(12, 25, [
    ('lock', 'Хозяину за комнату', 10, ''), ('off', 'Хлеб на месяц', 15, ''), ('on', 'Масло для лампы и жаровни', 4, ''),
    ('on', 'Лекарю за месяц', 21, ''), ('xoff', 'Глиняная птичка-свистулька дочери', 2, '')], 2, 'ЗАПАС НА ЛЕЧЕНИЕ: 2'), 'doc', None, mid=False, more=True)
s += DECK + famcard([('Жена', 'будет голодна', 'w1'), ('Сын', 'будет голоден', 'w1'), ('Дочь', 'больна', ''), ('Мать жены', 'уедет к сестре', 'w2')]) + stamp()
put('R15-L3-Dom3.dc.html', s, 'L3 · Дом 3: хлеб не оплачен второй раз · утверждено')

# L4 · «Удержался», дом 3: лечение 85 против копилки «Рим»
s = HL('L4 · Удержался: лечение против Рима', 'ЗАМЕСТИТЕЛЬ · ДОМ', 140, 'РИМ 5/600', 9, '<b>ДОМ 3</b>Конец месяца в Кесарии', scales([30, 55, 60, 45]))
s += win(meta('ВЕДОМОСТЬ · МЕСЯЦ 3 · КЕСАРИЯ') + '\n    ' + ledger(40, 100, [
    ('lock', 'Хозяину за комнату', 25, ''), ('on', 'Хлеб на месяц', 20, ''), ('on', 'Масло для лампы и жаровни', 5, ''),
    ('on', 'Лекарю за месяц', 85, ''), ('xoff', 'Глиняная птичка-свистулька дочери', 2, '')], 5, 'РИМ: 5 ИЗ 600'), 'doc', None, mid=False, more=True)
s += DECK + famcard([('Жена', 'сыта, в тепле', ''), ('Сын', 'сыт, в тепле', ''), ('Дочь', 'больна', ''), ('Мать жены', 'сыта, в тепле', '')]) + stamp()
put('R15-L4-Uderzhalsya.dc.html', s, 'L4 · «Удержался», дом 3: лечение 85 против копилки «Рим» · утверждено')

d = json.load(open('canvas.json', encoding='utf-8'))
for n in ['R14-H1-Vedomost.dc.html', 'R14-H2-Meshochki.dc.html', 'R14-H3-KartaVedomost.dc.html']:
    if n in d['boards'] and 'устарело' not in d['boards'][n]['title']:
        d['boards'][n]['title'] += ' · устарело: ведомость теперь с выбором'
for i, (n, t) in enumerate(out):
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * i, 'y': 19504, 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
    else:
        d['boards'][n]['title'] = t
d['notes']['r15'] = {'x': 0, 'y': 19254, 'text': 'V9 Дом · ведомость с выбором (§3.3a): окно — ведомость с галочками, карта — дом (последствий не показываем), стол — печать «Выдано» · утверждено', 'kind': 'title1', 'maxW': 1800}
d['notes']['legend15'] = {'x': 1880, 'y': 19504, 'w': 360, 'fill': 'orange', 'text': 'Ведомость — документ, без «я» и «вы». Замок — обязательная строка, перо — галочка (короткая вибрация). Разовая трата отдельно и мельче.\n\nНе хватает — галочки снимаются сами: лечение → масло → хлеб, с пометкой «снято: не хватает». Пока итог больше кошелька, печать неактивна, вместо «Останется» — «Не хватает: N».\n\nКарта «Семья» пересчитывается от галочек: шаг 1 — красным словом, шаг 2 — тёмная плашка (необратимо), уехавшая мать жены — серой строкой без галочек.\n\nШаг 3 (кампания): одна тихая строка ведомости серым курсивом, без иллюстрации; строка жены убирается.\n\nЧисла в L2–L4 условные (кошелёк до ведомости), правила — из ledger.'}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('canvas ok')
