import os, json
# Отложенные приказы (только заместитель): бирка приказа на столе с живым таймером, список отложенных в окне, уведомление о просрочке.
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'mk_v6.py'), encoding='utf-8').read().split('\nS1 = [50')[0])

CSSO = '''
.ring{animation:ring 12s linear infinite}
@keyframes ring{from{stroke-dashoffset:0}to{stroke-dashoffset:-56.5}}
.tag{display:flex;flex-direction:column;align-items:center;gap:3px;width:70px;cursor:pointer}
.tag i{position:relative;width:58px;height:46px;border-radius:6px;background:#EFE4CF;box-shadow:0 4px 8px rgba(0,0,0,.45);transform:rotate(4deg);display:flex;align-items:center;justify-content:center}
.tag i::before{content:"";position:absolute;left:50%;top:-5px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#8C3A30;box-shadow:0 1px 2px rgba(0,0,0,.5)}
.tag span{font:500 10px/12px Roboto,sans-serif;color:#EFE6D8;text-align:center}
.tag b{font:700 10px 'JetBrains Mono',monospace;color:#F4E6C6}
.orow{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:rgba(42,34,28,.07);cursor:pointer}
.orow.done{background:none;color:#8E7F6B}
.orow b{font:700 15px/19px Roboto,sans-serif}
.orow small{display:block;font:400 11px/14px 'JetBrains Mono',monospace;letter-spacing:.04em;color:#6B5E50}
'''
def RING(off, sz=22):
    return f'<svg width="{sz}" height="{sz}" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="9" fill="none" stroke="#E3D6C1" stroke-width="3"/><circle class="ring" cx="11" cy="11" r="9" fill="none" stroke="#C9624F" stroke-width="3" stroke-dasharray="56.5 56.5" stroke-dashoffset="{off}" transform="rotate(-90 11 11)"/></svg>'
CHIP = '<button class="hb" aria-label="Отложенные приказы: 1"><span class="chip" style="padding: 0 9px; position: relative;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg><span style="position: absolute; right: -2px; top: -3px; min-width: 16px; height: 16px; border-radius: 8px; background: #C9624F; color: #F6EFE3; font: 700 10px/16px Roboto, sans-serif; text-align: center;">1</span></span></button>\n    '
def HO(t, purse, rule, sc, chip=True):
    s = H6(t, 'ЗАМЕСТИТЕЛЬ', purse, None, 0, rule, sc).replace('</style>', CSSO + '</style>')
    return s.replace('<button class="hb" aria-label="Дело">', CHIP + '<button class="hb" aria-label="Дело">', 1) if chip else s
TOK = [('П', 'Прискус', 290), ('Ф', 'Фабий', 180), ('П', 'Парвус', 160), ('Ф', 'Феликс', 40)]
def desk_orders(tag_title, tag_time, icon, pname):
    toks = ''.join(f'<button class="tok" aria-label="{n}, рейтинг {r}"><span class="coin">{i}</span><span class="tn">{n}</span><span class="ts">★ {r}</span></button>' for i, n, r in TOK)
    tag = f'<div class="tag" role="button" aria-label="Отложенный приказ: {tag_title}, ждёт ещё {tag_time}"><i>{RING(-20)}</i><span>{tag_title}</span><b>{tag_time}</b></div>'
    return f'''  <!-- Стол заместителя: бирка отложенного приказа приколота рядом с предметом посетителя, жетоны агентов -->
  <div class="desk"></div>
  <div style="position: absolute; left: 6px; right: 6px; bottom: 14px; display: flex; align-items: flex-end; justify-content: center; gap: 8px;">
    {tag}{prop(icon, pname)}<span style="width: 1px; height: 60px; background: rgba(239,230,216,.14);"></span>{toks}
  </div>
'''.replace('class="prop"', 'class="prop" style="width: 56px;"').replace('class="tok"', 'class="tok" style="transform: scale(.9);"')
out = []
def put(n, s, t): save(n, s, t); out.append((n, t))

# O1 · бирка на столе: приказ отложен, таймер идёт, игра продолжается
s = HO('O1 · Отложенный приказ на столе', 50, '<b>СМЕНА 1 · 5/6</b>Прилагать смету к каждому расходу.', scales([60, 45, 55, 65]))
s += win(txt('Мир дому твоему, господин. Нижние дома пьют вдвое дороже, а возить воду нечем. Нужны военные телеги, возчики просят задаток вперёд. Дети у нас, господин, ждать не любят.') + '\n    ' + ask('Оставите телеги гарнизону — или оплатите подвоз?', '17px/23px'), 'paper', 'down', mid=False, more=True)
s += DECK + card('people', 'narod', 'Водонос', '') + desk_orders('Розыск подрядчика', '0:31', 'doc', 'пустой кувшин')
s += '''<div class="hint" style="left: 22px;">Оставить гарнизону<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; left: -12px; top: 12px;"><path d="M14 0L0 9l14 3z" fill="#CDBFA8"/></svg></div>
<div class="hint" style="right: 22px;">Оплатить подвоз<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; right: -12px; top: 12px;"><path d="M0 0l14 9L0 12z" fill="#CDBFA8"/></svg></div>
'''
put('R20-O1-Birka.dc.html', s, 'O1 · Отложенный приказ: бирка с таймером приколота на столе, игра идёт')

# O2 · список отложенных: в окне, таймеры на паузе, нажатие открывает лист приказа
s = HO('O2 · Список отложенных', 15, '<b>СМЕНА 2 · 4/7</b>Оставлять запись по каждой жалобе.', scales([65, 50, 60, 70]))
s += win(meta('ОТЛОЖЕННЫЕ ПРИКАЗЫ · ТАЙМЕРЫ НА ПАУЗЕ') + f'''
    <div class="orow" role="button">{RING(-28, 26)}<span style="flex: 1;"><b>Охрана обоза</b><small>★★ · ЖДЁТ ЕЩЁ 0:28</small></span><span style="font: 700 18px Roboto, sans-serif;">›</span></div>
    <div class="orow done"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#8E7F6B" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12l4 4 10-10"/></svg><span style="flex: 1;"><b style="font-weight: 500;">Розыск подрядчика</b><small>ОТПРАВЛЕН · ОТЧЁТ ПРИДЁТ КАРТОЙ</small></span></div>
    ''' + txt('Нажать на приказ — открыть лист приказа.', '400 12px/16px', '#7A6B5A'), 'doc', None, mid=False)
s += DECK + card('army', 'guard', 'Дежурный караула', '') + desk_orders('Охрана обоза', '0:28', 'doc', 'ключ караулки')
put('R20-O2-Spisok.dc.html', s, 'O2 · Список отложенных в окне (по нажатию на бирку или «Приказы»)')

# O3 · просрочка: карта без выбора, документ; бирка снята со стола
EXPIRED = '''  <div class="card" style="background: #EFE4CF; color: #2A221C;">
    <div style="position: absolute; inset: 14px; border: 1px solid rgba(42,34,28,.22); border-radius: 12px;"></div>
    <svg width="70" height="70" viewBox="0 0 70 70" aria-hidden="true" style="position: absolute; left: 90px; top: 40px;"><path d="M35 6a29 29 0 1 0 0 58 29 29 0 0 0 0-58z" fill="#8C3A30"/><path d="M30 4l8 22-10 12 9 28" fill="none" stroke="#EFE4CF" stroke-width="3"/></svg>
    <span style="position: absolute; left: 26px; right: 26px; top: 126px; font: 900 20px/22px Roboto, sans-serif; text-transform: uppercase; text-align: center;">Приказ просрочен</span>
    <span style="position: absolute; left: 26px; right: 26px; top: 176px; text-align: center; font: 400 12px/16px Roboto, sans-serif; color: #6B5E50;">Охрана обоза · ★★</span>
    <div class="plate" style="padding: 0 26px 26px;"><span class="meta">УВЕДОМЛЕНИЕ</span></div>
  </div>
'''
s = HO('O3 · Просрочка', 15, '<b>СМЕНА 2 · 5/7</b>Оставлять запись по каждой жалобе.', scales([65, 50, 55, 60], glow=(2, 3)), chip=False)
s += win(meta('УВЕДОМЛЕНИЕ') + '\n    ' + txt('Уведомление. Срок сопровождения истёк, купцы ушли с чужим караваном. Лари на рынке пусты.', '500 17px/24px', '#2A221C'), 'doc')
s += DECK + EXPIRED + '  <span style="position: absolute; left: 0; right: 0; top: 668px; text-align: center; font: 400 9px/12px \'JetBrains Mono\', monospace; letter-spacing: .14em; color: #B3A48D;">НАЖАТЬ — ДАЛЬШЕ</span>\n' + desk_dep('doc', 'ключ караулки')
put('R20-O3-Prosrochka.dc.html', s, 'O3 · Просрочка: карта без выбора, бирка снята со стола')

d = json.load(open('canvas.json', encoding='utf-8'))
for i, (n, t) in enumerate(out):
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * i, 'y': 28190, 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
    else:
        d['boards'][n]['title'] = t
d['notes']['r20'] = {'x': 0, 'y': 27940, 'text': 'Отложенные приказы (только заместитель): бирка с таймером на столе → список в окне → просрочка картой', 'kind': 'title1', 'maxW': 1330}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('canvas ok')
