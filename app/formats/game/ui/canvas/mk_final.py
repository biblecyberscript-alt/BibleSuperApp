import os, json
# Финал прототипа: особая центральная карта «Конец первой части». Решение — свайпом (влево «Сыграть заново», вправо «Читать Ин 5»), нажатие — «Открыть дело». В окне выбора нет.
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'mk_v6.py'), encoding='utf-8').read().split('\nS1 = [50')[0])

CSSF = '''
.spot{position:absolute;left:-40px;right:-40px;top:330px;height:420px;background:radial-gradient(ellipse 50% 45% at 50% 50%,rgba(244,230,198,.22) 0%,rgba(244,230,198,0) 70%);pointer-events:none}
.card.fin{box-shadow:0 30px 60px rgba(0,0,0,.65),0 0 0 1.5px rgba(244,230,198,.55),0 0 34px rgba(244,230,198,.25)}
'''
ES = ('МЫТАРЬ', 31, 'ЗАПАС 398', 14, '<b>КОНЕЦ ПЕРВОЙ ЧАСТИ</b>Дело с именем', scales([45, 55, 50, 45]))
def HF(t): return H6(t, *ES, bg=EVE).replace('</style>', CSSF + '</style>')
HINTS = '''<div class="hint" style="left: 22px;">Сыграть заново<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; left: -12px; top: 12px;"><path d="M14 0L0 9l14 3z" fill="#CDBFA8"/></svg></div>
<div class="hint" style="right: 22px; border-color: #F4E6C6; color: #F4E6C6;">Читать Ин 5<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; right: -12px; top: 12px;"><path d="M0 0l14 9L0 12z" fill="#F4E6C6"/></svg></div>
  <span style="position: absolute; left: 0; right: 0; top: 672px; text-align: center; font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #B3A48D;">НАЖАТЬ — ОТКРЫТЬ ДЕЛО</span>
'''
WIN = lambda: win(meta('ДЕЛО С ИМЕНЕМ · МЫТАРЬ') + '\n    <p style="font: 900 28px/30px Roboto, sans-serif; text-transform: uppercase;">Конец первой части</p>\n    '
                  + txt('Решений: 19. Записей в деле: 14.', '400 13px/18px', '#6B5E50') + '\n    ' + txt('Префект возвращается к Пасхе. Канцелярия едет за ним в Иерусалим.', '400 16px/23px', '#2A221C'), 'doc')
out = []
def put(n, s, t): save(n, s, t); out.append((n, t))
TAIL = '  <div class="desk poor"></div>\n'

# Z1 · Печать: запечатанный свиток второй части
SCROLL = '''<rect width="250" height="250" fill="#2A1F18"/>
<rect x="45" y="60" width="160" height="120" rx="6" fill="#E9DCC4"/><rect x="35" y="52" width="14" height="136" rx="7" fill="#C9B48E"/><rect x="201" y="52" width="14" height="136" rx="7" fill="#C9B48E"/>
<path d="M45 128h160" stroke="#8C3A30" stroke-width="8"/><circle cx="125" cy="128" r="24" fill="#8C3A30"/><circle cx="125" cy="128" r="17" fill="none" stroke="#B5594B" stroke-width="2"/>
<text x="125" y="135" text-anchor="middle" font-family="Roboto" font-weight="900" font-size="20" fill="#F2D9CF">II</text>'''
s = HF('Z1 · Печать второй части') + WIN() + DECK + '<div class="spot"></div>\n' + card('night', None, 'X', '', '', pic(SCROLL)).replace('class="card"', 'class="card fin"').replace(
    "font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;\">X", "font: 900 18px/20px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;\">Иерусалим на праздник</span><span style=\"font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #CDBFA8;\">ЧАСТЬ II · ЗАПЕЧАТАНО") + HINTS + TAIL
put('R17-Z1-Pechat.dc.html', s, 'Z1 · Свиток второй части под печатью (крафт)')

# Z2 · Новая колода: перевязанная стопка карт «Часть II» ждёт на столе
STACK = '''<rect width="250" height="250" fill="#2E241C"/>
<g transform="rotate(-6 125 120)"><rect x="55" y="48" width="140" height="140" rx="14" fill="#3A2E25" stroke="#5A4A3A" stroke-width="2"/></g>
<g transform="rotate(3 125 120)"><rect x="55" y="44" width="140" height="140" rx="14" fill="#43352A" stroke="#6A5844" stroke-width="2"/></g>
<rect x="55" y="40" width="140" height="140" rx="14" fill="#4A3B2E" stroke="#7A6650" stroke-width="2"/>
<path d="M125 40v140M55 110h140" stroke="#C9A56A" stroke-width="5"/><path d="M125 110c-18-14-30-10-28 0 2 9 18 6 28 0zM125 110c18-14 30-10 28 0-2 9-18 6-28 0z" fill="none" stroke="#C9A56A" stroke-width="4"/>
<rect x="140" y="124" width="56" height="34" rx="4" fill="#E9DCC4" transform="rotate(8 168 141)"/><text x="168" y="147" text-anchor="middle" font-family="Roboto" font-weight="900" font-size="15" fill="#2A221C" transform="rotate(8 168 141)">II</text>'''
s = HF('Z2 · Колода второй части') + WIN() + DECK + '<div class="spot"></div>\n' + card('night', None, 'X', '', '', pic(STACK)).replace('class="card"', 'class="card fin"').replace(
    "font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;\">X", "font: 900 18px/20px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;\">Следующая колода</span><span style=\"font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #CDBFA8;\">ЧАСТЬ II · ИЕРУСАЛИМ НА ПРАЗДНИК") + HINTS + TAIL
put('R17-Z2-Koloda.dc.html', s, 'Z2 · Перевязанная колода «Часть II» (сигнатура)')

# Z3 · Кадр-заставка: дорога к Иерусалиму на рассвете
ROAD = '''<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2F45"/><stop offset=".55" stop-color="#C8865A"/><stop offset="1" stop-color="#E9B47A"/></linearGradient></defs>
<rect width="250" height="250" fill="url(#sky)"/><circle cx="190" cy="118" r="20" fill="#F6D9A0"/>
<path d="M0 150c40-14 80-10 120-4s90 4 130-8v112H0z" fill="#6E4E3A"/>
<path d="M70 128h110v-14h-10v-8h-12v8h-20v-16h-8v-10h-10v10h-8v16h-20v-8h-12v8H70z" fill="#3A2A24"/>
<path d="M0 190c50-20 100-24 150-10s70 16 100 10v70H0z" fill="#4A3428"/>
<path d="M118 250c4-30 10-60 22-90" stroke="#C9A06A" stroke-width="10" fill="none" stroke-linecap="round"/>
<g fill="#241A14"><circle cx="128" cy="196" r="3"/><rect x="126" y="199" width="4" height="10" rx="2"/><circle cx="136" cy="182" r="2.5"/><rect x="134.5" y="184.5" width="3" height="8" rx="1.5"/><circle cx="142" cy="170" r="2"/><rect x="141" y="172" width="2.5" height="6" rx="1.2"/></g>'''
s = HF('Z3 · Заставка второй части') + WIN() + DECK + '<div class="spot"></div>\n' + card('night', None, 'X', '', '', pic(ROAD)).replace('class="card"', 'class="card fin"').replace(
    "font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;\">X", "font: 900 18px/20px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;\">Иерусалим на праздник</span><span style=\"font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #CDBFA8;\">ЧАСТЬ II · СКОРО") + HINTS + TAIL
put('R17-Z3-Zastavka.dc.html', s, 'Z3 · Кадр-заставка второй части (иерархия)')

d = json.load(open('canvas.json', encoding='utf-8'))
for n, b in d['boards'].items():
    if n.startswith('R16-') and 'утверждено' not in b['title']:
        b['title'] += ' · утверждено'
for i, (n, t) in enumerate(out):
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * i, 'y': 24548, 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
d['notes']['r17'] = {'x': 0, 'y': 24298, 'text': 'Финал прототипа · особая карта «Конец первой части»: влево — Сыграть заново, вправо — Читать Ин 5, нажать — Открыть дело', 'kind': 'title1', 'maxW': 1330}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('canvas ok')
