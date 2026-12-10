import os, re, json
# Правило колоды: колода и стол — постоянные; концовка, финал, вечер — карты в зоне колоды.
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/project')
f3 = open('R8-F3-Kadr.dc.html', encoding='utf-8').read()
k1 = open('R5-K1-Tyanut.dc.html', encoding='utf-8').read()
HEAD = f3[:f3.index('  <!-- Титр финала -->')]
TAIL = '</div>\n</x-dc>' + f3.split('</div>\n</x-dc>', 1)[1]
DESK = k1[k1.index('  <!-- Стол с жетонами агентов -->'):k1.index('</div>\n</x-dc>')]
DECK = '''  <!-- Колода: всегда на своём месте -->
  <div class="back" style="transform: translate(-3px, 10px) rotate(-3deg);"><i></i></div>
  <div class="back" style="transform: translate(2px, 5px) rotate(2deg);"><i></i></div>
'''
CSS = '''.btn{height:48px;padding:0 22px;border:0;border-radius:999px;background:#F4E6C6;color:#19252A;font:700 16px Roboto,sans-serif;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 0 20px rgba(244,230,198,.25)}
@keyframes outblink{0%,100%{opacity:1;filter:drop-shadow(0 0 8px rgba(232,193,90,.95))}50%{opacity:.3;filter:none}}
.sc.out{animation:outblink 1.1s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){.sc.out{animation:none;filter:drop-shadow(0 0 8px rgba(232,193,90,.95))}}
.meta{font:400 9px/12px 'JetBrains Mono',monospace;letter-spacing:.14em;color:#7A6B5A}
.dk{position:absolute;left:0;right:0;bottom:0;height:150px;background:linear-gradient(180deg,#5A4130 0,#4A3426 3px,#3B2A1F 40%,#2C1F17 100%);box-shadow:0 -10px 30px rgba(0,0,0,.45)}
'''
DAY = 'radial-gradient(ellipse 70% 45% at 50% 30%, rgba(255,190,110,.12) 0%, rgba(255,190,110,0) 70%), radial-gradient(ellipse 120% 80% at 50% 20%, #3A2F28 0%, #241C17 60%, #17110D 100%)'
EVE = 'radial-gradient(ellipse 60% 35% at 50% 62%, rgba(255,170,90,.22) 0%, rgba(255,170,90,0) 70%), radial-gradient(ellipse 120% 80% at 50% 30%, #2A221D 0%, #1A1410 60%, #0F0B08 100%)'
BRAV = '/_blob/58a8fbd51e24465055c458942712d5ff'
PI = '/_blob/40fee2b3461e3ca6fc03fdae3e02cc76'
BAG = '<path d="M9 4h6l-2 3h-2zM7.5 9C5 12 4.5 15.5 5.5 18c.8 2 3 3 6.5 3s5.7-1 6.5-3c1-2.5.5-6-2-9z"/>'
def title(s, t): return re.sub(r'<title>.*?</title>', f'<title>{t}</title>', s)
def tail_tick(s):  # хвостик облачка вниз, к колоде
    return s + '<svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true" style="position: absolute; left: 50%; bottom: -13px; margin-left: -13px;"><path d="M0 0h26L13 14z" fill="#F1E9DC"/></svg>'

head = HEAD.replace('</style>', CSS + '</style>')
# Концовка: день, ход 7; Казна вышла за предел — значок мигает, числа нет (предел — и 0, и 100)
end = head.replace(EVE, DAY).replace('ФИНАЛ АКТА I', 'ХОД 7 / 15').replace('Задачи <b>2/2</b>', 'Задачи <b>0/2</b>').replace('Дело <b>9</b>', 'Дело <b>3</b>')
end = end.replace('<div class="fill" style="height: 35%;">', '<div class="fill" style="height: 0%;">')
end = end.replace('<div class="sc" data-scale="Казна">', '<div class="sc out" data-scale="Казна" aria-label="Казна вне предела">')
assert 'sc out' in end and DAY in end

TEXT = 'Гарнизон ждёт жалованья. Бравус принёс пустой мешок и письменное приглашение на ревизию.'
SAY_END = '''  <div class="say">
    <span class="meta">СЛУЖБА ОКОНЧЕНА · РЕШЕНИЙ 7 / 15</span>
    <p style="font: 700 19px/26px Roboto, sans-serif;">''' + TEXT + '''</p>
    ''' + tail_tick('') + '''
  </div>
'''
BUT_END = '''  <!-- Стол остаётся; вместо жетонов — действия -->
  <div class="dk"></div>
  <div style="position: absolute; left: 16px; right: 16px; bottom: 18px; display: flex; flex-direction: column; gap: 8px;">
    <button class="btn" style="width: 100%;">Сыграть заново</button>
    <div style="display: flex; gap: 8px;"><button class="sec" style="flex: 1;">Открыть дело · 3</button><button class="sec" style="flex: 1;">Читать Ин 2</button></div>
  </div>
'''
CARD_ARMY = 'radial-gradient(ellipse 80% 60% at 50% 35%, #8A3F35 0%, #5C2620 60%, #3A1612 100%)'
CARD_TREAS = 'radial-gradient(ellipse 80% 60% at 50% 40%, #9A7A2E 0%, #6A511C 60%, #3F2F10 100%)'

# Y1 — карта виновника: Бравус с пустым мешком
y1 = end + SAY_END + DECK + f'''  <div class="card" style="background: {CARD_ARMY};">
    <img src="{BRAV}" alt="Центурион Бравус">
    <svg width="64" height="64" viewBox="0 0 24 24" fill="#3A2A12" stroke="#E8C15A" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true" style="position: absolute; left: 18px; top: 92px; transform: rotate(-12deg);">{BAG}</svg>
    <div class="plate" style="background: linear-gradient(180deg, rgba(40,14,11,0) 0%, rgba(40,14,11,.92) 50%);"><span style="font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;">Пустая казна</span><span style="font: 500 13px/16px Roboto, sans-serif; color: #EFC3BB;">Центурион Бравус</span></div>
  </div>
''' + BUT_END + TAIL
open('R11-Y1-Vinovnik.dc.html', 'w', encoding='utf-8').write(title(y1, 'Y1 · Карта виновника'))

# Y2 — карта-документ: на лицевой стороне предписание о отзыве
y2 = end + SAY_END + DECK + '''  <div class="card" style="background: #EFE4CF; color: #2A221C;">
    <div style="position: absolute; inset: 14px; border: 1px solid rgba(42,34,28,.22); border-radius: 12px;"></div>
    <div style="position: absolute; left: 26px; right: 26px; top: 28px; display: flex; align-items: center; gap: 10px;"><span class="seal">P</span><span class="meta" style="flex: 1;">ПРЕДПИСАНИЕ<br>КАНЦЕЛЯРИИ ПРЕФЕКТА</span></div>
    <span style="position: absolute; left: 26px; right: 26px; top: 82px; font: 900 22px/24px Roboto, sans-serif; text-transform: uppercase;">Отозвать<br>заместителя</span>
    <span style="position: absolute; left: 26px; right: 26px; top: 140px; font: italic 400 13px/18px Roboto, sans-serif; color: #4A3F35;">Явиться в Кесарию с отчётом о казне гарнизона.</span>
    <div style="position: absolute; right: 24px; bottom: 24px; padding: 5px 9px; border: 2.5px solid #8C3A30; border-radius: 4px; color: #8C3A30; font: 700 12px 'JetBrains Mono', monospace; letter-spacing: .1em; transform: rotate(-7deg);">ОТОЗВАН</div>
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#8A6A10" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" style="position: absolute; left: 26px; bottom: 24px;">''' + BAG + '''</svg>
  </div>
''' + BUT_END + TAIL
open('R11-Y2-Dokument.dc.html', 'w', encoding='utf-8').write(title(y2, 'Y2 · Карта-документ'))

# Y3 — карта-символ: цвет направления причины и знак шкалы
y3 = end + SAY_END + DECK + f'''  <div class="card" style="background: {CARD_TREAS};">
    <div style="position: absolute; left: 0; right: 0; top: 34px; display: flex; justify-content: center; filter: drop-shadow(0 0 16px rgba(232,193,90,.5));">
      <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="#F6E3A8" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{BAG}</svg>
    </div>
    <div class="plate" style="background: linear-gradient(180deg, rgba(40,28,8,0) 0%, rgba(40,28,8,.9) 50%);"><span style="font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;">Пустая казна</span><span style="font: 500 13px/16px Roboto, sans-serif; color: #F1DDA0;">Казна вышла из равновесия</span></div>
  </div>
''' + BUT_END + TAIL
open('R11-Y3-Simvol.dc.html', 'w', encoding='utf-8').write(title(y3, 'Y3 · Карта-символ'))

# FK — финал акта картой (содержание утверждённого F3)
THOUGHT = 'Знаю, как Его называют. Хочу узнать, зачем Он пришёл.'
fk = head + '''  <div class="say">
    <span class="meta">АКТ I · СЛУХИ · ЗАДАЧИ 2/2 · ДЕЛО 9/14 · РЕШЕНИЙ 15/15</span>
    <p style="font: 900 26px/28px Roboto, sans-serif; text-transform: uppercase;">Дело с именем</p>
    <p style="font: italic 400 16px/23px Roboto, sans-serif; color: #4A3F35;">«''' + THOUGHT + '''»</p>
    ''' + tail_tick('') + '''
  </div>
''' + DECK + '''  <div class="card" style="background: radial-gradient(ellipse 80% 60% at 50% 30%, #6E5E4A 0%, #3F352B 60%, #261F19 100%);">
    <span class="flame" style="top: 20px; left: 116px;"></span>
    <div class="altar" style="top: 46px; left: 60px; width: 130px; height: 74px;"><span style="font-size: 8px; line-height: 11px;">НЕВЕДОМОМУ<br>БОГУ</span></div>
    <div class="folder" style="left: 30px; top: 116px; width: 190px; height: 112px; transform: rotate(2deg);"><div class="lbl" style="top: 22px; font-size: 15px; line-height: 18px; padding: 8px;">Иисус из Назарета</div><span class="no" style="bottom: 10px;">ДЕЛО · 9 ИЗ 14</span></div>
  </div>
  <div class="dk"></div>
  <div style="position: absolute; left: 16px; right: 16px; bottom: 18px; display: flex; flex-direction: column; gap: 8px;">
    <button class="btn" style="width: 100%;">Читать Ин 5</button>
    <div style="display: flex; gap: 8px;"><button class="sec" style="flex: 1;">Открыть дело</button><button class="sec" style="flex: 1;">Сыграть заново</button></div>
  </div>
''' + TAIL
open('R11-FK-Final.dc.html', 'w', encoding='utf-8').write(title(fk, 'FK · Финал картой'))

# EK — вечер картой: жертвенник на лицевой стороне, мысли на столе
e1 = open('R7-E1-Mysli.dc.html', encoding='utf-8').read()
T = re.findall(r'<button class="think[^"]*" role="radio"[^>]*>(.*?)</button>', e1)
DIALOG = re.search(r'<div class="say"[^>]*>\s*(.*?)\s*</div>\n\n', e1, re.S).group(1)
ek = head.replace('ФИНАЛ АКТА I', 'ВЕЧЕР · ХОД 8').replace('Задачи <b>2/2</b>', 'Задачи <b>1/2</b>').replace('Дело <b>9</b>', 'Дело <b>7</b>') + '''  <div class="say" style="gap: 12px;">
    ''' + DIALOG + '''
    ''' + tail_tick('') + '''
  </div>
''' + DECK + '''  <div class="card" style="background: radial-gradient(ellipse 80% 60% at 50% 55%, #6E5E4A 0%, #3F352B 60%, #261F19 100%);">
    <span class="flame" style="top: 44px; left: 116px;"></span>
    <div class="altar" style="top: 74px; left: 35px; width: 180px; height: 110px;"><span>НЕВЕДОМОМУ<br>БОГУ</span></div>
    <div class="plate" style="background: none;"><span class="meta" style="color: #CDBFA8;">О ЧЁМ ВЫ ДУМАЕТЕ</span></div>
  </div>
  <div class="dk"></div>
  <div role="radiogroup" aria-label="Мысль для дневника" style="position: absolute; left: 16px; right: 16px; bottom: 14px; display: flex; flex-direction: column; gap: 8px;">
''' + ''.join(f'    <button class="think{" on" if i == 1 else ""}" role="radio" aria-checked="{"true" if i == 1 else "false"}" style="font-size: 13px; line-height: 17px; padding: 8px 12px;">{t}</button>\n' for i, t in enumerate(T)) + '''  </div>
''' + TAIL
ek = ek.replace('.think::after{', '.think::after{display:none;')
open('R11-EK-Vecher.dc.html', 'w', encoding='utf-8').write(title(ek, 'EK · Вечер картой'))

d = json.load(open('canvas.json', encoding='utf-8'))
for i, (n, t) in enumerate([('R11-Y1-Vinovnik.dc.html', 'Y1 · Концовка: карта виновника'), ('R11-Y2-Dokument.dc.html', 'Y2 · Концовка: карта-документ'), ('R11-Y3-Simvol.dc.html', 'Y3 · Концовка: карта-символ'), ('R11-FK-Final.dc.html', 'FK · Финал картой (F3 по правилу колоды)'), ('R11-EK-Vecher.dc.html', 'EK · Вечер картой (E1 по правилу колоды)')]):
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * i, 'y': 12140, 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
d['notes']['r11'] = {'x': 0, 'y': 11890, 'text': 'Правило колоды: колода и стол всегда на месте, события — карты; шкала вне предела мигает', 'kind': 'title1', 'maxW': 2270}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('ok', len(T))
