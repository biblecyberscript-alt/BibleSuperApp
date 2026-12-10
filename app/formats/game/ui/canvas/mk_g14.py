import os, re, json
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/project')
f3 = open('R8-F3-Kadr.dc.html', encoding='utf-8').read()
head = f3[:f3.index('  <!-- Титр финала -->')]
tail = '</div>\n</x-dc>' + f3.split('</div>\n</x-dc>', 1)[1]
head = head.replace('ФИНАЛ АКТА I', 'ХОД 7 / 15').replace('Задачи <b>2/2</b>', 'Задачи <b>0/2</b>').replace('Дело <b>9</b>', 'Дело <b>3</b>')
# Казна на нуле: значок пуст, свечение, подпись «0»
head = head.replace('<div class="fill" style="height: 35%;">', '<div class="fill" style="height: 0%;">').replace('<div class="sc" data-scale="Казна">', '<div class="sc" data-scale="Казна" style="filter: drop-shadow(0 0 7px rgba(232,193,90,.8));">').replace('<span class="lab" style="color: #E8C15A;">Казна</span>', '<span class="lab" style="color: #E8C15A; font-weight: 700;">Казна · 0</span>')
BRAV = '/_blob/58a8fbd51e24465055c458942712d5ff'
TEXT = 'Гарнизон ждёт жалованья. Бравус принёс пустой мешок и письменное приглашение на ревизию.'
BAG = '<path d="M9 4h6l-2 3h-2zM7.5 9C5 12 4.5 15.5 5.5 18c.8 2 3 3 6.5 3s5.7-1 6.5-3c1-2.5.5-6-2-9z"/>'
REC = ''.join(f'<span style="padding: 5px 9px; border-radius: 9px; background: rgba(239,230,216,.08); font: 500 12px Roboto, sans-serif; color: #EFE6D8;"><b style="font: 700 10px \'JetBrains Mono\', monospace; color: #B3A48D; margin-right: 5px;">{a}</b>{b}</span>' for a, b in [('Ин 1:20', 'Иоанн — не Христос'), ('Ин 2:9', 'Вода стала вином'), ('Ин 2:15', 'Столы опрокинуты')])
BUTTONS = '''  <div style="position: absolute; left: 16px; right: 16px; bottom: 18px; display: flex; flex-direction: column; gap: 8px;">
    <button class="btn" style="width: 100%;">Сыграть заново</button>
    <div style="display: flex; gap: 8px;"><button class="sec" style="flex: 1;">Открыть дело</button><button class="sec" style="flex: 1;">Читать Ин 2</button></div>
  </div>
'''
STATS = '''<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; text-align: center;">
      <div style="padding: 8px 4px; border-radius: 12px; background: rgba(239,230,216,.07);"><b style="display: block; font: 900 20px Roboto, sans-serif; color: #F6EFE3;">7 / 15</b><span style="font: 400 9px 'JetBrains Mono', monospace; letter-spacing: .1em; color: #B3A48D;">РЕШЕНИЙ</span></div>
      <div style="padding: 8px 4px; border-radius: 12px; background: rgba(239,230,216,.07);"><b style="display: block; font: 900 20px Roboto, sans-serif; color: #F6EFE3;">3 / 14</b><span style="font: 400 9px 'JetBrains Mono', monospace; letter-spacing: .1em; color: #B3A48D;">ЗАПИСЕЙ ДЕЛА</span></div>
    </div>'''
def title(s, t): return re.sub(r'<title>.*?</title>', f'<title>{t}</title>', s)

# ---------- X1 Кадр концовки (как финал) ----------
x1 = head + f'''  <div style="position: absolute; left: 0; right: 0; top: 138px; text-align: center; display: flex; flex-direction: column; gap: 6px;">
    <span style="font: 400 10px/12px 'JetBrains Mono', monospace; letter-spacing: .2em; color: #B3A48D;">СЛУЖБА ОКОНЧЕНА</span>
    <span style="font: 900 34px/36px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;">Пустая казна</span>
  </div>
  <div style="position: absolute; left: 0; right: 0; top: 232px; display: flex; justify-content: center; filter: drop-shadow(0 0 18px rgba(232,193,90,.45));">
    <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="#E8C15A" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Казна на нуле">{BAG}</svg>
  </div>
  <p style="position: absolute; left: 28px; right: 28px; top: 380px; margin: 0; text-align: center; font: 400 17px/25px Roboto, sans-serif; color: #EFE6D8;">{TEXT}</p>
  <div style="position: absolute; left: 16px; right: 16px; top: 506px; display: flex; flex-direction: column; gap: 10px;">
    {STATS}
    <div style="display: flex; flex-wrap: wrap; gap: 6px; justify-content: center;">{REC}</div>
  </div>

''' + BUTTONS + tail
open('R10-X1-Kadr.dc.html', 'w', encoding='utf-8').write(title(x1, 'X1 · Кадр концовки'))

# ---------- X2 Последняя карта ----------
x2 = head + f'''  <div class="say" style="height: 200px;">
    <span style="font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #7A6B5A;">СЛУЖБА ОКОНЧЕНА · КАЗНА 0</span>
    <p style="font: 700 18px/25px Roboto, sans-serif; color: #2A221C;">{TEXT}</p>
    <svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true" style="position: absolute; left: 50%; bottom: -13px; margin-left: -13px;"><path d="M0 0h26L13 14z" fill="#F1E9DC"/></svg>
  </div>
  <div class="back" style="transform: translate(-3px, 10px) rotate(-3deg);"><i></i></div>
  <div class="card" style="top: 352px; background: radial-gradient(ellipse 80% 60% at 50% 35%, #8A3F35 0%, #5C2620 60%, #3A1612 100%);">
    <img src="{BRAV}" alt="Центурион Бравус">
    <div class="plate" style="background: linear-gradient(180deg, rgba(40,14,11,0) 0%, rgba(40,14,11,.92) 50%);"><span style="font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;">Центурион</span><span style="font: 500 13px/16px Roboto, sans-serif; color: #EFC3BB;">Бравус</span></div>
  </div>
  <div style="position: absolute; left: 16px; right: 16px; top: 616px;">{STATS}</div>

''' + BUTTONS + tail
open('R10-X2-Karta.dc.html', 'w', encoding='utf-8').write(title(x2, 'X2 · Последняя карта'))

# ---------- X3 Предписание ----------
x3 = head + f'''  <section style="position: absolute; left: 16px; right: 16px; top: 128px; height: 430px; box-sizing: border-box; padding: 18px; border-radius: 12px; background: #EFE4CF; color: #2A221C; box-shadow: 0 16px 36px rgba(0,0,0,.45); display: flex; flex-direction: column; gap: 12px;">
    <div style="display: flex; align-items: center; gap: 10px;"><span class="seal">P</span><span style="flex: 1; font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #7A6B5A;">ПРЕДПИСАНИЕ · КАНЦЕЛЯРИЯ ПРЕФЕКТА</span></div>
    <span style="font: 900 24px/26px Roboto, sans-serif; text-transform: uppercase;">Служба окончена</span>
    <p style="margin: 0; font: italic 400 17px/25px Roboto, sans-serif;">{TEXT}</p>
    <div style="margin-top: auto; display: flex; align-items: center; gap: 10px; padding-top: 12px; border-top: 1px dashed rgba(42,34,28,.3);">
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#8A6A10" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{BAG}</svg>
      <span style="flex: 1; font: 700 12px/16px 'JetBrains Mono', monospace; letter-spacing: .08em; color: #8A6A10;">ПРИЧИНА: КАЗНА 0</span>
      <span style="font: 700 12px/16px 'JetBrains Mono', monospace; color: #4A3F35;">РЕШЕНИЙ 7 / 15</span>
    </div>
    <div style="position: absolute; right: 22px; top: 70px; padding: 6px 10px; border: 2.5px solid #8C3A30; border-radius: 4px; color: #8C3A30; font: 700 13px 'JetBrains Mono', monospace; letter-spacing: .1em; transform: rotate(8deg); opacity: .9;">ОТОЗВАН</div>
  </section>
  <div style="position: absolute; left: 16px; right: 16px; top: 574px; display: flex; flex-direction: column; gap: 8px;">
    <span style="font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #B3A48D;">В ДЕЛЕ 3 ИЗ 14</span>
    <div style="display: flex; flex-wrap: wrap; gap: 6px;">{REC}</div>
  </div>

''' + BUTTONS + tail
open('R10-X3-Predpisanie.dc.html', 'w', encoding='utf-8').write(title(x3, 'X3 · Предписание'))

d = json.load(open('canvas.json', encoding='utf-8'))
d['boards']['R8-F3-Kadr.dc.html']['title'] = 'F3 · Финальный кадр · утверждено'
for i, (n, t) in enumerate([('R10-X1-Kadr.dc.html', 'X1 · Кадр концовки (иерархия)'), ('R10-X2-Karta.dc.html', 'X2 · Последняя карта (сигнатура)'), ('R10-X3-Predpisanie.dc.html', 'X3 · Предписание (крафт)')]):
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * i, 'y': 10926, 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
d['notes']['r10'] = {'x': 0, 'y': 10676, 'text': 'Раунд 5 · G14 Концовка по шкале (пример: Казна 0 на ходе 7)', 'kind': 'title1', 'maxW': 1330}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('ok')
