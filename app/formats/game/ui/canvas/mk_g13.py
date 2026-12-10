import os, re, json
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/project')
e1 = open('R7-E1-Mysli.dc.html', encoding='utf-8').read()
head = e1[:e1.index('  <!-- Разговор у жертвенника')]
tail = '</div>\n</x-dc>' + e1.split('</div>\n</x-dc>', 1)[1]
head = head.replace('ВЕЧЕР · ПОСЛЕ ХОДА 8', 'ФИНАЛ АКТА I').replace('Задачи <b>0/2</b>', 'Задачи <b>2/2</b>').replace('Задачи <b>1/2</b>', 'Задачи <b>2/2</b>').replace('Дело <b>7</b>', 'Дело <b>9</b>')
PI = '/_blob/40fee2b3461e3ca6fc03fdae3e02cc76'
CSS = '''.folder{position:absolute;width:236px;height:168px;border-radius:4px 10px 10px 10px;background:linear-gradient(180deg,#D8C39A,#BFA77C);box-shadow:0 22px 40px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.35);color:#2A221C}
.folder::before{content:"";position:absolute;left:0;top:-14px;width:96px;height:16px;border-radius:6px 6px 0 0;background:#CDB78E}
.folder .lbl{position:absolute;left:18px;right:18px;top:40px;padding:10px 12px;background:#F4ECDC;border-radius:3px;box-shadow:0 1px 0 rgba(0,0,0,.15);font:900 18px/21px Roboto,sans-serif;text-transform:uppercase;text-align:center}
.folder .no{position:absolute;left:18px;bottom:14px;font:400 9px/12px 'JetBrains Mono',monospace;letter-spacing:.14em;color:#5B4B33}
.letter{border-radius:10px;background:#EFE4CF;color:#2A221C;box-shadow:0 14px 30px rgba(0,0,0,.45);padding:14px 16px;position:relative}
.seal{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#8C5DB4,#4E3466);box-shadow:0 2px 4px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font:900 11px Roboto,sans-serif;color:#E9DDF5}
.sec{height:44px;padding:0 14px;border:0;border-radius:999px;background:rgba(239,230,216,.1);color:#EFE6D8;font:500 14px Roboto,sans-serif;cursor:pointer}
'''
head = head.replace('</style>', CSS + '</style>')
LETTER = 'Вернусь к Пасхе. Смета и отчёт о Храме у меня. Для новичка неплохо. Твой рапорт о Сихаре уже читают в Риме. Сохрани копию. Кого ты разыскиваешь для разговора? Покажи поручение. Подлога не нашли. Пришли ещё раз отчёт о том, чего не нашли.'
THOUGHT = 'Знаю, как Его называют. Хочу узнать, зачем Он пришёл.'
BUTTONS = '''  <div style="position: absolute; left: 16px; right: 16px; bottom: 18px; display: flex; flex-direction: column; gap: 8px;">
    <span style="text-align: center; font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #B3A48D;">ПРОДОЛЖЕНИЕ КАМПАНИИ — СКОРО</span>
    <button class="btn" style="width: 100%;">Читать Ин 5</button>
    <div style="display: flex; gap: 8px;"><button class="sec" style="flex: 1;">Открыть дело</button><button class="sec" style="flex: 1;">Сыграть заново</button></div>
  </div>
'''
def title(s, t): return re.sub(r'<title>.*?</title>', f'<title>{t}</title>', s)

# ---------- F1 Папка на столе ----------
f1 = head + f'''  <!-- Писец: последнее донесение и реплика по метке -->
  <div class="say" style="height: 186px; gap: 10px;">
    <div class="mini"><span class="av" style="background: #534A3C;"><img src="{PI}" alt="Писец"></span><p><b>Писец</b>— Ещё донесение: после встречи в Храме исцелённый назвал имя — Иисус. Из Галилеи называли Иисуса из Назарета. Подшиваю всё под одним именем.</p></div>
    <p style="font: 700 16px/22px Roboto, sans-serif; color: #2A221C;">— Имя нашли. Какой у вас следующий вопрос?</p>
  </div>

  <!-- Папка ложится на стол рядом с жертвенником -->
  <span class="flame" style="top: 352px; left: 292px;"></span>
  <div class="altar" style="top: 378px; left: 262px; width: 90px; height: 70px;"><span style="font-size: 7px; line-height: 10px;">НЕВЕДОМОМУ<br>БОГУ</span></div>
  <div class="folder" style="left: 34px; top: 360px; transform: rotate(-4deg);"><div class="lbl">Иисус из Назарета</div><span class="no">ДЕЛО · 9 ИЗ 14 ЗАПИСЕЙ</span></div>

  <!-- Мысль героя -->
  <div class="think on" style="position: absolute; left: 16px; right: 16px; top: 560px; width: auto; cursor: default;">{THOUGHT}</div>

  <!-- Письмо Пилата свёрнуто -->
  <button style="position: absolute; left: 16px; right: 16px; top: 634px; height: 44px; border: 0; border-radius: 12px; background: #EFE4CF; color: #2A221C; display: flex; align-items: center; gap: 10px; padding: 0 12px; cursor: pointer;"><span class="seal" style="width: 26px; height: 26px; font-size: 9px;">P</span><span style="flex: 1; text-align: left; font: 700 14px Roboto, sans-serif;">Письмо Пилата · «Вернусь к Пасхе…»</span><span style="font: 700 14px Roboto, sans-serif;">›</span></button>

''' + BUTTONS + tail
open('R8-F1-Papka.dc.html', 'w', encoding='utf-8').write(title(f1, 'F1 · Папка на столе'))

# ---------- F2 Письмо Пилата ----------
f2 = head + f'''  <!-- Письмо Пилата раскрыто — главный текст финала -->
  <div class="letter" style="position: absolute; left: 16px; right: 16px; top: 128px; height: 300px; box-sizing: border-box; display: flex; flex-direction: column; gap: 10px;">
    <div style="display: flex; align-items: center; gap: 10px;"><span class="seal">P</span><span style="flex: 1; font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #7A6B5A;">ПОНТИЙ ПИЛАТ · ИЗ РИМА</span></div>
    <p style="margin: 0; font: italic 400 16px/24px Roboto, sans-serif;">{LETTER}</p>
  </div>

  <!-- Папка и жертвенник -->
  <span class="flame" style="top: 470px; left: 300px;"></span>
  <div class="altar" style="top: 496px; left: 270px; width: 90px; height: 70px;"><span style="font-size: 7px; line-height: 10px;">НЕВЕДОМОМУ<br>БОГУ</span></div>
  <div class="folder" style="left: 30px; top: 466px; transform: rotate(-3deg) scale(.92);"><div class="lbl">Иисус из Назарета</div><span class="no">ДЕЛО · 9 ИЗ 14</span></div>
  <div style="position: absolute; left: 16px; right: 16px; top: 650px; font: italic 400 14px/20px Roboto, sans-serif; color: #EFE6D8; text-align: center;">«{THOUGHT}»</div>

''' + BUTTONS + tail
open('R8-F2-Pismo.dc.html', 'w', encoding='utf-8').write(title(f2, 'F2 · Письмо Пилата'))

# ---------- F3 Финальный кадр ----------
f3 = head + f'''  <!-- Титр финала -->
  <div style="position: absolute; left: 0; right: 0; top: 138px; text-align: center; display: flex; flex-direction: column; gap: 6px;">
    <span style="font: 400 10px/12px 'JetBrains Mono', monospace; letter-spacing: .2em; color: #B3A48D;">АКТ I · СЛУХИ</span>
    <span style="font: 900 34px/36px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;">Дело с именем</span>
  </div>

  <!-- Композиция: жертвенник и папка в свете огонька -->
  <span class="flame" style="top: 236px; left: 186px; width: 22px; height: 36px;"></span>
  <div class="altar" style="top: 268px; left: 120px; width: 150px; height: 96px;"><span>НЕВЕДОМОМУ<br>БОГУ</span></div>
  <div class="folder" style="left: 77px; top: 352px; transform: rotate(2deg);"><div class="lbl">Иисус из Назарета</div><span class="no">ДЕЛО · 9 ИЗ 14 ЗАПИСЕЙ</span></div>

  <!-- Итоги службы -->
  <div style="position: absolute; left: 16px; right: 16px; top: 556px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; text-align: center;">
    <div style="padding: 8px 4px; border-radius: 12px; background: rgba(239,230,216,.07);"><b style="display: block; font: 900 20px Roboto, sans-serif; color: #F6EFE3;">2 / 2</b><span style="font: 400 9px 'JetBrains Mono', monospace; letter-spacing: .1em; color: #B3A48D;">ЗАДАЧИ</span></div>
    <div style="padding: 8px 4px; border-radius: 12px; background: rgba(239,230,216,.07);"><b style="display: block; font: 900 20px Roboto, sans-serif; color: #F6EFE3;">9 / 14</b><span style="font: 400 9px 'JetBrains Mono', monospace; letter-spacing: .1em; color: #B3A48D;">ЗАПИСЕЙ ДЕЛА</span></div>
    <div style="padding: 8px 4px; border-radius: 12px; background: rgba(239,230,216,.07);"><b style="display: block; font: 900 20px Roboto, sans-serif; color: #F6EFE3;">15 / 15</b><span style="font: 400 9px 'JetBrains Mono', monospace; letter-spacing: .1em; color: #B3A48D;">РЕШЕНИЙ</span></div>
  </div>
  <div style="position: absolute; left: 16px; right: 16px; top: 626px; font: italic 400 14px/20px Roboto, sans-serif; color: #EFE6D8; text-align: center;">«{THOUGHT}»</div>

''' + BUTTONS + tail
open('R8-F3-Kadr.dc.html', 'w', encoding='utf-8').write(title(f3, 'F3 · Финальный кадр'))

d = json.load(open('canvas.json', encoding='utf-8'))
d['boards']['R7-E1-Mysli.dc.html']['title'] = 'E1 · Три мысли · утверждено'
for i, (n, t) in enumerate([('R8-F1-Papka.dc.html', 'F1 · Папка на столе (иерархия)'), ('R8-F2-Pismo.dc.html', 'F2 · Письмо Пилата (сигнатура)'), ('R8-F3-Kadr.dc.html', 'F3 · Финальный кадр (крафт)')]):
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * i, 'y': 8498, 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
d['notes']['r8'] = {'x': 0, 'y': 8248, 'text': 'Раунд 5 · G13 Финал «Дело с именем»', 'kind': 'title1', 'maxW': 1330}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('ok')
