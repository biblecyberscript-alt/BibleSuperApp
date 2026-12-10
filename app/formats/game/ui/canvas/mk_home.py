import os, json
# V9 Дом-ведомость: 3 вариации. Данные — home_3 партии 19 «Мытарь»: было 7, жалованье 25, жильё 10, хлеб 15, масло 4, лечение 21 не оплачено, остаток 3, дочь хуже.
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'mk_win.py'), encoding='utf-8').read().split('\nS0 = [50')[0])

CSS_H = '''
.lg{display:grid;grid-template-columns:1fr auto;column-gap:12px;row-gap:5px;font:400 14px/19px Roboto,sans-serif;color:#2A221C}
.lg b{font:700 13px/19px 'JetBrains Mono',monospace;text-align:right}
.lg .no{color:#8C3A30}
.lg .no b{color:#8C3A30}
.lg hr{grid-column:1/3;border:0;border-top:1px dashed rgba(42,34,28,.3);margin:2px 0;width:100%}
.st{display:flex;flex-wrap:wrap;gap:6px}
.st span{padding:4px 9px;border-radius:999px;font:500 12px/14px Roboto,sans-serif;background:rgba(42,34,28,.08);color:#2A221C}
.st span.bad{background:#8C3A30;color:#F6EFE3}
.pot{display:flex;flex-direction:column;align-items:center;gap:3px;width:62px}
.pot i{position:relative;width:46px;height:40px;border-radius:10px 10px 16px 16px;background:linear-gradient(180deg,#6B5440,#4A3A2C);box-shadow:inset 0 -3px 0 rgba(0,0,0,.25),0 4px 8px rgba(0,0,0,.4)}
.pot i em{position:absolute;left:8px;right:8px;bottom:6px;border-radius:6px;background:repeating-linear-gradient(180deg,#E8C15A 0 3px,#B8902E 3px 5px)}
.pot.no i{background:transparent;border:1.5px dashed #9A7C6A;box-shadow:none}
.pot span{font:400 8px/10px 'JetBrains Mono',monospace;letter-spacing:.08em;color:#CDBFA8}
.pot b{font:700 11px 'JetBrains Mono',monospace;color:#EFE6D8}
.pot.no b,.pot.no span{color:#D08A7A}
'''
def HH(t): return H(t, EVE, 'МЫТАРЬ · ДОМ', 3, 'ЛЕЧЕНИЕ ✕', 13, '<b>ДОМ 3</b>Конец месяца на заставе', scales([35, 60, 60, 40])).replace('</style>', CSS_H + '</style>')
LEDGER = '''<div class="lg">
      <span>Было в кошельке</span><b>7</b>
      <span>Жалованье мытаря</span><b>+25</b>
      <hr>
      <span>Жильё</span><b>−10</b>
      <span>Хлеб</span><b>−15</b>
      <span>Масло</span><b>−4</b>
      <span class="no">Лечение · не оплачено</span><b class="no">21</b>
      <hr>
      <span>Осталось</span><b>3</b>
    </div>'''
STATUS = '<div class="st"><span>Сыты</span><span>В тепле</span><span class="bad">Дочери хуже</span></div>'
LAMPH = '''<span class="flame" style="top: 40px; left: 64px;"></span>
    <div style="position: absolute; left: 52px; top: 70px; width: 42px; height: 22px; border-radius: 50% 50% 40% 40%; background: linear-gradient(180deg,#B48A55,#7A5A33); box-shadow: 0 10px 18px rgba(0,0,0,.5);"></div>
    <div style="position: absolute; left: 112px; top: 54px; width: 104px; height: 120px; background: #EFE4CF; border-radius: 3px; transform: rotate(5deg); box-shadow: 0 10px 20px rgba(0,0,0,.5); padding: 12px; box-sizing: border-box;"><span class="meta" style="font-size: 8px;">ЛЕКАРСКАЯ<br>ЗАПИСКА</span><div style="margin-top: 10px; height: 2px; background: rgba(42,34,28,.25); box-shadow: 0 9px 0 rgba(42,34,28,.2), 0 18px 0 rgba(42,34,28,.2), 0 27px 0 rgba(42,34,28,.2);"></div></div>'''
def homecard(plate):
    return card('night', None, 'Дом', '', '', LAMPH).replace('font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;">Дом', "font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #CDBFA8;\">" + plate)
out = []
def put(n, s, t): save(n, s, t); out.append((n, t))

# H1 · Ведомость в окне (иерархия): документ, строки по порядку списания, неоплаченное красным; статусы ниже — прокруткой
s = HH('H1 · Ведомость в окне')
s += win(meta('ВЕДОМОСТЬ · МЕСЯЦ 3 · ЗАСТАВА') + '\n    ' + LEDGER + '\n    ' + meta('СЕМЬЯ') + '\n    ' + STATUS, 'doc', None, mid=False, more=True)
s += DECK + homecard('ДОМ · ЗАСТАВА ПОД ИЕРИХОНОМ') + desk_poor('doc', 'месячная ведомость')
put('R14-H1-Vedomost.dc.html', s, 'H1 · Ведомость в окне (иерархия)')

# H2 · Деньги по мешочкам на столе (сигнатура): окно — голос героя, расклад денег — на столе
EM = '<em style="height: {}px;"></em>'
pots = ''.join(f'<div class="pot{" no" if no else ""}"><i>{"" if no else EM.format(h)}</i><span>{n}</span><b>{v}</b></div>' for n, v, h, no in [('ЖИЛЬЁ', 10, 14, 0), ('ХЛЕБ', 15, 20, 0), ('МАСЛО', 4, 7, 0), ('ЛЕЧЕНИЕ', '0 / 21', 0, 1)])
s = HH('H2 · Деньги по мешочкам')
s += win(ital('Я положил у постели месячную ведомость. На лекарском листе всё ещё осталось место для следующей даты.') + '\n    ' + STATUS, 'candle', 'right')
s += DECK + homecard('ПРИХОД 32 · ОСТАЛОСЬ 3')
s += f'''  <!-- Стол: месячные деньги разложены по мешочкам в порядке списания; на лечение не хватило -->
  <div class="desk poor"></div>
  <div style="position: absolute; left: 0; right: 0; bottom: 22px; display: flex; justify-content: center; gap: 10px;" role="list" aria-label="Расходы: жильё 10, хлеб 15, масло 4 оплачены; лечение 21 не оплачено">{pots}</div>
'''
put('R14-H2-Meshochki.dc.html', s, 'H2 · Деньги по мешочкам на столе (сигнатура)')

# H3 · Карта-ведомость (крафт): ведомость — лицевая сторона карты в колоде, окно — строка героя и статусы
s = HH('H3 · Карта-ведомость')
s += win(ital('Я подержал чашку у лампы. Дочери стало хуже.') + '\n    ' + STATUS, 'candle', 'right')
s += DECK + '''  <div class="card" style="background: #EFE4CF; color: #2A221C;">
    <div style="position: absolute; inset: 12px; border: 1px solid rgba(42,34,28,.2); border-radius: 12px;"></div>
    <div style="position: absolute; left: 24px; right: 24px; top: 22px; display: flex; flex-direction: column; gap: 8px;">
      ''' + meta('ВЕДОМОСТЬ · МЕСЯЦ 3') + '''
      ''' + LEDGER.replace('font:400 14px/19px', 'font:400 13px/17px').replace('class="lg"', 'class="lg" style="row-gap: 3px; font-size: 13px; line-height: 17px;"') + '''
    </div>
  </div>
''' + desk_poor('doc', 'лекарская записка')
put('R14-H3-KartaVedomost.dc.html', s, 'H3 · Ведомость на карте (крафт)')

d = json.load(open('canvas.json', encoding='utf-8'))
for i, (n, t) in enumerate(out):
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * i, 'y': 18290, 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
d['notes']['r14'] = {'x': 0, 'y': 18040, 'text': 'V9 Дом-ведомость · 3 вариации · дом 3 мытаря (было 7 + 25, расходы 29, лечение 21 не оплачено, дочери хуже)', 'kind': 'title1', 'maxW': 1330}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('canvas ok')
