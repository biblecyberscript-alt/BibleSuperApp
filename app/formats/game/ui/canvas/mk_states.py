import re, os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/project')
base = open('R3-B12-Itog.dc.html', encoding='utf-8').read()

def cut(s, a, b):
    i, j = s.index(a), s.index(b)
    return s[:i], s[i:j], s[j:]

AV = '/_blob/185982aab61e344201e833075bc26190'
PI = '/_blob/40fee2b3461e3ca6fc03fdae3e02cc76'
BACKS = '''  <!-- Колода рубашкой вверх -->
  <div class="back" style="left: 64px; top: 392px; width: 262px; height: 262px; transform: rotate(-3deg);"><i></i></div>
  <div class="back" style="left: 64px; top: 386px; width: 262px; height: 262px; transform: rotate(2deg);"><i></i></div>
'''

def card(img, role, name, extra='transform: rotate(0deg);', top=378):
    return f'''  <div style="position: absolute; left: 64px; top: {top}px; width: 262px; height: 262px; border-radius: 22px; overflow: hidden; background: linear-gradient(180deg, #46555B 0%, #2B373C 100%); box-shadow: 0 26px 50px rgba(0,0,0,.5), inset 0 0 0 1px rgba(242,246,248,.12); {extra}">
    <img src="{img}" alt="{role} {name}" style="position: absolute; left: 50%; bottom: 0; height: 92%; transform: translateX(-50%);">
    <div style="position: absolute; left: 0; right: 0; bottom: 0; padding: 26px 18px 14px; background: linear-gradient(180deg, rgba(25,37,42,0) 0%, rgba(25,37,42,.92) 46%); display: flex; flex-direction: column; gap: 2px;">
      <span style="font: 900 22px/24px Roboto, sans-serif; text-transform: uppercase; color: #F2F6F8;">{role}</span>
      <span style="font: 500 13px/16px Roboto, sans-serif; color: #B5C3C9;">{name}</span>
    </div>
  </div>
'''

def nodots(s):
    return s.replace('<span class="dot" style="background: #F2F6F8;"></span>', '<span class="dot"></span>').replace('stroke="#FFFFFF" stroke-width="2"', 'stroke="#9AACB3" stroke-width="1.7"').replace('color: #F2F6F8; font-weight: 700;', 'color: #B5C3C9;')

def title(s, t):
    return re.sub(r'<title>.*?</title>', f'<title>{t}</title>', s)

# ---------- S1 Покой + подсказка жеста + фокус ----------
pre, mid, post = cut(base, '  <!-- Колода рубашкой вверх -->', '  <!-- Агенты -->')
s1mid = BACKS + card(AV, 'Посланник', 'Авдий') + '''
  <!-- Подсказка жеста: только на первой карточке партии -->
  <div style="position: absolute; left: 10px; top: 488px; padding: 6px 10px; border-radius: 999px; background: rgba(242,246,248,.1); font: 500 12px/14px Roboto, sans-serif; color: #E6ECEF;">← Проверить сами</div>
  <div style="position: absolute; right: 10px; top: 488px; padding: 6px 10px; border-radius: 999px; background: rgba(242,246,248,.1); font: 500 12px/14px Roboto, sans-serif; color: #E6ECEF;">Не вмешиваться →</div>
  <div style="position: absolute; left: 0; right: 0; top: 662px; display: flex; justify-content: center; align-items: center; gap: 8px; font: 400 10px/12px 'JetBrains Mono', monospace; letter-spacing: .12em; color: #B5C3C9;">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B5C3C9" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4M17 12h4M5 10l-2 2 2 2M19 10l2 2-2 2M12 6v8"/><circle cx="12" cy="16" r="2.5"/></svg>
    ПОТЯНИТЕ КАРТУ В СТОРОНУ ОТВЕТА
  </div>

'''
s1 = pre + s1mid + post
s1 = nodots(s1)
s1 = s1.replace('<button class="tok" aria-label="Фабий, рейтинг 190"><span class="coin">', '<button class="tok" aria-label="Фабий, рейтинг 190"><span class="coin" style="outline: 2px solid #F4E6C6; outline-offset: 2px;">')
s1 = title(s1, 'S1 · Покой + подсказка жеста')
open('R4-S1-Pokoy.dc.html', 'w', encoding='utf-8').write(s1)

# ---------- S2 Раздача (анимация) ----------
anim = '''.stage{position:absolute;left:64px;top:378px;width:262px;height:262px;perspective:900px}
.flip{position:absolute;inset:0;transform-style:preserve-3d;animation:deal 4.2s cubic-bezier(.2,.8,.2,1) infinite}
.face,.rear{position:absolute;inset:0;border-radius:22px;overflow:hidden;backface-visibility:hidden}
.rear{transform:rotateY(180deg);background:repeating-linear-gradient(45deg,rgba(242,246,248,.04) 0 2px,transparent 2px 10px),#26333A;box-shadow:inset 0 0 0 1px rgba(242,246,248,.1)}
.rear i{position:absolute;inset:12px;border-radius:14px;border:1px solid rgba(242,246,248,.14)}
.say{animation:say 4.2s ease infinite}
@keyframes deal{0%{transform:translateY(10px) rotateY(180deg) rotateZ(2deg)}18%{transform:translateY(-34px) rotateY(180deg) rotateZ(0deg) scale(1.04)}42%{transform:translateY(-14px) rotateY(0deg) scale(1.02)}55%,100%{transform:translateY(0) rotateY(0deg) scale(1)}}
@keyframes say{0%,45%{opacity:0;transform:translateY(8px)}60%,100%{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.flip{animation:none}.say{animation:none}}
'''
s2 = base.replace('</style>', anim + '</style>')
pre, mid, post = cut(s2, '  <!-- Колода рубашкой вверх -->', '  <!-- Агенты -->')
face = card(AV, 'Посланник', 'Авдий').replace('position: absolute; left: 64px; top: 378px; width: 262px; height: 262px; border-radius: 22px; overflow: hidden;', 'position: absolute; inset: 0; border-radius: 22px; overflow: hidden;').replace('<div style="position: absolute; inset: 0;', '<div class="face" style="position: absolute; inset: 0;', 1)
s2mid = BACKS + '''  <!-- Верхняя карта поднимается с колоды и переворачивается -->
  <div class="stage"><div class="flip">
''' + face + '''    <div class="rear"><i></i></div>
  </div></div>

'''
s2 = pre + s2mid + post
s2 = s2.replace('<div style="position: relative; margin: 12px 18px 0;', '<div class="say" style="position: relative; margin: 12px 18px 0;')
s2 = nodots(s2)
s2 = title(s2, 'S2 · Раздача')
open('R4-S2-Razdacha.dc.html', 'w', encoding='utf-8').write(s2)

# ---------- S3 После хода ----------
pre, mid, post = cut(base, '  <!-- Его реплика -->', '  <!-- Агенты -->')
s3mid = '''  <!-- Итог хода: строка исхода на месте реплики -->
  <div style="margin: 12px 18px 0; padding: 14px 16px; border-radius: 18px; background: rgba(242,246,248,.06); box-shadow: inset 0 0 0 1px rgba(242,246,248,.1); display: flex; flex-direction: column; gap: 6px;">
    <span style="font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #82979F;">ИТОГ</span>
    <p style="margin: 0; font: 500 16px/22px Roboto, sans-serif; color: #F2F6F8;">«Некоторые спорят о субботе. Теперь спорят и о том, что Он назвал Бога Своим Отцом».</p>
  </div>

  <!-- Колода: следующая карта ждёт рубашкой вверх -->
  <div class="back" style="left: 64px; top: 392px; width: 262px; height: 262px; transform: rotate(-3deg);"><i></i></div>
  <div class="back" style="left: 64px; top: 386px; width: 262px; height: 262px; transform: rotate(2deg);"><i></i></div>
  <div class="back" style="left: 64px; top: 378px; width: 262px; height: 262px; transform: rotate(0deg);"><i></i></div>

  <!-- Ушедшая карта -->
  <div style="position: absolute; left: 330px; top: 360px; width: 262px; height: 262px; border-radius: 22px; overflow: hidden; background: #2B373C; opacity: .45; transform: rotate(24deg);"><img src="''' + AV + '''" alt="" style="position: absolute; left: 50%; bottom: 0; height: 92%; transform: translateX(-50%);"></div>

  <!-- Записи дела: +1 -->
  <div style="position: absolute; left: 0; right: 0; top: 666px; display: flex; justify-content: center;">
    <span style="padding: 6px 12px; border-radius: 999px; background: rgba(242,246,248,.1); font: 500 12px/14px Roboto, sans-serif; color: #E6ECEF;">В дело: человек у Вифезды встал и взял постель</span>
  </div>

'''
s3 = pre + s3mid + post
s3 = nodots(s3)
# Дело +1
s3 = s3.replace('<span class="chip">Дело <b>7</b></span>', '<span class="chip" style="position: relative;">Дело <b>8</b><span style="position: absolute; right: -6px; top: -6px; min-width: 18px; height: 18px; padding: 0 4px; box-sizing: border-box; border-radius: 9px; background: #F2F6F8; color: #19252A; font: 700 10px/18px \'JetBrains Mono\', monospace; text-align: center;">+1</span></span>')
s3 = s3.replace('aria-label="Дело: 7 из 14 записей"', 'aria-label="Дело: 8 из 14 записей, новая запись"')
# Казна у границы
s3 = s3.replace('<div class="fill" style="height: 35%;"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#9AACB3"', '<div class="fill" style="height: 12%;"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#E59A86"')
s3 = s3.replace('<span class="lab" style="color: #B5C3C9;">Казна</span>', '<span class="lab" style="color: #E59A86; font-weight: 700;">Казна · мало</span>')
# Фабий на задании
s3 = s3.replace('<button class="tok" aria-label="Фабий, рейтинг 190"><span class="coin">Ф</span><span class="tn">Фабий</span><span class="ts">★ 190</span></button>',
 '<button class="tok" aria-label="Фабий на задании до отчёта"><span class="coin" style="opacity: .45;">Ф</span><span class="tn" style="color: #82979F;">Фабий</span><span class="ts" style="color: #B5C3C9; font-weight: 400;">на задании</span></button>')
s3 = title(s3, 'S3 · После хода')
open('R4-S3-Posle.dc.html', 'w', encoding='utf-8').write(s3)

# ---------- S4 Отчёт ----------
pre, mid, post = cut(base, '  <!-- Его реплика -->', '  <!-- Агенты -->')
s4mid = '''  <!-- Плашка исхода миссии -->
  <div style="margin: 10px 18px 0; display: flex; align-items: center; gap: 8px; padding: 6px 10px 6px 6px; border-radius: 999px; background: rgba(242,246,248,.08);">
    <span style="display: flex;"><span style="width: 24px; height: 24px; border-radius: 50%; background: #333E43; box-shadow: inset 0 0 0 1px #82979F, 0 0 0 2px #2F3A3F; display: flex; align-items: center; justify-content: center; font: 900 10px Roboto, sans-serif;">Ф</span><span style="width: 24px; height: 24px; margin-left: -6px; border-radius: 50%; background: #333E43; box-shadow: inset 0 0 0 1px #82979F, 0 0 0 2px #2F3A3F; display: flex; align-items: center; justify-content: center; font: 900 10px Roboto, sans-serif;">Ф</span></span>
    <span style="flex-grow: 1; font: 700 10px/12px 'JetBrains Mono', monospace; letter-spacing: .1em; color: #F2F6F8;">МИССИЯ А · ПОЛНЫЙ ОТЧЁТ</span>
    <span style="font: 700 11px/12px 'JetBrains Mono', monospace; color: #E2B400;">+10 ★</span>
  </div>

  <!-- Реплика писца -->
  <div style="position: relative; margin: 10px 18px 0; padding: 14px 16px 15px; border-radius: 18px; background: #333E43; box-shadow: inset 0 0 0 1px rgba(242,246,248,.1); display: flex; flex-direction: column; gap: 8px;">
    <p style="margin: 0; font: 400 14px/20px Roboto, sans-serif; color: #B5C3C9;">— Двое свидетелей описали одного Человека: Он выгнал из Храма торговцев, овец и волов, у меновщиков опрокинул столы.</p>
    <div style="display: flex; flex-direction: column; gap: 2px; padding: 8px 12px; border-radius: 10px; background: rgba(242,246,248,.06);">
      <span style="font: italic 400 12px/16px Roboto, sans-serif; color: #B5C3C9;">Слова продающим голубей:</span>
      <span style="font: 500 15px/20px Roboto, sans-serif; color: #F2F6F8;">«возьмите это отсюда и дома Отца Моего не делайте домом торговли.»</span>
    </div>
    <p style="margin: 0; font: 700 19px/25px Roboto, sans-serif; color: #F2F6F8;">Подшить отчёт — или поручить караулу розыск для беседы?</p>
    <svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true" style="position: absolute; left: 50%; bottom: -13px; margin-left: -13px;"><path d="M0 0h26L13 14z" fill="#333E43"/></svg>
  </div>

''' + BACKS.replace('392px', '480px').replace('386px', '474px') + card(PI, 'Писец', '', top=466).replace('<span style="font: 500 13px/16px Roboto, sans-serif; color: #B5C3C9;"></span>\n', '') + '\n'
s4 = pre + s4mid + post
s4 = nodots(s4)
s4 = s4.replace('ХОД 15 / 15', 'ХОД 8 / 15').replace('<span class="ts">★ 190</span>', '<span class="ts">★ 200 <span style="color: #F2F6F8;">+10</span></span>').replace('<span class="ts">★ 50</span>', '<span class="ts">★ 60 <span style="color: #F2F6F8;">+10</span></span>')
s4 = s4.replace('<span style="font: 400 9px/12px \'JetBrains Mono\', monospace; letter-spacing: .14em; color: #82979F;">АГЕНТЫ</span>\n', '')
s4 = title(s4, 'S4 · Отчёт с исходом миссии')
open('R4-S4-Otchet.dc.html', 'w', encoding='utf-8').write(s4)
print('ok')
