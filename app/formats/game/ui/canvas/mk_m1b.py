import os, re, json
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/project')
m1 = open('R6-M1-List.dc.html', encoding='utf-8').read()
a = m1.index('  <!-- Лист приказа на месте облачка и карты -->'); b = m1.index('  <!-- Стол: свободные агенты')
LOCK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
CSS = '''.dcard{position:absolute;inset:0;border-radius:14px;overflow:hidden;background:radial-gradient(ellipse 90% 70% at 50% 30%,#7A6A55,#4A3E31);box-shadow:inset 0 0 0 1.5px #A89478;display:flex;flex-direction:column;justify-content:flex-end;padding:8px;box-sizing:border-box;color:#F6EFE3;text-align:left}
.dcard .ini{position:absolute;left:0;right:0;top:10px;text-align:center;font:900 46px/1 Roboto,sans-serif;color:rgba(246,239,227,.55)}
.dcard b{font:700 12px/14px Roboto,sans-serif}
.dcard span{font:400 8px/10px 'JetBrains Mono',monospace;letter-spacing:.06em;color:#E8DCC6}
.grow{-webkit-mask-image:radial-gradient(circle,#000 45%,transparent 70%);mask-image:radial-gradient(circle,#000 45%,transparent 70%);-webkit-mask-position:center;mask-position:center;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;animation:spread 2.4s ease-out infinite}
@keyframes spread{0%,9%{-webkit-mask-size:0 0;mask-size:0 0}12%{-webkit-mask-size:60px 60px;mask-size:60px 60px}28%,100%{-webkit-mask-size:340% 340%;mask-size:340% 340%}}
.drop{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7A6A55,#4A3E31);box-shadow:inset 0 0 0 1.5px #A89478,0 4px 8px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font:900 15px Roboto,sans-serif;color:#EFE6D8;animation:snap 2.4s ease-out infinite}
@keyframes snap{0%{transform:translate(38px,60px) scale(1.06);opacity:1}6%{transform:translate(4px,4px) scale(1.06)}9%{transform:scale(.92)}12%{transform:scale(1);opacity:1}20%,100%{transform:scale(1);opacity:0}}
.slotpit{position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;box-shadow:inset 0 3px 7px rgba(42,34,28,.35);background:rgba(42,34,28,.08)}
.fog{position:relative;height:16px;border-radius:8px;overflow:hidden;background:linear-gradient(90deg,#C9624F 0%,#D9A441 45%,#5F9A70 100%)}
.fog::before{content:"";position:absolute;inset:0;background:rgba(241,233,220,.78)}
.fog i{position:absolute;top:-10px;bottom:-10px;border-radius:50%;background:linear-gradient(90deg,#C9624F 0%,#D9A441 45%,#5F9A70 100%);background-size:330px 100%;filter:blur(9px)}
.grow .ini{animation:ini 2.4s ease-out infinite;transform-origin:50% 40%}
@keyframes ini{0%,9%{transform:scale(.45)}12%{transform:scale(.55)}30%,100%{transform:scale(1)}}
.ring{animation:ring 12s linear infinite}
@keyframes ring{from{stroke-dashoffset:0}to{stroke-dashoffset:-56.5}}
@media (prefers-reduced-motion:reduce){.grow,.drop,.grow .ini,.ring{animation:none}.grow{-webkit-mask-image:none;mask-image:none}.drop{display:none}}
'''
mid = f'''  <!-- Лист приказа (раскрылся из карты Бравуса): шанс без чисел, срок в ходах, агенты — карточки досье -->
  <section aria-label="Приказ: собрать показания" style="position: absolute; left: 16px; right: 16px; top: 128px; height: 506px; box-sizing: border-box; padding: 16px 16px 14px; border-radius: 18px; background: #F1E9DC; color: #2A221C; box-shadow: 0 16px 36px rgba(0,0,0,.4); display: flex; flex-direction: column; gap: 12px;">
    <div style="display: flex; align-items: center; gap: 8px;">
      <span style="font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #7A6B5A; flex: 1;">ПРИКАЗ · ЦЕНТУРИОН БРАВУС</span>
      <span title="Настрой отряда" role="img" aria-label="Настрой отряда: неясно, скорее спокойный" style="display: inline-flex;"><svg width="30" height="18" viewBox="0 0 30 18" aria-hidden="true"><defs><linearGradient id="mood" x1="4" y1="0" x2="26" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#C9624F"/><stop offset=".5" stop-color="#D9A441"/><stop offset="1" stop-color="#5F9A70"/></linearGradient></defs><path d="M4 15a11 11 0 0 1 22 0" fill="none" stroke="url(#mood)" stroke-width="3" stroke-linecap="round"/><path d="M15 15L21.5 7.5" stroke="#2A221C" stroke-width="2" stroke-linecap="round"/><circle cx="15" cy="15" r="2.2" fill="#2A221C"/></svg></span><span style="font: 700 13px 'JetBrains Mono', monospace; color: #8A6A10;" aria-label="Сложность: 2 из 3">★★<span style="color: #CDBFA8;">★</span></span>
    </div>
    <h2 style="margin: 0; font: 900 24px/26px Roboto, sans-serif;">Собрать показания</h2>
    <!-- Срок: живой таймер (идёт в реальном времени, независимо от ходов) -->
    <div style="display: flex; align-items: center; gap: 8px; font: 500 12px Roboto, sans-serif; color: #4A3F35;">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="9" fill="none" stroke="#E3D6C1" stroke-width="3"/><circle class="ring" cx="11" cy="11" r="9" fill="none" stroke="#C9624F" stroke-width="3" stroke-dasharray="56.5 56.5" stroke-dashoffset="-22.6" transform="rotate(-90 11 11)"/></svg>
      Миссия истекает через <b style="font: 700 13px 'JetBrains Mono', monospace; color: #2A221C;">0:42</b>
    </div>
    <!-- Гнёзда: жетон, брошенный в гнездо, раскрывается в карточку досье -->
    <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-auto-rows: 118px; gap: 8px;">
      <div style="position: relative;"><div class="dcard"><span class="ini">Ф</span><b>Фабий</b><span>ОПИСЬ ×2</span></div></div>
      <div style="position: relative; border-radius: 14px; border: 1.5px dashed #8E7F6B;"><span class="slotpit"></span><div class="dcard grow"><span class="ini">Ф</span><b>Феликс</b><span>НАБЛЮДАТЕЛЬ</span></div><span class="drop" aria-hidden="true">Ф</span></div>
      {''.join(['<div style="border-radius: 14px; background: rgba(42,34,28,.06); color: #A0927E; display: flex; align-items: center; justify-content: center;" aria-label="Гнездо закрыто">' + LOCK + '</div>'] * 4)}
    </div>
    <span style="font: 400 11px/14px Roboto, sans-serif; color: #6B5E50;">Агенты заняты до отчёта.</span>
  </section>

  <div style="position: absolute; left: 16px; right: 16px; top: 646px; display: flex; gap: 10px;">
    <button class="ghost">Отложить</button>
    <button class="btn" style="flex: 1;">Отправить</button>
  </div>

'''
s = m1[:a] + mid + m1[b:]
s = s.replace('</style>', CSS + '</style>', 1)
s = re.sub(r'<title>.*?</title>', '<title>M1b · Лист приказа v2</title>', s)
open('R6-M1b-List2.dc.html', 'w', encoding='utf-8').write(s)
d = json.load(open('canvas.json', encoding='utf-8'))
d['boards']['R6-M1-List.dc.html']['title'] = 'M1 · Лист на столе · выбрано'
if 'R6-M1b-List2.dc.html' not in d['boards']:
    d['boards']['R6-M1b-List2.dc.html'] = {'x': 1490, 'y': 6070, 'w': 390, 'h': 844, 'title': 'M1b · Лист приказа v2 (шанс цветом, досье, срок)'}
    d['order'].append('R6-M1b-List2.dc.html')
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('ok')
