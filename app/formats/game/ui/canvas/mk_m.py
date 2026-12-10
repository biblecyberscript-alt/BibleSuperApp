import os, re, json
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/project')
k1 = open('R5-K1-Tyanut.dc.html', encoding='utf-8').read()
head = k1[:k1.index('  <!-- Его реплика')]
tail = '</div>\n</x-dc>' + k1.split('</div>\n</x-dc>', 1)[1]
# шкалы: затронута только Армия (−5 при отправке)
head = head.replace('<div class="sc" data-scale="Храм"><span class="dot" style="background: #F6EFE3;"></span>', '<div class="sc" data-scale="Храм"><span class="dot"></span>')
head = head.replace('ХОД 15 / 15', 'ХОД 6 / 15').replace('Дело <b>7</b>', 'Дело <b>2</b>').replace('Задачи <b>1/2</b>', 'Задачи <b>0/2</b>').replace('aria-label="Дело: 7 из 14 записей"', 'aria-label="Дело: 2 из 14 записей"').replace('aria-label="Задачи: выполнено 1 из 2"', 'aria-label="Задачи: выполнено 0 из 2"')
EXTRA_CSS = '''.slot{position:relative;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;text-align:center}
.slot.open{border:1.5px dashed #8E7F6B}
.slot.lock{background:rgba(42,34,28,.06);color:#A0927E}
.slot .coin{width:40px;height:40px;font-size:14px}
.pv{font:700 10px/12px 'JetBrains Mono',monospace}
.btn{height:48px;padding:0 22px;border:0;border-radius:999px;background:#F4E6C6;color:#19252A;font:700 16px Roboto,sans-serif;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.ghost{height:44px;padding:0 16px;border:0;border-radius:999px;background:rgba(239,230,216,.1);color:#EFE6D8;font:500 14px Roboto,sans-serif;cursor:pointer}
'''
head = head.replace('</style>', EXTRA_CSS + '</style>')
LOCK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
def coin(l, extra=''): return f'<span class="coin"{extra}>{l}</span>'
def desk(avail_note=True):
    return '''  <!-- Стол: свободные агенты перетаскиваются в гнёзда приказа -->
  <div class="desk" style="height: 136px;"></div>
  <div style="position: absolute; left: 0; right: 0; bottom: 14px; display: flex; flex-direction: column; align-items: center; gap: 8px;">
    <span style="font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #B3A48D;">ПЕРЕТАЩИТЕ АГЕНТА В ГНЕЗДО</span>
    <div style="display: flex; gap: 18px;">
      <button class="tok" aria-label="Прискус, рейтинг 290, работает один: в группе половина"><span class="coin">П</span><span class="tn">Прискус</span><span class="ts">★ 290</span></button>
      <button class="tok" aria-label="Фабий в приказе"><span class="coin" style="background: transparent; box-shadow: none; border: 1.5px dashed #6E604F; color: #6E604F;">Ф</span><span class="tn" style="color: #8E7F6B;">Фабий</span><span class="ts" style="color: #8E7F6B; font-weight: 400;">в приказе</span></button>
      <button class="tok" aria-label="Парвус, рейтинг 160, особая ставка: минус 5 казны"><span class="coin">П</span><span class="tn">Парвус</span><span class="ts">★ 160</span></button>
      <button class="tok" aria-label="Феликс в приказе"><span class="coin" style="background: transparent; border: 1.5px dashed #6E604F; box-shadow: none; color: #6E604F;">Ф</span><span class="tn" style="color: #8E7F6B;">Феликс</span><span class="ts" style="color: #8E7F6B; font-weight: 400;">в приказе</span></button>
    </div>
  </div>
'''
def bar(w=330):
    # шкала 0..400: провал <120, частичный 120–199, полный ≥200; сумма 350
    s = w / 400
    return f'''<div style="position: relative; height: 34px;">
      <div style="position: absolute; left: 0; right: 0; top: 6px; height: 10px; border-radius: 5px; overflow: hidden; display: flex;">
        <span style="width: {120*s}px; background: #D9C9B0;"></span><span style="width: {80*s}px; background: #C9B48F;"></span><span style="flex: 1; background: #B9D08A;"></span>
      </div>
      <div style="position: absolute; left: 0; top: 6px; width: {350*s}px; height: 10px; border-radius: 5px; background: #2A221C;"></div>
      <span style="position: absolute; left: {120*s-1}px; top: 2px; width: 2px; height: 18px; background: #2A221C;"></span>
      <span style="position: absolute; left: {200*s-1}px; top: 2px; width: 2px; height: 18px; background: #2A221C;"></span>
      <span style="position: absolute; left: 0; top: 21px; font: 400 9px 'JetBrains Mono', monospace; color: #6B5E50;">ПРОВАЛ</span>
      <span style="position: absolute; left: {120*s+4}px; top: 21px; font: 400 9px 'JetBrains Mono', monospace; color: #6B5E50;">ЧАСТ. 120</span>
      <span style="position: absolute; left: {200*s+4}px; top: 21px; font: 700 9px 'JetBrains Mono', monospace; color: #2A221C;">ПОЛНЫЙ 200</span>
    </div>'''

STARS = '<span style="font: 700 13px \'JetBrains Mono\', monospace; color: #8A6A10;" aria-label="Сложность 2 звезды">★★</span>'
# ---------- M1 Лист на столе ----------
slots_m1 = ''.join([
 f'<div class="slot" style="background: #E6DCCB; padding: 8px 4px;">{coin("Ф")}<span style="font: 700 12px Roboto, sans-serif;">Фабий</span><span class="pv" style="color: #2A221C;">180 <span style="color: #2F5A43;">+30</span> = 210</span><span style="font: 400 9px \'JetBrains Mono\', monospace; color: #6B5E50;">ОПИСЬ ×2</span></div>',
 f'<div class="slot" style="background: #E6DCCB; padding: 8px 4px;">{coin("Ф")}<span style="font: 700 12px Roboto, sans-serif;">Феликс</span><span class="pv" style="color: #2A221C;">40 <span style="color: #2F5A43;">+100</span> = 140</span><span style="font: 400 9px \'JetBrains Mono\', monospace; color: #6B5E50;">НАБЛЮДАТЕЛЬ</span></div>',
] + [f'<div class="slot lock" aria-label="Гнездо закрыто">{LOCK}</div>'] * 4)
m1 = head + f'''  <!-- Лист приказа на месте облачка и карты -->
  <section aria-label="Приказ: собрать показания" style="position: absolute; left: 16px; right: 16px; top: 128px; height: 506px; box-sizing: border-box; padding: 16px 16px 14px; border-radius: 18px; background: #F1E9DC; color: #2A221C; box-shadow: 0 16px 36px rgba(0,0,0,.4); display: flex; flex-direction: column; gap: 12px;">
    <div style="display: flex; align-items: baseline; gap: 8px;"><span style="font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #7A6B5A; flex: 1;">ПРИКАЗ · МИССИЯ А · ОТЧЁТ ЧЕРЕЗ ХОД</span>{STARS}</div>
    <h2 style="margin: 0; font: 900 24px/26px Roboto, sans-serif;">Собрать показания</h2>
    <div style="display: flex; align-items: baseline; gap: 8px;"><span style="font: 900 40px/40px Roboto, sans-serif;">350</span><span style="font: 500 14px Roboto, sans-serif; color: #4A3F35;">из 200 нужных</span><span style="margin-left: auto; padding: 5px 10px; border-radius: 999px; background: #2F5A43; color: #F1E9DC; font: 700 12px Roboto, sans-serif;">Полный отчёт</span></div>
    {bar(326)}
    <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-auto-rows: 118px; gap: 8px;">{slots_m1}</div>
    <span style="font: 400 11px/14px Roboto, sans-serif; color: #6B5E50;">При отправке: Армия −5. Агенты заняты до отчёта.</span>
  </section>

  <div style="position: absolute; left: 16px; right: 16px; top: 646px; display: flex; gap: 10px;">
    <button class="ghost">Отложить</button>
    <button class="btn" style="flex: 1;">Отправить</button>
  </div>

''' + desk() + tail
m1 = re.sub(r'<title>.*?</title>', '<title>M1 · Лист на столе</title>', m1)
open('R6-M1-List.dc.html', 'w', encoding='utf-8').write(m1)

# ---------- M2 Карта приказа: та же зона карты, ответ героя «Отправить» ----------
sock = lambda inner, st: f'<div class="slot" style="{st}">{inner}</div>'
slots_m2 = ''.join([
 sock(coin('Ф') + '<span class="pv" style="color: #F6EFE3;">210</span>', 'background: rgba(0,0,0,.25); box-shadow: inset 0 2px 6px rgba(0,0,0,.5);'),
 sock(coin('Ф') + '<span class="pv" style="color: #F6EFE3;">140</span>', 'background: rgba(0,0,0,.25); box-shadow: inset 0 2px 6px rgba(0,0,0,.5);'),
] + [sock(LOCK, 'background: rgba(0,0,0,.18); color: rgba(246,239,227,.35);')] * 4)
m2 = head + f'''  <!-- Облачко: условие приказа и сила отряда -->
  <div class="say" style="gap: 10px;">
    <div style="display: flex; align-items: baseline; gap: 8px;"><span style="font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #7A6B5A; flex: 1;">ПРИКАЗ · МИССИЯ А</span>{STARS}</div>
    <p style="font: 900 22px/24px Roboto, sans-serif; color: #2A221C;">Собрать показания</p>
    <div style="display: flex; align-items: baseline; gap: 8px;"><span style="font: 900 34px/34px Roboto, sans-serif; color: #2A221C;">350</span><span style="font: 500 13px Roboto, sans-serif; color: #4A3F35;">/ 200 · полный отчёт</span></div>
    {bar(326)}
    <p style="font: 400 12px/16px Roboto, sans-serif; color: #6B5E50;">Фабий: опись в двух экземплярах +30. Феликс: наблюдатель +100.</p>
  </div>

  <!-- Колода и карта приказа: та же зона, что у карты персонажа -->
  <div class="back" style="transform: translate(-3px, 10px) rotate(-3deg);"><i></i></div>
  <div class="card" style="background: radial-gradient(ellipse 80% 60% at 50% 35%, #8A3F35 0%, #5C2620 60%, #3A1612 100%); padding: 16px; box-sizing: border-box; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: repeat(2, minmax(0, 1fr)); gap: 10px;">{slots_m2}</div>

  <!-- Подтверждение — ответ героя на карте приказа -->
  <button aria-label="Отправить отряд" style="position: absolute; right: 22px; top: 396px; border: 0; padding: 0; background: none; cursor: pointer;"><span style="position: relative; display: inline-block; padding: 10px 16px; border-radius: 18px; background: #F4E6C6; color: #19252A; font: 700 17px/20px Roboto, sans-serif; box-shadow: 0 8px 22px rgba(0,0,0,.4), 0 0 20px rgba(244,230,198,.3);">Отправить<svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true" style="position: absolute; right: -14px; top: 18px;"><path d="M0 0l18 12L0 16z" fill="#F4E6C6"/></svg></span></button>
  <button class="ghost" style="position: absolute; left: 22px; top: 398px; height: 40px; background: #2A211B;">Отложить</button>

''' + desk() + tail
m2 = re.sub(r'<title>.*?</title>', '<title>M2 · Карта приказа</title>', m2)
open('R6-M2-Karta.dc.html', 'w', encoding='utf-8').write(m2)

# ---------- M3 Отряд на столе: гнёзда — выемки на кромке стола, сверху весы силы ----------
m3 = head + f'''  <!-- Облачко приказа: что и зачем -->
  <div class="say" style="height: 200px;">
    <div style="display: flex; align-items: baseline; gap: 8px;"><span style="font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #7A6B5A; flex: 1;">ЦЕНТУРИОН БРАВУС · ПРИКАЗ</span>{STARS}</div>
    <p style="font: 900 22px/24px Roboto, sans-serif; color: #2A221C;">Собрать показания в Иерусалиме</p>
    <p style="font: 400 13px/18px Roboto, sans-serif;">Двое — и отчёт будет к следующему ходу. Чем сильнее отряд, тем полнее показания.</p>
  </div>

  <!-- Весы силы отряда: крупно, на стене -->
  <div style="position: absolute; left: 20px; right: 20px; top: 352px; display: flex; flex-direction: column; gap: 10px;">
    <div style="display: flex; align-items: baseline; gap: 10px;"><span style="font: 900 52px/52px Roboto, sans-serif; color: #F6EFE3;">350</span><span style="font: 500 14px Roboto, sans-serif; color: #B3A48D;">сила отряда</span><span style="margin-left: auto; padding: 6px 12px; border-radius: 999px; background: #8FCBA3; color: #17110D; font: 700 13px Roboto, sans-serif;">Полный отчёт</span></div>
    <div style="position: relative; height: 40px;">
      <div style="position: absolute; left: 0; right: 0; top: 8px; height: 14px; border-radius: 7px; overflow: hidden; display: flex;"><span style="width: 105px; background: rgba(238,142,128,.35);"></span><span style="width: 70px; background: rgba(232,193,90,.35);"></span><span style="flex: 1; background: rgba(143,203,163,.35);"></span></div>
      <div style="position: absolute; left: 0; top: 8px; width: 306px; height: 14px; border-radius: 7px; background: linear-gradient(90deg, #EE8E80, #E8C15A 50%, #8FCBA3);"></div>
      <span style="position: absolute; left: 104px; top: 2px; width: 2px; height: 26px; background: #EFE6D8;"></span><span style="position: absolute; left: 174px; top: 2px; width: 2px; height: 26px; background: #EFE6D8;"></span>
      <span style="position: absolute; left: 0; top: 28px; font: 400 9px 'JetBrains Mono', monospace; color: #B3A48D;">ПРОВАЛ</span><span style="position: absolute; left: 108px; top: 28px; font: 400 9px 'JetBrains Mono', monospace; color: #B3A48D;">ЧАСТИЧНЫЙ</span><span style="position: absolute; left: 178px; top: 28px; font: 700 9px 'JetBrains Mono', monospace; color: #EFE6D8;">ПОЛНЫЙ · 200</span>
    </div>
  </div>

  <!-- Гнёзда отряда на кромке стола: 2 открыто, 4 закрыто -->
  <div style="position: absolute; left: 16px; right: 16px; top: 470px; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px;">
    <div class="slot" style="height: 96px; background: #2C1F17; box-shadow: inset 0 3px 8px rgba(0,0,0,.6);">{coin('Ф')}<span class="pv" style="color: #EFE6D8;">210</span><span style="font: 400 8px 'JetBrains Mono', monospace; color: #8FCBA3;">+30</span></div>
    <div class="slot" style="height: 96px; background: #2C1F17; box-shadow: inset 0 3px 8px rgba(0,0,0,.6);">{coin('Ф')}<span class="pv" style="color: #EFE6D8;">140</span><span style="font: 400 8px 'JetBrains Mono', monospace; color: #8FCBA3;">+100</span></div>
    {''.join(['<div class="slot" style="height: 96px; background: rgba(44,31,23,.55); color: #6E604F;" aria-label="Гнездо закрыто">' + LOCK + '</div>'] * 4)}
  </div>
  <span style="position: absolute; left: 16px; right: 16px; top: 576px; font: 400 11px/14px Roboto, sans-serif; color: #B3A48D;">При отправке: Армия −5. Фабий и Феликс заняты до отчёта.</span>

  <div style="position: absolute; left: 16px; right: 16px; top: 620px; display: flex; gap: 10px;">
    <button class="ghost">Отложить</button>
    <button class="btn" style="flex: 1;">Отправить отряд</button>
  </div>

''' + desk() + tail
m3 = m3.replace('.say{position:absolute;left:16px;right:16px;top:128px;height:246px;', '.say{position:absolute;left:16px;right:16px;top:128px;height:246px;')
m3 = re.sub(r'<title>.*?</title>', '<title>M3 · Отряд на столе</title>', m3)
open('R6-M3-Otryad.dc.html', 'w', encoding='utf-8').write(m3)

# canvas index
src = '../../artifact-files/c75af8ac-7020-4822-8f9e-eae1db709636/project/canvas.json'
d = json.load(open('canvas.json', encoding='utf-8'))
for i, (n, t) in enumerate([('R6-M1-List.dc.html', 'M1 · Лист на столе (иерархия)'), ('R6-M2-Karta.dc.html', 'M2 · Карта приказа (сигнатура)'), ('R6-M3-Otryad.dc.html', 'M3 · Отряд на столе (крафт)')]):
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * i, 'y': 6070, 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
d['notes']['r6'] = {'x': 0, 'y': 5820, 'text': 'Раунд 5 · G5 «Лист приказа» · миссия А, Фабий + Феликс = 350 из 200', 'kind': 'title1', 'maxW': 1330}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('ok')
