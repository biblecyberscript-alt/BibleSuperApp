import os, json
# V12 Пять столов: одна раскладка (шапка, окно, колода, стол), разные фон, стол и предметы; ниже по лестнице — беднее.
# Карты — первые визиты смены 3 каждой должности (v6/B_posts.json), у заместителя — смена 1.
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'mk_v6.py'), encoding='utf-8').read().split('\nS1 = [50')[0])
IMG['roman'] = '/_blob/0e447f3b64558e635e9d32ef49b25621'

def scene(svg):
    return f'  <!-- Фон места -->\n  <svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position: absolute; left: 0; top: 0;">{svg}</svg>\n'
def HD(t, post, purse, rule, bg, deco):
    s = H6(t, post, purse, None, 0, rule, scales([50, 50, 50, 50]), bg)
    return s.replace('  <!-- Шапка v5', scene(deco) + '  <!-- Шапка v5', 1)
def hints(l, r): return f'''<div class="hint" style="left: 22px;">{l}<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; left: -12px; top: 12px;"><path d="M14 0L0 9l14 3z" fill="#CDBFA8"/></svg></div>
<div class="hint" style="right: 22px;">{r}<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; right: -12px; top: 12px;"><path d="M0 0l14 9L0 12z" fill="#CDBFA8"/></svg></div>
'''
def deskrow(inner, bottom=22): return f'  <div style="position: absolute; left: 0; right: 0; bottom: {bottom}px; display: flex; justify-content: center; align-items: flex-end; gap: 18px;">{inner}</div>\n'
out = []
def put(n, s, t): save(n, s, t); out.append((n, t))

# 1 · Претория (заместитель, «Удержался»): тёплая штукатурка, пилястры, красная ткань; полированный стол с латунной кромкой, жетоны агентов
PRAE_BG = 'radial-gradient(ellipse 70% 45% at 50% 30%, rgba(255,190,110,.14) 0%, rgba(255,190,110,0) 70%), radial-gradient(ellipse 120% 80% at 50% 20%, #43352B 0%, #2A201A 60%, #18120E 100%)'
PRAE = ('<rect x="0" y="150" width="34" height="560" fill="#4E3E31"/><rect x="356" y="150" width="34" height="560" fill="#4E3E31"/>'
        '<rect x="0" y="150" width="34" height="14" fill="#6A5542"/><rect x="356" y="150" width="34" height="14" fill="#6A5542"/>'
        '<path d="M40 380h22v210l-11-14-11 14z" fill="#7A2620"/><path d="M328 380h22v210l-11-14-11 14z" fill="#7A2620"/>'
        '<text x="51" y="420" text-anchor="middle" font-family="Roboto" font-weight="900" font-size="7" fill="#E8C15A" transform="rotate(90 51 420)">SPQR</text>')
s = HD('D1 · Претория', 'ЗАМЕСТИТЕЛЬ', 80, '<b>СМЕНА 1 · 1/6</b>Прилагать смету к каждому расходу.', PRAE_BG, PRAE)
s += win(txt('Докладываю: старшины просят премию гарнизону. Сметы нет, кошель уже на ордере, заместитель. Ребята ждут во дворе. Я их держу. Пока.') + '\n    ' + ask('Проведёте премию без сметы?'), 'paper', 'down')
s += DECK + card('army', 'bravus', 'Центурион', 'Бравус') + hints('Требовать смету', 'Подписать премию')
s += desk_dep('doc', 'ордер старшин').replace('<div class="desk"></div>', '<div class="desk" style="background: linear-gradient(180deg,#B8902E 0,#8A6A22 2px,#6A4A32 3px,#54392A 40%,#3A281D 100%);"></div>')
put('R19-D1-Pretoriya.dc.html', s, 'D1 · Претория — заместитель: полированный стол, жетоны агентов')

# 2 · Овечьи ворота (начальник караула): камень и арка, холодный свет; стол — створка ворот с железными полосами
GATE_BG = 'repeating-linear-gradient(0deg, rgba(0,0,0,.22) 0 2px, transparent 2px 46px), repeating-linear-gradient(90deg, rgba(0,0,0,.16) 0 2px, transparent 2px 92px), radial-gradient(ellipse 120% 80% at 50% 30%, #4A4E52 0%, #2E3135 60%, #1A1C1F 100%)'
GATE = ('<path d="M60 700V330a135 135 0 0 1 270 0v370z" fill="#14171A"/><path d="M60 700V330a135 135 0 0 1 270 0v370" fill="none" stroke="#5C6166" stroke-width="10"/>'
        '<ellipse cx="195" cy="660" rx="120" ry="30" fill="rgba(200,180,140,.12)"/>')
GATE_DESK = '''  <!-- Стол — створка ворот: дубовые доски, железные полосы, заклёпки -->
  <div class="desk" style="background: repeating-linear-gradient(90deg, rgba(0,0,0,.28) 0 2px, transparent 2px 48px), linear-gradient(180deg,#4A3A2A 0,#3A2C20 40%,#2A2018 100%);"></div>
  <div style="position: absolute; left: 0; right: 0; bottom: 124px; height: 10px; background: #3C3F42; box-shadow: inset 0 1px 0 #6A6E72;"></div>
  <div style="position: absolute; left: 0; right: 0; bottom: 20px; height: 10px; background: #3C3F42; box-shadow: inset 0 1px 0 #6A6E72;"></div>
'''
s = HD('D2 · Овечьи ворота', 'НАЧАЛЬНИК КАРАУЛА', 24, '<b>СМЕНА 3 · 1/7</b>Записывать всех допущенных без пропуска.', GATE_BG, GATE)
s += win(txt('Новый? Говорят, самарянин. Посмотрим. Мой обозчик с письмом, а в списке его нет. Ключи от склада мне нужны к вечеру. К вечеру, не к утру.') + '\n    ' + ask('Пропустишь без записи?'), 'paper', 'down')
s += DECK + card('boss', 'lucius', 'Трибун', 'Луций') + hints('Внести в журнал', 'Пропустить без записи') + GATE_DESK + deskrow(prop('doc', 'письмо трибуна') + prop('book', 'журнал ворот'), 36)
put('R19-D2-Vorota.dc.html', s, 'D2 · Овечьи ворота — начальник караула: створка ворот вместо стола')

# 3 · Застава у переправы (мытарь): сумерки над рекой, тростник; грубые доски
TOLL_BG = 'linear-gradient(180deg, #3B3448 0%, #6A4B4A 30%, #8A6448 42%, #2E3A3C 44%, #253033 70%, #1A2224 100%)'
REED = ''.join(f'<path d="M{x} 720c{d} -60 {d*2} -120 {d} -{h}" stroke="#2F3B2A" stroke-width="3" fill="none"/>' for x, d, h in [(8, 4, 230), (18, -3, 260), (28, 5, 210), (40, -2, 240), (352, 3, 250), (364, -4, 220), (376, 4, 260), (386, -2, 230)])
s = HD('D3 · Застава', 'МЫТАРЬ', 20, '<b>СМЕНА 3 · 1/7</b>Сверять расписку с числом мешков.', TOLL_BG, '<path d="M0 372h390" stroke="rgba(230,200,150,.25)" stroke-width="2"/>' + REED)
s += win(txt('Самарянин? Мне всё равно, лишь бы считал. Шесть мешков по расписке, седьмой подрядчик увёз к себе. Зерно из прорехи не в счёт. Слышишь? Не в счёт.') + '\n    ' + ask('Довзыщешь за седьмой?'), 'paper', 'down')
s += DECK + card('boss', 'quintus', 'Откупщик', 'Квинт') + hints('Зачесть расписку', 'Довзыскать пошлину') + '  <div class="desk poor"></div>\n' + deskrow(prop('doc', 'пошлинная расписка') + prop('book', 'книга сборов'))
put('R19-D3-Zastava.dc.html', s, 'D3 · Застава у переправы — мытарь: грубые доски, река и тростник')

# 4 · Двор язычников (посредник при Храме): светлый известняк, колонны; каменный выступ вместо стола
TEMP_BG = 'radial-gradient(ellipse 80% 40% at 50% 45%, rgba(255,236,200,.16) 0%, rgba(255,236,200,0) 70%), linear-gradient(180deg, #2E2A24 0px, #2E2A24 112px, #7A6F5E 170px, #6E6456 55%, #4A4238 100%)'
COL = lambda x: f'<rect x="{x}" y="150" width="30" height="560" fill="#B5A88F"/><rect x="{x - 6}" y="140" width="42" height="14" fill="#C9BCA2"/>' + ''.join(f'<path d="M{x + k} 156v550" stroke="rgba(0,0,0,.12)" stroke-width="2"/>' for k in (8, 15, 22))
s = HD('D4 · Двор язычников', 'ПОСРЕДНИК ПРИ ХРАМЕ', 18, '<b>СМЕНА 3 · 1/7</b>Заверять жалобы с двумя подписями.', TEMP_BG, COL(10) + COL(350))
s += win(txt('Порядок такой: печать Рима первой, вторая подпись догонит. Ты здесь, посредник, потому что больше негде, и мне это известно. Ставь. Не заставляй повторять.') + '\n    ' + ask('Подождёшь вторую подпись — или поставишь печать?', '17px/23px'), 'paper', 'down')
s += DECK + card('boss', 'severus', 'Заместитель префекта', 'Север') + hints('Ждать подписи', 'Ставить печать')
s += '''  <!-- Стол — каменный выступ у колоннады -->
  <div class="desk" style="background: repeating-linear-gradient(90deg, rgba(0,0,0,.08) 0 1px, transparent 1px 120px), linear-gradient(180deg,#CFC3AA 0,#B5A88F 4px,#9C8F78 40%,#7A6E5C 100%);"></div>
''' + deskrow(prop('doc', 'песок для чернил').replace('<span>песок', '<span style="color: #2A221C;">песок'))
put('R19-D4-Hram.dc.html', s, 'D4 · Двор язычников — посредник при Храме: каменный выступ, колонны')

# 5 · Рынок Кесарии (надзиратель): полосатый навес, полки с кувшинами; стол с весами
MK_BG = 'radial-gradient(ellipse 70% 45% at 50% 35%, rgba(255,190,110,.16) 0%, rgba(255,190,110,0) 70%), linear-gradient(180deg, #4A3A2C 0%, #33281F 60%, #1E1813 100%)'
AWN = ''.join(f'<path d="M{x} 0h26v52a13 13 0 0 1-26 0z" fill="{"#5E2620" if i % 2 else "#6E604A"}" opacity=".55"/>' for i, x in enumerate(range(0, 390, 26)))
JARS = ''.join(f'<path d="M{x} {y}c-8 0-10 6-10 12s4 16 10 16 10-10 10-16-2-12-10-12z" fill="#9A6A42"/><rect x="{x - 4}" y="{y - 6}" width="8" height="7" fill="#7A5232"/>' for x, y in [(18, 420), (40, 420), (18, 500), (372, 430), (350, 430), (372, 510)])
SHELF = '<rect x="0" y="448" width="58" height="6" fill="#5A4130"/><rect x="0" y="528" width="58" height="6" fill="#5A4130"/><rect x="332" y="458" width="58" height="6" fill="#5A4130"/><rect x="332" y="538" width="58" height="6" fill="#5A4130"/>'
SCALE = '<div class="prop" aria-label="На столе: весы"><svg width="66" height="56" viewBox="0 0 66 56" aria-hidden="true"><path d="M33 6v40M14 50h38" stroke="#C9A56A" stroke-width="3" stroke-linecap="round"/><path d="M8 14h50" stroke="#C9A56A" stroke-width="2.5"/><path d="M12 14l-6 14h12zM54 14l-6 14h12z" fill="none" stroke="#C9A56A" stroke-width="1.5"/><path d="M4 28a8 4 0 0 0 16 0zM46 28a8 4 0 0 0 16 0z" fill="#C9A56A"/></svg><span>весы</span></div>'
s = HD('D5 · Рынок', 'НАДЗИРАТЕЛЬ РЫНКА', 16, '<b>СМЕНА 3 · 1/7</b>Сверять гири продавцов с казённой.', MK_BG, AWN + SHELF + JARS)
s += win(txt('Зови меня Сабин. Раньше было «эй, писец», а теперь по имени — заметил? Заметь. Гири поставщика моей кухни не щупай. По-дружески прошу.') + '\n    ' + ask('Пропустишь поставщика — или проверишь гири?', '17px/23px'), 'paper', 'down')
s += DECK + card('boss', 'sabinus', 'Заместитель префекта', 'Сабин') + hints('Пропустить дружески', 'Проверить гири')
s += '''  <!-- Стол на рынке: доска под полосатым полотном -->
  <div class="desk" style="background: repeating-linear-gradient(90deg, rgba(140,58,48,.55) 0 18px, rgba(217,196,154,.25) 18px 36px), linear-gradient(180deg,#5A4130 0,#3B2A1F 100%);"></div>
''' + deskrow(SCALE + prop('sack', 'казённая гиря'))
put('R19-D5-Rynok.dc.html', s, 'D5 · Рынок Кесарии — надзиратель: весы на столе под навесом')

d = json.load(open('canvas.json', encoding='utf-8'))
for i, (n, t) in enumerate(out):
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * i, 'y': 26976, 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
    else:
        d['boards'][n]['title'] = t
d['notes']['r19'] = {'x': 0, 'y': 26726, 'text': 'V12 Пять столов: одна раскладка, свои фон, стол и предметы · ниже по лестнице — беднее', 'kind': 'title1', 'maxW': 2270}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('canvas ok')
