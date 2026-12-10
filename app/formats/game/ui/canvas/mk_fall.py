import os, json
# V11 Падение (v6, путь «Застава»): событие-причина → лазейка → патовая карта (тон тяжелее) → приказ о переводе. Тексты из v6/*.json дословно.
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'mk_v6.py'), encoding='utf-8').read().split('\nS1 = [50')[0])

CSSP = '''
.card.grave{box-shadow:0 26px 50px rgba(0,0,0,.7),0 0 0 2px #6E2A22,0 0 30px rgba(140,58,48,.35)}
.win.grave{background:#E6D9C6}
'''
PAT_BG = 'radial-gradient(ellipse 80% 55% at 50% 60%, rgba(140,58,48,.18) 0%, rgba(140,58,48,0) 70%), radial-gradient(ellipse 120% 80% at 50% 30%, #2A1E1A 0%, #1A1210 60%, #0E0908 100%)'
RULE2 = '<b>СМЕНА 2 · {}</b>Оставлять запись по каждой жалобе.'
def HP(t, purse, rule, sc, bg=DAY): return H6(t, 'ЗАМЕСТИТЕЛЬ', purse, None, 0, rule, sc, bg).replace('</style>', CSSP + '</style>')
def hints(l, r): return f'''<div class="hint" style="left: 22px;">{l}<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; left: -12px; top: 12px;"><path d="M14 0L0 9l14 3z" fill="#CDBFA8"/></svg></div>
<div class="hint" style="right: 22px;">{r}<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; right: -12px; top: 12px;"><path d="M0 0l14 9L0 12z" fill="#CDBFA8"/></svg></div>
'''
TAP = lambda s: f'  <span style="position: absolute; left: 0; right: 0; top: 668px; text-align: center; font: 400 9px/12px \'JetBrains Mono\', monospace; letter-spacing: .14em; color: #B3A48D;">{s}</span>\n'
def doccard(title, plate, seal='P', big=False):
    sz = 64 if big else 34
    return f'''  <div class="card" style="background: #EFE4CF; color: #2A221C;">
    <div style="position: absolute; inset: 14px; border: 1px solid rgba(42,34,28,.22); border-radius: 12px;"></div>
    <span class="seal" style="position: absolute; left: {125 - sz // 2 if big else 26}px; top: {70 if big else 26}px; width: {sz}px; height: {sz}px; font-size: {22 if big else 11}px;">{seal}</span>
    <span style="position: absolute; left: 26px; right: 26px; top: {150 if big else 76}px; font: 900 20px/22px Roboto, sans-serif; text-transform: uppercase; text-align: {'center' if big else 'left'};">{title}</span>
    <div class="plate" style="padding: 0 26px 26px;"><span class="meta">{plate}</span></div>
  </div>
'''
out = []
def put(n, s, t): save(n, s, t); out.append((n, t))

# F1 · событие-причина: документ, никто не говорит; шкала за краем мигает
s = HP('F1 · Событие-причина', 140, RULE2.format('5/7'), scales([70, 45, 55, 100], out=(3,)))
s += win(meta('АКТ РЕВИЗИИ') + '\n    ' + txt('Акт ревизии. Найден излишек. Под последней строкой прихода оставлены пустые места для подписей.', '500 16px/23px', '#2A221C') + '\n    ' + txt('Нумерий приложил записку: «Не радуйтесь заранее». Перечень неподписанных поступлений представить Пилату.', '400 15px/22px', '#2A221C'), 'doc', None, mid=False, more=True)
s += DECK + doccard('Акт ревизии', 'ДОКЛАДЧИК · КАЗНАЧЕЙ НУМЕРИЙ') + TAP('НАЖАТЬ — ДАЛЬШЕ') + desk_dep('book', 'платёжная книга')
put('R18-F1-Sobytie.dc.html', s, 'F1 · Падение, шаг 1: событие-причина (документ, Казна мигает)')

# F2 · лазейка: обычная карта посетителя, шкала за краем мигает
s = HP('F2 · Лазейка', 140, RULE2.format('3/7'), scales([100, 45, 55, 70], out=(0,)))
s += win(txt('Докладываю: гонец готов. В сумке два листа, доклад Пилату и ваш ордер на премию. Без сметы, заместитель.') + '\n    ' + ask('Придержать доклад в счёт ордера — или отправить?', '17px/23px'), 'paper', 'down')
s += DECK + card('army', 'bravus', 'Центурион', 'Бравус') + hints('Пусть едет', 'Взыскать долг') + desk_dep('doc', 'премиальный ордер')
put('R18-F2-Lazeyka.dc.html', s, 'F2 · Падение, шаг 2: лазейка (долг Бравуса)')

# F3 · пат: тот же вид, тон тяжелее — тёмная стена с красным, кромка карты
s = HP('F3 · Патовая карта', 140, RULE2.format('7/7'), scales([70, 45, 55, 100], out=(3,)), PAT_BG)
s += win(txt('Друг мой, в книге излишек, а излишек, как ни странно, хуже нехватки. Ревизор уже разлиновал лист для имён. Не приложим список — залог возьмут с вас, а не с меня. Меня-то никто не спросит.', '400 16px/23px') + '\n    ' + ask('Назовёте дарителей — или возьмёте залог на себя?', '17px/23px'), 'paper', 'down', mid=False, more=True).replace('class="win paper"', 'class="win paper grave"')
s += DECK + card('treas', 'numeriy', 'Казначей', 'Нумерий').replace('class="card"', 'class="card grave"') + hints('Назвать дарителей', 'Взять на себя') + desk_dep('doc', 'лист взысканий')
put('R18-F3-Pat.dc.html', s, 'F3 · Падение, шаг 3: патовая карта — тон тяжелее')

# F4 · приказ о переводе: документ с большой печатью
s = HP('F4 · Приказ о переводе', 140, '<b>КОНЕЦ СМЕНЫ 2</b>Канцелярия префекта', scales([70, 45, 55, 100]), PAT_BG)
s += win(meta('ПРИКАЗ · КАНЦЕЛЯРИЯ ПРЕФЕКТА') + '\n    ' + txt('Назначить мытарём на заставу у иорданской переправы под Иерихоном.', '500 17px/24px', '#2A221C') + '\n    ' + txt('Печать заместителя передать Нумерию. Книгу сборов принять по описи, расход на переезд за счёт назначаемого.', '400 15px/22px', '#2A221C'), 'doc', None, mid=False, more=True)
s += DECK + doccard('Приказ о переводе', 'ЗАСТАВА ПОД ИЕРИХОНОМ · МЫТАРЬ', 'SPQR', big=True).replace('font-size: 22px;">SPQR', 'font-size: 13px;">SPQR') + TAP('НАЖАТЬ — ПРИНЯТЬ ПРИКАЗ') + desk_dep('doc', 'печать заместителя')
put('R18-F4-Prikaz.dc.html', s, 'F4 · Падение, шаг 4: приказ о переводе с печатью')

d = json.load(open('canvas.json', encoding='utf-8'))
for i, (n, t) in enumerate(out):
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * i, 'y': 25762, 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
    else:
        d['boards'][n]['title'] = t
d['notes']['r18'] = {'x': 0, 'y': 25512, 'text': 'V11 Падение (v6, путь «Застава»): событие → лазейка → пат (тон тяжелее) → приказ о переводе · дальше катсцена перевода (Y9)', 'kind': 'title1', 'maxW': 1800}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('canvas ok')
