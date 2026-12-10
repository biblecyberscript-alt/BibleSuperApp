import os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/project')
P = 'R5-K1-Tyanut.dc.html'
k1 = open(P, encoding='utf-8').read()
# reply bubble: right part of the card top, clear of the speech tail
k1 = k1.replace('<div style="position: absolute; left: 168px; top: 392px; transform: rotate(4deg);">', '<div style="position: absolute; left: 214px; top: 398px; transform: rotate(5deg);">')
open(P, 'w', encoding='utf-8').write(k1)

def cut(s, a, b):
    i, j = s.index(a), s.index(b); return s[:i], s[j:]
def title(s, t): return re.sub(r'<title>.*?</title>', f'<title>{t}</title>', s)
def nodots(s): return s.replace('<span class="dot" style="background: #F6EFE3;"></span>', '')

SAY_A = '  <!-- Его реплика'
CARD_A = '  <!-- Карта персонажа'
DESK = '  <!-- Стол с жетонами агентов -->'

def card(img, alt, role, name, bg, plate, namec, extra=''):
    return f'''  <!-- Карта персонажа -->
  <div class="card" style="background: {bg};{extra}">
    <img src="{img}" alt="{alt}">
    <div class="plate" style="background: {plate};">
      <span style="font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;">{role}</span>
      {f'<span style="font: 500 13px/16px Roboto, sans-serif; color: {namec};">{name}</span>' if name else ''}
    </div>
  </div>

'''
BACKS = '''  <!-- Колода рубашкой вверх: всегда в одном месте -->
  <div class="back" style="transform: translate(-3px, 10px) rotate(-3deg);"><i></i></div>
  <div class="back" style="transform: translate(2px, 5px) rotate(2deg);"><i></i></div>

'''
def say(inner):
    return f'''  <!-- Его реплика: облачко над картой, растёт вверх -->
  <div class="say">
{inner}
    <svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true" style="position: absolute; left: 50%; bottom: -13px; margin-left: -13px;"><path d="M0 0h26L13 14z" fill="#F1E9DC"/></svg>
  </div>

'''
RED_BG = 'radial-gradient(ellipse 80% 60% at 50% 35%, #8A3F35 0%, #5C2620 60%, #3A1612 100%)'
RED_PL = 'linear-gradient(180deg, rgba(40,14,11,0) 0%, rgba(40,14,11,.92) 50%)'
BRAV = '/_blob/58a8fbd51e24465055c458942712d5ff'
PIS = '/_blob/40fee2b3461e3ca6fc03fdae3e02cc76'
AV = '/_blob/185982aab61e344201e833075bc26190'

# ---------- K2 Покой (первая карточка партии, подсказка жеста) ----------
pre, post = cut(k1, SAY_A, DESK)
k2 = pre + say('''    <p style="font: 400 14px/20px Roboto, sans-serif; color: #4A3F35;">— Аве, господин заместитель! Прежние наместники отмечали вступление в должность премией гарнизону. Солдаты уже вписали её в семейный бюджет.</p>
    <p style="font: 700 19px/25px Roboto, sans-serif;">Выписать гарнизону премию?</p>''') + BACKS + card(BRAV, 'Центурион Бравус', 'Центурион', 'Бравус', RED_BG, RED_PL, '#EFC3BB') + '''  <!-- Подсказка жеста (только первая карточка): контурные облачка ответов у верхних углов карты -->
  <div style="position: absolute; left: 22px; top: 396px; padding: 7px 12px; border-radius: 16px; border: 1.5px dashed #CDBFA8; background: #2A211B; color: #EFE6D8; font: 500 13px/16px Roboto, sans-serif;">Оставить в казне<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; left: -12px; top: 12px;"><path d="M14 0L0 9l14 3z" fill="#CDBFA8"/></svg></div>
  <div style="position: absolute; right: 22px; top: 396px; padding: 7px 12px; border-radius: 16px; border: 1.5px dashed #CDBFA8; background: #2A211B; color: #EFE6D8; font: 500 13px/16px Roboto, sans-serif;">Выписать премию<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; right: -12px; top: 12px;"><path d="M0 0l14 9L0 12z" fill="#CDBFA8"/></svg></div>
  <div style="position: absolute; left: 0; right: 0; top: 670px; text-align: center; font: 400 10px/12px 'JetBrains Mono', monospace; letter-spacing: .12em; color: #CDBFA8;">ПОТЯНИТЕ КАРТУ К ОТВЕТУ</div>

''' + post
k2 = nodots(k2).replace('ХОД 15 / 15', 'ХОД 1 / 15').replace('Дело <b>7</b>', 'Дело <b>0</b>').replace('aria-label="Дело: 7 из 14 записей"', 'aria-label="Дело: записей пока нет"').replace('Задачи <b>1/2</b>', 'Задачи <b>0/2</b>')
for a in ['45%', '60%', '35%', '55%']: k2 = k2.replace(f'<div class="fill" style="height: {a};">', '<div class="fill" style="height: 50%;">')
k2 = k2.replace('<button class="tok" aria-label="Фабий, рейтинг 190"><span class="coin">', '<button class="tok" aria-label="Фабий, рейтинг 180"><span class="coin" style="outline: 2px solid #F4E6C6; outline-offset: 2px;">').replace('★ 190', '★ 180').replace('★ 165', '★ 160').replace('★ 50', '★ 40')
k2 = title(k2, 'K2 · Покой, первая карта')
open('R5-K2-Pokoy.dc.html', 'w', encoding='utf-8').write(k2)

# ---------- K3 После хода ----------
pre, post = cut(k1, SAY_A, DESK)
k3 = pre + say('''    <span style="font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #7A6B5A;">ИТОГ</span>
    <p style="font: 500 16px/22px Roboto, sans-serif;">«Некоторые спорят о субботе. Теперь спорят и о том, что Он назвал Бога Своим Отцом».</p>
    <p style="font: 400 12px/16px Roboto, sans-serif; color: #6B5E50;">В дело: человек у Вифезды встал и взял постель.</p>''') + BACKS + '''  <!-- Следующая карта ждёт рубашкой вверх на том же месте -->
  <div class="back"><i></i></div>

''' + card(AV, 'Посланник Авдий', 'Посланник', 'Авдий', 'radial-gradient(ellipse 80% 60% at 50% 35%, #4E5E9A 0%, #2F3965 60%, #1E2545 100%)', 'linear-gradient(180deg, rgba(20,24,46,0) 0%, rgba(20,24,46,.92) 50%)', '#C5CDEB', ' transform: translate(250px, -40px) rotate(28deg);') + post
k3 = nodots(k3)
k3 = k3.replace('<span class="chip">Дело <b>7</b></span>', '<span class="chip" style="position: relative;">Дело <b>8</b><span style="position: absolute; right: -6px; top: -6px; min-width: 18px; height: 18px; padding: 0 4px; box-sizing: border-box; border-radius: 9px; background: #F6EFE3; color: #241C17; font: 700 10px/18px \'JetBrains Mono\', monospace; text-align: center;">+1</span></span>').replace('aria-label="Дело: 7 из 14 записей"', 'aria-label="Дело: 8 из 14, новая запись"')
k3 = k3.replace('<div class="fill" style="height: 45%;">', '<div class="fill" style="height: 65%;">').replace('<div class="fill" style="height: 35%;">', '<div class="fill" style="height: 12%;">').replace('<span class="lab" style="color: #E8C15A;">Казна</span>', '<span class="lab" style="color: #E8C15A; font-weight: 700;">Казна !</span>').replace('<div class="sc" data-scale="Казна">', '<div class="sc" data-scale="Казна" style="filter: drop-shadow(0 0 6px rgba(232,193,90,.7));">')
k3 = k3.replace('<button class="tok" aria-label="Фабий, рейтинг 190"><span class="coin">Ф</span><span class="tn">Фабий</span><span class="ts">★ 190</span></button>', '<button class="tok" aria-label="Фабий на задании до отчёта"><span class="coin" style="background: #3A3028; box-shadow: inset 0 0 0 1.5px #6E604F; color: #8E7F6B;">Ф</span><span class="tn" style="color: #A8997F;">Фабий</span><span class="ts" style="color: #A8997F; font-weight: 400;">на задании</span></button>')
k3 = title(k3, 'K3 · После хода')
open('R5-K3-Posle.dc.html', 'w', encoding='utf-8').write(k3)

# ---------- K4 Отчёт ----------
pre, post = cut(k1, SAY_A, DESK)
k4 = pre + say('''    <div style="display: flex; align-items: center; gap: 8px; padding-bottom: 7px; border-bottom: 1px solid rgba(42,34,28,.15);">
      <span style="display: flex;"><span style="width: 22px; height: 22px; border-radius: 50%; background: #6E5E4A; color: #F6EFE3; display: flex; align-items: center; justify-content: center; font: 900 10px Roboto, sans-serif; box-shadow: 0 0 0 2px #F1E9DC;">Ф</span><span style="width: 22px; height: 22px; margin-left: -6px; border-radius: 50%; background: #6E5E4A; color: #F6EFE3; display: flex; align-items: center; justify-content: center; font: 900 10px Roboto, sans-serif; box-shadow: 0 0 0 2px #F1E9DC;">Ф</span></span>
      <span style="flex-grow: 1; font: 700 10px/12px 'JetBrains Mono', monospace; letter-spacing: .1em; color: #2A221C;">МИССИЯ А · ПОЛНЫЙ ОТЧЁТ</span>
      <span style="font: 700 11px/12px 'JetBrains Mono', monospace; color: #8A6A10;">+10 ★</span>
    </div>
    <p style="font: 400 14px/20px Roboto, sans-serif; color: #4A3F35;">— Двое свидетелей описали одного Человека: Он выгнал из Храма торговцев, овец и волов, у меновщиков опрокинул столы. <i style="color: #2A221C;">Слова продающим голубей: «возьмите это отсюда и дома Отца Моего не делайте домом торговли.»</i></p>
    <p style="font: 700 19px/25px Roboto, sans-serif;">Подшить отчёт — или поручить караулу розыск для беседы?</p>''') + BACKS + card(PIS, 'Писец', 'Писец', '', 'radial-gradient(ellipse 80% 60% at 50% 35%, #7A705C 0%, #534A3C 60%, #352F26 100%)', 'linear-gradient(180deg, rgba(36,31,24,0) 0%, rgba(36,31,24,.92) 50%)', '#E2D8C3') + post
k4 = nodots(k4).replace('ХОД 15 / 15', 'ХОД 8 / 15').replace('<span class="ts">★ 190</span>', '<span class="ts">★ 200 <span style="color: #F6EFE3;">+10</span></span>').replace('<span class="ts">★ 50</span>', '<span class="ts">★ 60 <span style="color: #F6EFE3;">+10</span></span>')
k4 = title(k4, 'K4 · Отчёт с исходом миссии')
open('R5-K4-Otchet.dc.html', 'w', encoding='utf-8').write(k4)
print('ok')
