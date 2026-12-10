import os, re, json
# Единое окно: одно место и размер для всего, что появляется (реплика, бумага, приказ, мысли, кнопки).
# Меняется только оформление: хвостик вниз (говорящий на карте), сбоку (говорит тот, кого нет в кадре), без хвостика (никто не говорит).
# Длинное содержимое прокручивается: тонкий ползунок справа + стрелка «дальше». Карты непрозрачные.
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'mk_v5.py'), encoding='utf-8').read().split('S0 = [50')[0])  # общие помощники v5 (chdir в project)

CSS_WIN = '''
.win{position:absolute;left:16px;right:16px;top:140px;height:234px;box-sizing:border-box;border-radius:18px;box-shadow:0 12px 28px rgba(0,0,0,.35)}
.win.paper{background:#F1E9DC;color:#2A221C}
.win.candle{background:#F4E6C6;color:#241C17;box-shadow:0 12px 28px rgba(0,0,0,.35),0 0 22px rgba(244,230,198,.22)}
.win.doc{background:#EFE4CF;color:#2A221C;border-radius:8px}
.win.doc::before{content:"";position:absolute;inset:7px;border:1px solid rgba(42,34,28,.18);border-radius:4px;pointer-events:none}
.wb{position:absolute;inset:0;box-sizing:border-box;padding:14px 18px 14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;scrollbar-width:thin;scrollbar-color:rgba(42,34,28,.35) transparent}
.wb.mid{justify-content:center}
.wb::-webkit-scrollbar{width:4px}
.wb::-webkit-scrollbar-thumb{background:rgba(42,34,28,.35);border-radius:2px}
.wb p{margin:0}
.more{position:absolute;left:0;right:0;bottom:0;height:34px;border-radius:0 0 18px 18px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px;box-sizing:border-box;pointer-events:none}
.bar{position:absolute;right:5px;top:14px;bottom:14px;width:3px;border-radius:2px;background:rgba(42,34,28,.1)}
.bar i{position:absolute;left:0;right:0;top:0;height:46%;border-radius:2px;background:rgba(42,34,28,.38)}
.opt{display:block;width:100%;box-sizing:border-box;text-align:left;border:1.5px solid rgba(36,28,23,.35);border-radius:14px;background:transparent;color:#241C17;font:italic 400 14px/19px Roboto,sans-serif;padding:8px 12px;cursor:pointer}
.opt.on{background:#241C17;color:#F4E6C6;border-color:#241C17}
.wbtn{height:40px;border:0;border-radius:999px;font:700 15px Roboto,sans-serif;cursor:pointer}
.slot5{position:relative;width:64px;height:64px;border-radius:12px}
'''
def win(body, style='paper', tail=None, mid=True, more=False):
    fill = {'paper': '#F1E9DC', 'candle': '#F4E6C6', 'doc': '#EFE4CF'}[style]
    t = ''
    if tail == 'down':
        t = f'<svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true" style="position: absolute; left: 50%; bottom: -13px; margin-left: -13px;"><path d="M0 0h26L13 14z" fill="{fill}"/></svg>'
    elif tail == 'right':
        t = f'<svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true" style="position: absolute; right: -14px; bottom: 30px;"><path d="M0 0l18 12L0 16z" fill="{fill}"/></svg>'
    elif tail == 'left':
        t = f'<svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true" style="position: absolute; left: -14px; bottom: 30px;"><path d="M18 0L0 12l18 4z" fill="{fill}"/></svg>'
    m = ''
    if more:
        m = f'''<span class="more" aria-hidden="true" style="background: linear-gradient(180deg, {fill}00 0%, {fill} 70%);"><svg width="16" height="10" viewBox="0 0 16 10"><path d="M2 2l6 6 6-6" fill="none" stroke="rgba(42,34,28,.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'''
    return f'''  <!-- Окно: постоянные место и размер; оформление «{style}», хвостик: {tail or "нет"} -->
  <div class="win {style}"><div class="wb{' mid' if mid and not more else ''}">
    {body}
  </div>{m}{t}</div>
'''
def H(*a, **k):
    return head(*a, **k).replace('</style>', CSS_WIN + '</style>')
def meta(s): return f'<span class="meta">{s}</span>'
def txt(s, w='400 14px/20px', c='#4A3F35'): return f'<p style="font: {w} Roboto, sans-serif; color: {c};">{s}</p>'
def ital(s): return f'<p style="font: italic 400 16px/23px Roboto, sans-serif;">{s}</p>'
def ask(s, size='19px/25px'): return f'<p style="font: 700 {size} Roboto, sans-serif;">{s}</p>'

S0 = [50, 50, 50, 50]
RULE1 = '<b>СМЕНА 1 · {}</b>Прилагать смету к каждому расходу.'
HINTS = '''<div class="hint" style="left: 22px;">Дождаться сметы<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; left: -12px; top: 12px;"><path d="M14 0L0 9l14 3z" fill="#CDBFA8"/></svg></div>
<div class="hint" style="right: 22px;">Выдать премию<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; right: -12px; top: 12px;"><path d="M0 0l14 9L0 12z" fill="#CDBFA8"/></svg></div>
'''
out = []
def put(n, s, t): save(n, s, t); out.append((n, t))

# W1 · реплика, говорящий на карте → хвостик вниз
s = H('W1 · Реплика: говорящий в кадре', DAY, 'ЗАМЕСТИТЕЛЬ', 80, None, 0, RULE1.format('1/6'), scales(S0))
s += win(txt('Докладываю: сметы нет. Старшины внесли премию в домашние счета. Кошель для тебя уже на ордере, заместитель.') + '\n    ' + ask('Проведёшь премию без сметы?'), 'paper', 'down')
s += DECK + card('army', 'bravus', 'Центурион', 'Бравус') + HINTS + desk_dep('doc', 'ордер старшин')
put('R13-W1-Replika.dc.html', s, 'W1 · Реплика: говорящий на карте — хвостик вниз')

# W2 · исход: говорит тот, чья карта ушла из кадра → хвостик сбоку (с его стороны)
s = H('W2 · Реплика из-за кадра', DAY, 'ЗАМЕСТИТЕЛЬ', 0, 'ЗА ХОД −65', 1, RULE1.format('2/6'), scales([50, 50, 65, 70], glow=(2, 3)))
s += win(meta('КАЗНАЧЕЙ НУМЕРИЙ') + '\n    ' + txt('К оплате — сухой склад. Новые цены можно ждать без дождя.', '700 19px/26px', '#2A221C'), 'paper', 'left')
s += DECK + card('treas', 'numeriy', 'Казначей', 'Нумерий', 'translate(-190px, 26px) rotate(-14deg)') + desk_dep('sack', 'мокрый мешок')
put('R13-W2-IzZaKadra.dc.html', s, 'W2 · Исход: говорящий ушёл из кадра — хвостик сбоку')

# W3 · журнал: никто не говорит → бумага, без хвостика
LET = '''<div style="position: absolute; inset: 14px; border: 1px solid rgba(42,34,28,.22); border-radius: 12px;"></div>
    <span class="seal" style="position: absolute; left: 26px; top: 26px;">P</span>
    <span style="position: absolute; left: 26px; right: 26px; top: 74px; font: italic 400 13px/18px Roboto, sans-serif; color: #4A3F35;">Сбор за масло забери сегодня. На просьбе об отсрочке три печати…</span>'''
s = H('W3 · Журнал: без говорящего', DAY, 'ЗАМЕСТИТЕЛЬ', -25, 'ЗА ХОД −35', 2, RULE1.format('6/6'), scales([65, 65, 70, 80], glow=(1, 2, 3)))
s += win(meta('ЖУРНАЛ') + '\n    ' + txt('Отсрочка предоставлена под личное поручительство.', '500 18px/26px', '#2A221C'), 'doc')
s += DECK + '''  <div class="card" style="background: #EFE4CF; color: #2A221C; transform: translate(190px, 26px) rotate(14deg); transform-origin: 50% 140%;">
    ''' + LET + '''
    <div class="plate"><span style="font: 900 19px/21px Roboto, sans-serif; text-transform: uppercase;">Письмо префекта</span><span style="font: 500 13px/16px Roboto, sans-serif; color: #6B5E50;">Пилат</span></div>
  </div>
''' + desk_dep('doc', 'три печати')
put('R13-W3-Zhurnal.dc.html', s, 'W3 · Журнал: никто не говорит — бумага, без хвостика')

# W4 · приказ в окне: агенты перетаскиваются со стола в гнёзда окна
m1b = open('R6-M1b-List2.dc.html', encoding='utf-8').read()
gauge = re.search(r'<span title="Настрой отряда".*?</span>(?=\n)', m1b).group(0)
timer = re.search(r'<svg width="22" height="22" viewBox="0 0 22 22".*?</svg>', m1b, re.S).group(0)
CELLS = ('<div class="slot5"><div class="dcard"><span class="ini" style="font-size: 30px; top: 6px;">Ф</span><b style="font-size: 10px;">Фабий</b></div></div>'
         '<div class="slot5" style="border: 1.5px dashed #8E7F6B;"><span class="slotpit"></span><div class="dcard grow"><span class="ini" style="font-size: 30px; top: 6px;">Ф</span><b style="font-size: 10px;">Феликс</b></div><span class="drop" aria-hidden="true">Ф</span></div>'
         + ''.join('<div class="slot5" style="background: rgba(42,34,28,.06); color: #A0927E; display: flex; align-items: center; justify-content: center;" aria-label="Гнездо закрыто"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></div>' for _ in range(2)))
body = f'''<div style="display: flex; align-items: center; gap: 8px;">{meta('ПРИКАЗ А · ПО ПРОСЬБЕ КАМЕНЩИКА').replace('class="meta"', 'class="meta" style="flex: 1;"')}{gauge}</div>
    <p style="font: 900 19px/22px Roboto, sans-serif;">Приказ о розыске подрядчика</p>
    <div style="display: flex; align-items: center; gap: 7px; font: 500 12px Roboto, sans-serif; color: #4A3F35;">{timer} Миссия истекает через <b style="font: 700 12px 'JetBrains Mono', monospace; color: #2A221C;">0:42</b></div>
    <div style="display: flex; justify-content: space-between;">{CELLS}</div>
    <div style="display: flex; gap: 8px; margin-top: auto;"><button class="wbtn" style="background: rgba(42,34,28,.1); color: #2A221C; padding: 0 16px;">Отложить</button><button class="wbtn" style="flex: 1; background: #241C17; color: #F4E6C6;">Отправить</button></div>'''
desk = m1b[m1b.index('  <!-- Стол: свободные агенты'):m1b.rindex('</div>\n</x-dc>')]
s = H('W4 · Приказ в окне', DAY, 'ЗАМЕСТИТЕЛЬ', -20, None, 1, RULE1.format('3/6'), scales([55, 60, 65, 70]))
s += win(body, 'paper', None, mid=False) + DECK + card('people', 'narod', 'Старший каменщик', '') + desk
put('R13-W4-Prikaz.dc.html', s, 'W4 · Приказ в окне: гнёзда и кнопки внутри, агенты со стола')

# W5 · дом: голос героя (его нет в кадре) → «Свеча», хвостик сбоку
LAMP = '''<span class="flame" style="top: 40px; left: 64px;"></span>
    <div style="position: absolute; left: 52px; top: 70px; width: 42px; height: 22px; border-radius: 50% 50% 40% 40%; background: linear-gradient(180deg,#B48A55,#7A5A33); box-shadow: 0 10px 18px rgba(0,0,0,.5);"></div>
    <div style="position: absolute; left: 112px; top: 54px; width: 104px; height: 120px; background: #EFE4CF; border-radius: 3px; transform: rotate(5deg); box-shadow: 0 10px 20px rgba(0,0,0,.5); padding: 12px; box-sizing: border-box;"><span class="meta" style="font-size: 8px;">ЛЕКАРСКАЯ<br>ЗАПИСКА</span><div style="margin-top: 10px; height: 2px; background: rgba(42,34,28,.25); box-shadow: 0 9px 0 rgba(42,34,28,.2), 0 18px 0 rgba(42,34,28,.2), 0 27px 0 rgba(42,34,28,.2);"></div></div>'''
HOME = lambda: card('night', None, 'Дом', '', '', LAMP).replace('font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;">Дом', "font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #CDBFA8;\">ДОМ · ЗАСТАВА ПОД ИЕРИХОНОМ")
T = ['Я уже знаю цену лекаря. Сколько надежды я отдам за слова с чужой дороги?', 'Я не знаю, где Он. К кому мне идти за вестью?', 'Я сначала отложу на хлеб и лекаря. Утром смогу подумать о дороге.']
HS = ('МЫТАРЬ · ДОМ', 34, 'ЛЕЧЕНИЕ ✓', 4, '<b>ДОМ 2</b>После перевода на заставу', scales([50, 50, 50, 60]))
s = H('W5 · Дом: голос героя', EVE, *HS)
s += win(ital('Я отвёз семью к заставе под Иерихоном. Чашки завернул в свой дорожный плащ.') + '\n    ' + ital('Я разложил у лампы лекарскую записку и месячный счёт.'), 'candle', 'right')
s += DECK + HOME() + desk_poor('doc', 'месячный счёт')
put('R13-W5-Dom.dc.html', s, 'W5 · Дом: говорит герой (его нет в кадре) — «Свеча», хвостик сбоку')

# W6 · мысль: выбор внутри окна
s = H('W6 · Дом: выбор мысли в окне', EVE, *HS)
s += win(meta('О ЧЁМ ВЫ ДУМАЕТЕ') + '\n    ' + '\n    '.join(f'<button class="opt{" on" if i == 2 else ""}" role="radio" aria-checked="{"true" if i == 2 else "false"}">{t}</button>' for i, t in enumerate(T)), 'candle', 'right')
s += DECK + HOME() + desk_poor('doc', 'месячный счёт')
put('R13-W6-Mysl.dc.html', s, 'W6 · Дом: три мысли внутри окна')

# W7 · концовка: длинный текст прокручивается — ползунок и стрелка
FOLDER = '''<span class="flame" style="top: 22px; left: 186px;"></span>
    <div style="position: absolute; left: 30px; top: 40px; width: 186px; height: 128px; border-radius: 4px 10px 10px 10px; background: linear-gradient(180deg,#D8C39A,#BFA77C); box-shadow: 0 18px 30px rgba(0,0,0,.6); transform: rotate(-3deg);"><div style="position: absolute; left: 0; top: -12px; width: 76px; height: 14px; border-radius: 6px 6px 0 0; background: #CDB78E;"></div><div style="position: absolute; left: 16px; right: 16px; top: 34px; padding: 10px; background: #F4ECDC; border-radius: 3px; font: 900 20px/22px Roboto, sans-serif; text-transform: uppercase; text-align: center; color: #2A221C;">Иисус</div></div>'''
ES = ('МЫТАРЬ', 3, 'ЛЕЧЕНИЕ ✕', 14, '<b>КОНЦОВКА · 19 РЕШЕНИЙ</b>Застава у иорданской переправы', scales([35, 60, 60, 40]))
s = H('W7 · Концовка: прокрутка', EVE, *ES)
s += win(meta('ДЕЛО С ИМЕНЕМ') + '\n    ' + '\n    '.join(ital(x) for x in [
    'Я услышал имя Иисуса от путников из Иерусалима. Они передали, как исцелённый назвал Его после встречи в Храме.',
    'Я вписал имя на свободный лист книги сборов.',
    'Я подвинул лекарскую записку ближе к лампе. На обложке дела теперь есть имя.',
    'Я подержал чашку у лампы. Дочери стало хуже.']), 'candle', 'right', more=True)
s += DECK + card('night', None, 'Дело с именем', 'Иисус · запись Д14', '', FOLDER) + desk_poor('book', 'книга сборов')
put('R13-W7-Prokrutka.dc.html', s, 'W7 · Концовка: текст длиннее окна — ползунок и стрелка')

# W8 · итог концовки: кнопки внутри окна, без хвостика
s = H('W8 · Итог: кнопки в окне', EVE, *ES)
s += win(meta('МЫТАРЬ · ЗАСТАВА У ИОРДАНСКОЙ ПЕРЕПРАВЫ') + '\n    ' + '<p style="font: 900 26px/28px Roboto, sans-serif; text-transform: uppercase;">Дело с именем</p>\n    '
         + txt('Решений 19 · записей в деле 14', '400 13px/18px', '#6B5E50')
         + '\n    <button class="wbtn" style="background: #241C17; color: #F4E6C6; margin-top: 6px;">Читать Ин 5</button>\n    <div style="display: flex; gap: 8px;"><button class="wbtn" style="flex: 1; background: rgba(42,34,28,.1); color: #2A221C; font-weight: 500;">Открыть дело</button><button class="wbtn" style="flex: 1; background: rgba(42,34,28,.1); color: #2A221C; font-weight: 500;">Сыграть заново</button></div>', 'paper')
s += DECK + card('night', None, 'Дело с именем', 'Иисус · запись Д14', '', FOLDER) + desk_poor('book', 'книга сборов')
put('R13-W8-Itog.dc.html', s, 'W8 · Итог: кнопки внутри окна, без хвостика')

d = json.load(open('canvas.json', encoding='utf-8'))
for i, (n, t) in enumerate(out):
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * (i % 4), 'y': 15820 + 1110 * (i // 4), 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
    else:
        d['boards'][n]['title'] = t
d['notes']['r13'] = {'x': 0, 'y': 15570, 'text': 'Единое окно: одно место и размер для всего · хвостик вниз / сбоку / нет · длинное — прокрутка · карты непрозрачные', 'kind': 'title1', 'maxW': 1800}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('canvas ok', len(out))
