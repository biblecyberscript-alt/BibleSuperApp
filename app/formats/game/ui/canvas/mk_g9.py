import os, re, json
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/project')
k1 = open('R5-K1-Tyanut.dc.html', encoding='utf-8').read()
head = k1[:k1.index('  <!-- Его реплика')]
tail = '</div>\n</x-dc>' + k1.split('</div>\n</x-dc>', 1)[1]
AV = '/_blob/185982aab61e344201e833075bc26190'
PI = '/_blob/40fee2b3461e3ca6fc03fdae3e02cc76'
# вечер: стена темнее, тёплый свет ниже (у жертвенника); шкалы без отметок
head = head.replace('radial-gradient(ellipse 70% 45% at 50% 30%, rgba(255,190,110,.12) 0%, rgba(255,190,110,0) 70%), radial-gradient(ellipse 120% 80% at 50% 20%, #3A2F28 0%, #241C17 60%, #17110D 100%)',
                    'radial-gradient(ellipse 60% 35% at 50% 62%, rgba(255,170,90,.22) 0%, rgba(255,170,90,0) 70%), radial-gradient(ellipse 120% 80% at 50% 30%, #2A221D 0%, #1A1410 60%, #0F0B08 100%)')
head = head.replace('<span class="dot" style="background: #F6EFE3;"></span>', '<span class="dot"></span>').replace('ХОД 15 / 15', 'ВЕЧЕР · ПОСЛЕ ХОДА 8')
CSS = '''.think{position:relative;display:block;width:100%;box-sizing:border-box;text-align:left;border:1.5px solid rgba(244,230,198,.55);border-radius:18px;background:rgba(20,14,10,.55);color:#EFE6D8;font:italic 400 15px/21px Roboto,sans-serif;padding:11px 14px;cursor:pointer}
.think.on{background:#F4E6C6;color:#19252A;border-color:#F4E6C6;font-weight:500;box-shadow:0 0 22px rgba(244,230,198,.3)}
.think::after{content:"";position:absolute;right:18px;bottom:-9px;width:9px;height:9px;border-radius:50%;border:1.5px solid rgba(244,230,198,.55);background:#1A1410}
.think.on::after{background:#F4E6C6;border-color:#F4E6C6}
.mini{display:flex;align-items:flex-start;gap:10px}
.mini .av{flex:none;width:44px;height:44px;border-radius:50%;overflow:hidden;position:relative}
.mini .av img{position:absolute;left:50%;bottom:-2px;height:118%;transform:translateX(-50%)}
.mini p{margin:0;font:400 14px/20px Roboto,sans-serif;color:#4A3F35}
.mini b{display:block;font:900 11px/14px Roboto,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#2A221C;margin-bottom:2px}
.altar{position:absolute;left:105px;width:180px;height:120px;border-radius:6px 6px 2px 2px;background:linear-gradient(180deg,#8D8170 0%,#6E6355 60%,#544A3F 100%);box-shadow:0 18px 36px rgba(0,0,0,.6),inset 0 2px 0 rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center}
.altar span{font:700 11px/15px 'JetBrains Mono',monospace;letter-spacing:.16em;color:#2B241D;text-align:center}
.flame{position:absolute;left:186px;width:18px;height:30px;border-radius:50% 50% 45% 45%;background:radial-gradient(circle at 50% 70%,#FFF2C2,#FFB347 55%,rgba(255,140,40,0) 100%);filter:blur(.3px)}
'''
head = head.replace('</style>', CSS + '</style>')
def title(s, t): return re.sub(r'<title>.*?</title>', f'<title>{t}</title>', s)
DIALOG = f'''<div class="mini"><span class="av" style="background: #534A3C;"><img src="{PI}" alt="Писец"></span><p><b>Писец</b>— У знакомого бога можно спросить, чего он хочет. Куда идти с вопросом к неведомому?</p></div>
    <div class="mini"><span class="av" style="background: #2F3965;"><img src="{AV}" alt="Посланник Авдий"></span><p><b>Посланник Авдий</b>— А что бы вы у него спросили первым?</p></div>'''
T = ['Имя на камне ещё ничего не объясняет. Что я приму за ответ?',
     'Можно ли искать Того, чьего имени даже не знаешь?',
     'Начну с того, что могу проверить. Кто был в Храме и кто переписал чужие слова?']

# ---------- E1 Три мысли ----------
e1 = head + f'''  <!-- Разговор у жертвенника: облачко постоянного размера -->
  <div class="say" style="height: 200px; gap: 12px;">
    {DIALOG}
  </div>

  <!-- Жертвенник «Неведомому Богу» в зоне карты -->
  <span class="flame" style="top: 352px;"></span>
  <div class="altar" style="top: 380px;"><span>НЕВЕДОМОМУ<br>БОГУ</span></div>

  <!-- Мысли героя: три облачка-мысли, голос игрока (лайм) -->
  <div role="radiogroup" aria-label="Мысль для дневника" style="position: absolute; left: 16px; right: 16px; top: 530px; display: flex; flex-direction: column; gap: 12px;">
    <span style="font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #B3A48D;">О ЧЁМ ВЫ ДУМАЕТЕ</span>
    <button class="think" role="radio" aria-checked="false">{T[0]}</button>
    <button class="think on" role="radio" aria-checked="true">{T[1]}</button>
    <button class="think" role="radio" aria-checked="false">{T[2]}</button>
  </div>
''' + tail
open('R7-E1-Mysli.dc.html', 'w', encoding='utf-8').write(title(e1, 'E1 · Три мысли'))

# ---------- E2 Жертвенник-карта, мысль — направлением свайпа ----------
e2 = head + f'''  <div class="say" style="height: 200px; gap: 12px;">
    {DIALOG}
  </div>

  <!-- Карта жертвенника в зоне колоды; тянуть влево / вверх / вправо -->
  <div class="back" style="transform: translate(-3px, 10px) rotate(-3deg);"><i></i></div>
  <div class="card" style="background: radial-gradient(ellipse 80% 60% at 50% 55%, #6E5E4A 0%, #3F352B 60%, #261F19 100%); transform: translate(-14px, -18px) rotate(-3deg); transform-origin: 50% 140%;">
    <span class="flame" style="left: 116px; top: 56px;"></span>
    <div class="altar" style="left: 35px; top: 88px; width: 180px; height: 110px;"><span>НЕВЕДОМОМУ<br>БОГУ</span></div>
    <div class="plate" style="background: none;"><span style="font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #CDBFA8;">МЫСЛЬ В ДНЕВНИК</span></div>
  </div>

  <!-- Три направления — три мысли -->
  <div style="position: absolute; left: 16px; width: 150px; top: 668px; padding: 8px 11px; border-radius: 14px; border: 1.5px dashed #CDBFA8; background: #1F1813; font: italic 400 12px/16px Roboto, sans-serif; color: #EFE6D8;">← {T[0]}</div>
  <div style="position: absolute; left: 48px; right: 48px; top: 330px; padding: 9px 13px; border-radius: 16px; background: #F4E6C6; color: #19252A; font: italic 500 14px/19px Roboto, sans-serif; text-align: center; box-shadow: 0 0 22px rgba(244,230,198,.3);">↑ {T[1]}</div>
  <div style="position: absolute; right: 16px; width: 150px; top: 668px; padding: 8px 11px; border-radius: 14px; border: 1.5px dashed #CDBFA8; background: #1F1813; font: italic 400 12px/16px Roboto, sans-serif; color: #EFE6D8;">{T[2]} →</div>
''' + tail
open('R7-E2-Svaip.dc.html', 'w', encoding='utf-8').write(title(e2, 'E2 · Жертвенник, три направления'))

# ---------- E3 Страница дневника ----------
lines = ''.join([f'<button role="radio" aria-checked="{"true" if i==1 else "false"}" style="display: block; width: 100%; text-align: left; border: 0; background: none; padding: 10px 2px 10px 26px; position: relative; font: italic 400 16px/23px Roboto, sans-serif; color: {"#2A221C" if i==1 else "#6B5E50"}; border-bottom: 1px solid rgba(42,34,28,.14); cursor: pointer;"><span style="position: absolute; left: 2px; top: 13px; width: 14px; height: 14px; border-radius: 50%; border: 1.5px solid #6B5E50; {"background: #2A221C; box-shadow: inset 0 0 0 3px #F4ECDC;" if i==1 else ""}"></span>{t}</button>' for i, t in enumerate(T)])
e3 = head + f'''  <div class="say" style="height: 176px; gap: 10px;">
    {DIALOG}
  </div>
  <span class="flame" style="top: 330px; left: 30px;"></span>
  <div class="altar" style="top: 356px; left: 14px; width: 110px; height: 70px;"><span style="font-size: 8px; line-height: 11px;">НЕВЕДОМОМУ<br>БОГУ</span></div>

  <!-- Страница дневника выезжает снизу поверх стола -->
  <section aria-label="Дневник" style="position: absolute; left: 12px; right: 12px; top: 392px; bottom: -8px; padding: 18px 18px 24px; box-sizing: border-box; border-radius: 16px 16px 0 0; background: repeating-linear-gradient(180deg, transparent 0 43px, rgba(42,34,28,.05) 43px 44px), #F4ECDC; color: #2A221C; box-shadow: 0 -16px 40px rgba(0,0,0,.55); transform: rotate(-1deg);">
    <div style="display: flex; align-items: baseline; gap: 8px; margin-bottom: 6px;"><span style="font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #7A6B5A; flex: 1;">ДНЕВНИК · ПЕРВЫЙ ВЕЧЕР</span></div>
    <p style="margin: 0 0 6px; font: 900 20px/24px Roboto, sans-serif;">Что я спросил бы первым?</p>
    <div role="radiogroup" aria-label="Мысль для дневника">{lines}</div>
    <button class="btn" style="width: 100%; margin-top: 16px;">Записать</button>
  </section>
''' + tail
open('R7-E3-Dnevnik.dc.html', 'w', encoding='utf-8').write(title(e3, 'E3 · Страница дневника'))

d = json.load(open('canvas.json', encoding='utf-8'))
for i, (n, t) in enumerate([('R7-E1-Mysli.dc.html', 'E1 · Три мысли (иерархия)'), ('R7-E2-Svaip.dc.html', 'E2 · Жертвенник, три направления (сигнатура)'), ('R7-E3-Dnevnik.dc.html', 'E3 · Страница дневника (крафт)')]):
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * i, 'y': 7284, 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
d['notes']['r7'] = {'x': 0, 'y': 7034, 'text': 'Раунд 5 · G9 «Вечер и выбор мысли» · первый вечер у жертвенника', 'kind': 'title1', 'maxW': 1330}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('ok')
