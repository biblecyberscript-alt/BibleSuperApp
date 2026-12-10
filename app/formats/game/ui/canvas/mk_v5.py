import os, re, json
# Утверждённые экраны на нарративе v5 «Лестница». Числа — партия 19 «Мытарь» (node sim.mjs --replay 19).
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/project')
m1b = open('R6-M1b-List2.dc.html', encoding='utf-8').read()
CSS0 = re.search(r'<style>(.*?)</style>', m1b, re.S).group(1)
PRE = m1b[:m1b.index('<style>')]
SCRIPT = '</x-dc>' + m1b.split('</x-dc>', 1)[1]
E1 = open('R7-E1-Mysli.dc.html', encoding='utf-8').read()
THINK_CSS = '\n'.join(l for l in re.search(r'<style>(.*?)</style>', E1, re.S).group(1).split('\n') if l.startswith('.think') or l.startswith('.flame'))

CSS = CSS0 + THINK_CSS + '''
.card img{left:0;bottom:0;width:100%;height:100%;object-fit:cover;object-position:50% 0;transform:none}
.think::after{display:none}
.sec{height:44px;padding:0 14px;border:0;border-radius:999px;background:rgba(239,230,216,.1);color:#EFE6D8;font:500 14px Roboto,sans-serif;cursor:pointer}
.meta{font:400 9px/12px 'JetBrains Mono',monospace;letter-spacing:.14em;color:#7A6B5A}
.rule{position:absolute;left:16px;right:16px;top:116px;text-align:center;font:400 11px/14px Roboto,sans-serif;color:#CDBFA8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rule b{font:400 9px/14px 'JetBrains Mono',monospace;letter-spacing:.12em;color:#B3A48D;margin-right:6px}
.say{top:140px;height:234px}
.seal{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#8C5DB4,#4E3466);box-shadow:0 2px 4px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font:900 11px Roboto,sans-serif;color:#E9DDF5}
.purse{display:flex;flex-direction:column;align-items:flex-start;gap:0;line-height:1}
.purse b{font:700 12px 'JetBrains Mono',monospace}
.purse small{font:400 8px 'JetBrains Mono',monospace;letter-spacing:.06em;color:#B3A48D;margin-top:2px}
.delta{position:absolute;font:700 11px 'JetBrains Mono',monospace;color:#F4E6C6;background:rgba(20,14,10,.75);padding:2px 6px;border-radius:8px}
.hero{position:absolute;left:16px;right:16px;top:140px;height:234px;box-sizing:border-box;padding:14px 16px;border-radius:18px;background:#F4E6C6;color:#241C17;box-shadow:0 12px 28px rgba(0,0,0,.35),0 0 22px rgba(244,230,198,.22);display:flex;flex-direction:column;justify-content:center;gap:8px}
.hero p{margin:0;font:italic 400 16px/23px Roboto,sans-serif}
.slip{position:absolute;left:28px;right:28px;top:226px;padding:14px 16px;border-radius:6px;background:#EFE4CF;color:#2A221C;box-shadow:0 12px 26px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:6px}
.prop{display:flex;flex-direction:column;align-items:center;gap:4px;width:66px}
.prop i{width:46px;height:46px;border-radius:10px;background:#E9DCC4;box-shadow:0 4px 8px rgba(0,0,0,.45),inset 0 0 0 1px rgba(42,34,28,.2);display:flex;align-items:center;justify-content:center;transform:rotate(-6deg)}
.prop span{font:500 10px/12px Roboto,sans-serif;color:#EFE6D8;text-align:center}
.desk.poor{background:repeating-linear-gradient(90deg,rgba(0,0,0,.18) 0 1px,transparent 1px 64px),linear-gradient(180deg,#4A3A2C 0,#3C2E22 3px,#30251B 40%,#231A13 100%)}
.hint{position:absolute;top:396px;padding:7px 12px;border-radius:16px;border:1.5px dashed #CDBFA8;background:#2A211B;color:#EFE6D8;font:500 13px/16px Roboto,sans-serif}
'''

ICON = {
 'Начальство': ('#C7A8EC', '<path d="M12 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM9 14.5L7.5 21l4.5-2.5 4.5 2.5-1.5-6.5"/>'),
 'Храм': ('#9FB0EE', '<path d="M12 4v15M5 6v3a7 7 0 0 0 14 0V6M8.5 6v3a3.5 3.5 0 0 0 7 0V6M8 20h8"/>'),
 'Народ': ('#8FCBA3', '<path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"/>'),
 'Казна': ('#E8C15A', '<path d="M9 4h6l-2 3h-2zM7.5 9C5 12 4.5 15.5 5.5 18c.8 2 3 3 6.5 3s5.7-1 6.5-3c1-2.5.5-6-2-9z"/>'),
}
NAMES = list(ICON)
BG = {
 'army': 'radial-gradient(ellipse 80% 60% at 50% 35%, #5A1A14 0%, #3A0F0B 60%, #220806 100%)',
 'boss': 'radial-gradient(ellipse 80% 60% at 50% 35%, #6B4A8C 0%, #45305E 60%, #2A1D3B 100%)',
 'treas': 'radial-gradient(ellipse 80% 60% at 50% 35%, #8A6A22 0%, #5E4716 60%, #3A2B0D 100%)',
 'people': 'radial-gradient(ellipse 80% 60% at 50% 35%, #3F6E52 0%, #2A4B38 60%, #1A2F23 100%)',
 'night': 'radial-gradient(ellipse 80% 60% at 50% 30%, #4A3E33 0%, #2E261F 60%, #1C1712 100%)',
}
PLATE = {'army': ('rgba(26,6,4,', '#E8B4AA'), 'boss': ('rgba(30,20,44,', '#D9C8EE'), 'treas': ('rgba(40,28,8,', '#F1DDA0'), 'people': ('rgba(16,32,22,', '#BFE0CA'), 'night': ('rgba(24,18,13,', '#CDBFA8')}
IMG = {'ammon': '/_blob/bee4d514c24bdd4b1f849d166a5ec16b', 'lucius': '/_blob/7cb892be6b4ad090bdf1646a75c0c399', 'quintus': '/_blob/8b227ad27ce9195df8ebd289fee5f4d0', 'severus': '/_blob/bbf113a616092979443e00e3b0352cc9', 'sabinus': '/_blob/d6251db5a67ea982ffb30a6d25ac32fb', 'guard': '/_blob/7e249fe0603e4318b19d1f0c4b6961a5', 'fabius': '/_blob/99be6a95d6676a8f4aa6e9c3f0a29573', 'bravus': '/_blob/58a8fbd51e24465055c458942712d5ff', 'numeriy': '/_blob/cf26b7c5f256bb9e848d24a8cf678722', 'narod': '/_blob/a1691b5325f30f1765b0b2832fc6cbbb'}
PROPI = {
 'doc': '<path d="M7 3h7l4 4v14H7zM14 3v4h4M9.5 12h6M9.5 15.5h6"/>',
 'sack': '<path d="M8 5h8l-1.5 3h-5zM7 9c-2.5 3-3 7-1.5 9.5C6.5 20.5 9 21 12 21s5.5-.5 6.5-2.5C20 16 19.5 12 17 9z"/>',
 'tag': '<path d="M4 12V4h8l8 8-8 8zM8 8h.01"/>',
 'book': '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/>',
}
DAY = 'radial-gradient(ellipse 70% 45% at 50% 30%, rgba(255,190,110,.12) 0%, rgba(255,190,110,0) 70%), radial-gradient(ellipse 120% 80% at 50% 20%, #3A2F28 0%, #241C17 60%, #17110D 100%)'
EVE = 'radial-gradient(ellipse 60% 35% at 50% 62%, rgba(255,170,90,.22) 0%, rgba(255,170,90,0) 70%), radial-gradient(ellipse 120% 80% at 50% 30%, #2A221D 0%, #1A1410 60%, #0F0B08 100%)'
TOLL = 'radial-gradient(ellipse 70% 45% at 50% 30%, rgba(255,200,130,.10) 0%, rgba(255,200,130,0) 70%), radial-gradient(ellipse 120% 80% at 50% 20%, #3B342A 0%, #26211A 60%, #18140F 100%)'

def scales(v, dots=(), glow=(), out=()):
    cols = []
    for i, n in enumerate(NAMES):
        c, p = ICON[n]
        st = ' style="filter: drop-shadow(0 0 7px %s);"' % (c + 'CC') if i in glow else ''
        cls = 'sc out' if i in out else 'sc'
        dot = '<span class="dot" style="background: #F6EFE3;"></span>' if i in dots else '<span class="dot"></span>'
        svg = lambda col: f'<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="{col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{p}</svg>'
        cols.append(f'    <div class="{cls}" data-scale="{n}"{st}>{dot}<div class="ic">{svg("rgba(239,230,216,.2)")}<div class="fill" style="height: {max(0, min(100, v[i]))}%;">{svg(c)}</div></div><span class="lab" style="color: {c};">{n}</span></div>')
    al = ', '.join(f'{n} {v[i]}' for i, n in enumerate(NAMES))
    return f'  <div class="scales" role="group" aria-label="Шкалы: {al}">\n' + '\n'.join(cols) + '\n  </div>\n'

def head(title, bg, post, purse, sub, case, rule, sc):
    ps = f'{purse}' if purse >= 0 else f'−{-purse}'
    subh = f'<small>{sub}</small>' if sub else ''
    return PRE.replace(re.search(r'<title>.*?</title>', PRE).group(0), f'<title>{title}</title>') + '<style>' + CSS + '''</style>
</helmet>
<div style="width: 390px; height: 844px; position: relative; overflow: hidden; color: #EFE6D8; font-family: Roboto, system-ui, sans-serif; background: ''' + bg + f''';">

  <!-- Шапка v5: имя, должность; кошелёк семьи и копилка; дело; дневник -->
  <div style="position: relative; display: flex; align-items: center; gap: 2px; padding: 8px 10px 0 6px;">
    <button class="hb" aria-label="Меню" style="color: #CDBFA8;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <div style="flex-grow: 1; display: flex; flex-direction: column; gap: 1px;">
      <span style="font: 700 15px/18px Roboto, sans-serif;">Агафон</span>
      <span style="font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .12em; color: #B3A48D;">{post}</span>
    </div>
    <button class="hb" aria-label="Кошелёк: {ps} денариев"><span class="chip" style="gap: 7px; padding: 0 12px 0 9px;"><svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true"><ellipse cx="9" cy="15.5" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="14" rx="7" ry="2.6" fill="#E8C15A"/><ellipse cx="9" cy="11" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="9.5" rx="7" ry="2.6" fill="#F2D27A"/><ellipse cx="9" cy="9.5" rx="4" ry="1.2" fill="none" stroke="#B8902E" stroke-width=".9"/><ellipse cx="15.5" cy="16" rx="5.5" ry="2.2" fill="#8A6A22"/><ellipse cx="15.5" cy="14.6" rx="5.5" ry="2.2" fill="#E8C15A"/></svg><b style="font: 700 15px JetBrains Mono, monospace; color: #F6E3A8;">{ps}</b></span></button>
    <button class="hb" aria-label="Дело"><span class="chip" style="padding: 0 9px;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></span></button>
    <button class="hb" aria-label="Дневник"><span class="chip" style="padding: 0 9px;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/></svg></span></button>
  </div>

''' + sc + f'''  <div class="rule">{rule}</div>

'''

def say(text, ask, quote=None, meta=None):
    q = ''
    if quote:
        q = f'<p style="font: italic 400 14px/20px Roboto, sans-serif; color: #2A221C;"><span style="color: #7A6B5A;">{quote[0]}</span> «{quote[1]}»</p>\n    '
    m = f'<span class="meta">{meta}</span>\n    ' if meta else ''
    a = f'<p style="font: 700 19px/25px Roboto, sans-serif;">{ask}</p>\n    ' if ask else ''
    return f'''  <div class="say">
    {m}<p style="font: 400 14px/20px Roboto, sans-serif; color: #4A3F35;">{text}</p>
    {q}{a}<svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true" style="position: absolute; left: 50%; bottom: -13px; margin-left: -13px;"><path d="M0 0h26L13 14z" fill="#F1E9DC"/></svg>
  </div>
'''
DECK = '''  <div class="back" style="transform: translate(-3px, 10px) rotate(-3deg);"><i></i></div>
  <div class="back" style="transform: translate(2px, 5px) rotate(2deg);"><i></i></div>
'''
def card(kind, img, role, name, tf='', inner=''):
    pc, nc = PLATE[kind]
    im = f'<img src="{IMG[img]}" alt="{(role + " " + name).strip()}">' if img else ''
    nm = f'<span style="font: 500 13px/16px Roboto, sans-serif; color: {nc};">{name}</span>' if name else ''
    t = f' transform: {tf}; transform-origin: 50% 140%;' if tf else ''
    return f'''  <div class="card" style="background: {BG[kind]};{t}">
    {im}{inner}
    <div class="plate" style="background: linear-gradient(180deg, {pc}0) 0%, {pc}.92) 50%);"><span style="font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;">{role}</span>{nm}</div>
  </div>
'''
def reply(label, side):
    if side == 'right':
        return f'''  <div style="position: absolute; right: 22px; top: 396px;">
    <div style="padding: 10px 16px; border-radius: 18px; background: #F4E6C6; color: #19252A; font: 700 17px/20px Roboto, sans-serif; box-shadow: 0 8px 22px rgba(0,0,0,.4), 0 0 20px rgba(244,230,198,.3); white-space: nowrap;">{label}</div>
    <svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true" style="position: absolute; right: -14px; top: 18px;"><path d="M0 0l18 12L0 16z" fill="#F4E6C6"/></svg>
  </div>
'''
    return f'''  <div style="position: absolute; left: 22px; top: 396px;">
    <div style="padding: 10px 16px; border-radius: 18px; background: #F4E6C6; color: #19252A; font: 700 17px/20px Roboto, sans-serif; box-shadow: 0 8px 22px rgba(0,0,0,.4), 0 0 20px rgba(244,230,198,.3); white-space: nowrap;">{label}</div>
    <svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true" style="position: absolute; left: -14px; top: 18px;"><path d="M18 0L0 12l18 4z" fill="#F4E6C6"/></svg>
  </div>
'''
def prop(icon, name):
    return f'<div class="prop" aria-label="На столе: {name}"><i><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4A3F35" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{PROPI[icon]}</svg></i><span>{name}</span></div>'
TOKENS = [('П', 'Прискус', 290), ('Ф', 'Фабий', 180), ('П', 'Парвус', 160), ('Ф', 'Феликс', 40)]
def desk_dep(icon, name):
    toks = ''.join(f'<button class="tok" aria-label="{n}, рейтинг {r}"><span class="coin">{i}</span><span class="tn">{n}</span><span class="ts">★ {r}</span></button>' for i, n, r in TOKENS)
    return f'''  <!-- Стол заместителя: предмет посетителя + жетоны агентов -->
  <div class="desk"></div>
  <div style="position: absolute; left: 10px; right: 10px; bottom: 18px; display: flex; align-items: flex-end; justify-content: center; gap: 12px;">
    {prop(icon, name)}<span style="width: 1px; height: 60px; background: rgba(239,230,216,.14);"></span>{toks}
  </div>
'''
def desk_poor(icon, name):
    return f'''  <!-- Стол заставы: беднее, агентов нет, только предмет посетителя -->
  <div class="desk poor"></div>
  <div style="position: absolute; left: 0; right: 0; bottom: 24px; display: flex; justify-content: center;">{prop(icon, name)}</div>
'''
HEADS = {'Прискус': '/_blob/0d08b5b051c949cb9cfc0c858f59c175', 'Фабий': '/_blob/46c2690dabb5007d3e5a6d409d51b253',
         'Парвус': '/_blob/ada361dac16f1133ad9497939db24560', 'Феликс': '/_blob/e23258da4a241714835ebe4f0357ad11'}
def faces(s):
    import re
    OP = ' opacity: .4;'
    def coin(m):
        u = HEADS.get(m.group(5))
        if not u: return m.group(0)
        op = OP if 'dashed' in m.group(1) else ''
        return f'<span class="coin"{m.group(1)}><img src="{u}" alt="" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;{op}"></span>{m.group(3)}<span class="tn"{m.group(4)}>{m.group(5)}</span>'
    s = re.sub(r'<span class="coin"([^>]*)>(.)</span>(\s*)<span class="tn"([^>]*)>([А-Яа-я]+)</span>', coin, s)
    def ini(m):
        u = HEADS.get(m.group(3))
        if not u: return m.group(0)
        return f'<img src="{u}" alt="" style="position: absolute; left: 50%; top: 6px; width: 46px; height: 46px; margin-left: -23px; border-radius: 50%; object-fit: cover;"><b{m.group(2)}>{m.group(3)}</b>'
    s = re.sub(r'<span class="ini"([^>]*)>.</span><b([^>]*)>([А-Яа-я]+)</b>', ini, s)
    return s
def save(n, s, t):
    open(n, 'w', encoding='utf-8').write(faces(s) + '</div>\n' + SCRIPT.replace('</x-dc>', '</x-dc>', 1))
    print('ok', n)
END = '</div>\n'

S0 = [50, 50, 50, 50]
RULE1 = '<b>СМЕНА 1 · {}</b>Прилагать смету к каждому расходу.'
BR = ('Докладываю: сметы нет. Старшины внесли премию в домашние счета. Кошель для тебя уже на ордере, заместитель.', 'Проведёшь премию без сметы?')
NU = ('К списанию весь нижний ряд мешков. У шурина сухое зерно втридорога. За печать сегодня тебе пятьдесят.', 'Подпишешь закупку у моего шурина?')

# V1 · Покой, первая карта (dep1_premium)
s = head('V1 · Стол: первая карта', DAY, 'ЗАМЕСТИТЕЛЬ', 80, None, 0, RULE1.format('1/6'), scales(S0))
s += say(*BR) + DECK + card('army', 'bravus', 'Центурион', 'Бравус')
s += '<div class="hint" style="left: 22px;">Дождаться сметы<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; left: -12px; top: 12px;"><path d="M14 0L0 9l14 3z" fill="#CDBFA8"/></svg></div>\n'
s += '<div class="hint" style="right: 22px;">Выдать премию<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; right: -12px; top: 12px;"><path d="M0 0l14 9L0 12z" fill="#CDBFA8"/></svg></div>\n'
s += desk_dep('doc', 'ордер старшин')
save('R12-V1-Pokoy.dc.html', s, '')

# V2 · Тянут влево (dep1_grain_contract)
s = head('V2 · Стол: тянут влево', DAY, 'ЗАМЕСТИТЕЛЬ', 65, None, 0, RULE1.format('2/6'), scales([50, 50, 55, 60], dots=(2, 3)))
s += say(*NU) + DECK + card('treas', 'numeriy', 'Казначей', 'Нумерий', 'translateX(-22px) rotate(-7deg)')
s += reply('Собрать предложения', 'left') + desk_dep('sack', 'мокрый мешок')
save('R12-V2-Tyanut.dc.html', s, '')

# V3 · После хода: исход репликой outcomeBy
s = head('V3 · Исход репликой', DAY, 'ЗАМЕСТИТЕЛЬ', 0, 'ЗА ХОД −65', 1, RULE1.format('2/6'), scales([50, 50, 65, 70], glow=(2, 3)))
s += say('К оплате — сухой склад. Новые цены можно ждать без дождя.', None, meta='КАЗНАЧЕЙ НУМЕРИЙ').replace('font: 400 14px/20px Roboto, sans-serif; color: #4A3F35;', 'font: 700 19px/26px Roboto, sans-serif; color: #2A221C;')
s += DECK + card('treas', 'numeriy', 'Казначей', 'Нумерий', 'translate(-150px, 30px) rotate(-16deg)')
s += desk_dep('sack', 'мокрый мешок')
save('R12-V3-Iskhod.dc.html', s, '')

# V4 · Исход записью журнала (dep1_pilate_letter → «Внести залог»)
LET_INNER = '''<div style="position: absolute; inset: 14px; border: 1px solid rgba(42,34,28,.22); border-radius: 12px;"></div>
    <span class="seal" style="position: absolute; left: 26px; top: 26px;">P</span>
    <span style="position: absolute; left: 26px; right: 26px; top: 74px; font: italic 400 13px/18px Roboto, sans-serif; color: #4A3F35;">Сбор за масло забери сегодня. На просьбе об отсрочке три печати…</span>'''
s = head('V4 · Исход записью журнала', DAY, 'ЗАМЕСТИТЕЛЬ', -25, 'ЗА ХОД −35', 2, RULE1.format('6/6'), scales([65, 65, 70, 80], glow=(1, 2, 3)))
s += '''  <!-- Без говорящего: канцелярская строка журнала -->
  <div class="slip"><span class="meta">ЖУРНАЛ</span><p style="margin: 0; font: 500 16px/23px Roboto, sans-serif;">Отсрочка предоставлена под личное поручительство.</p></div>
'''
s += DECK + '''  <div class="card" style="background: #EFE4CF; color: #2A221C; transform: translate(150px, 30px) rotate(16deg); transform-origin: 50% 140%;">
    ''' + LET_INNER + '''
    <div class="plate"><span style="font: 900 19px/21px Roboto, sans-serif; text-transform: uppercase;">Письмо префекта</span><span style="font: 500 13px/16px Roboto, sans-serif; color: #6B5E50;">Пилат</span></div>
  </div>
''' + desk_dep('doc', 'три печати')
save('R12-V4-Zhurnal.dc.html', s, '')

# V5 · Карта без выбора: звонок (notice_treasury_high)
HOOD = '<svg width="150" height="170" viewBox="0 0 150 170" aria-hidden="true" style="position: absolute; left: 50px; bottom: 0;"><path d="M75 8c-30 0-48 26-48 58 0 18 6 30 12 38-26 10-39 30-39 66h150c0-36-13-56-39-66 6-8 12-20 12-38 0-32-18-58-48-58z" fill="#15110D"/><path d="M75 40c-16 0-24 14-24 32s9 30 24 30 24-12 24-30-8-32-24-32z" fill="#2A221B"/></svg>'
s = head('V5 · Звонок', DAY, 'ЗАМЕСТИТЕЛЬ', 10, None, 2, RULE1.format('5/6'), scales([65, 40, 60, 85], glow=(3,)))
s += say('Заявка ревизора. Для сверки последней строки прихода затребован стол под вторую книгу.', None, meta='СВОЙ ЧЕЛОВЕК')
s += DECK + card('night', None, 'Свой человек', '', '', HOOD)
s += '  <span style="position: absolute; left: 0; right: 0; top: 668px; text-align: center; font: 400 9px/12px \'JetBrains Mono\', monospace; letter-spacing: .14em; color: #B3A48D;">НАЖАТЬ — ДАЛЬШЕ</span>\n'
s += desk_dep('doc', 'вторая книга').replace('<div class="desk"></div>', '<div class="desk"></div>').replace('bottom: 18px; display: flex; align-items: flex-end', 'bottom: 12px; display: flex; align-items: flex-end')
save('R12-V5-Zvonok.dc.html', s, '')

# V6 · Выписка на нижней должности (toll3_cana, мытарь)
s = head('V6 · Выписка: слух о Христе', TOLL, 'МЫТАРЬ', 23, 'ЛЕЧЕНИЕ ✓', 10, '<b>СМЕНА 3 · 6/7</b>Сверять расписку с числом мешков.', scales([50, 55, 45, 50], dots=(0, 2, 3)))
s += say('Я вёз вино из Каны, где вода на свадьбе стала вином. Теперь в Капернауме говорят о выздоровлении сына царедворца.', 'Спросите, где Он, или заверите бирку?', ('Завдей передаёт со слов слуг царедворца:', 'пойди, сын твой здоров.')).replace('font: 700 19px/25px', 'font: 700 17px/23px')
s += DECK + card('people', 'narod', 'Виноторговец', 'Завдей', 'translateX(-22px) rotate(-7deg)')
s += reply('Спросить, где Он', 'left') + desk_poor('tag', 'бирка из Каны')
save('R12-V6-Vypiska.dc.html', s, '')

# V7 · Лист приказа (M1b) на v5: приказ А из карты каменщика
sheet = m1b[m1b.index('  <!-- Лист приказа'):m1b.index('  <!-- Стол: свободные агенты')]
sheet = sheet.replace('ПРИКАЗ · ЦЕНТУРИОН БРАВУС', 'ПРИКАЗ А · ПО ПРОСЬБЕ КАМЕНЩИКА').replace('<h2 style="margin: 0; font: 900 24px/26px Roboto, sans-serif;">Собрать показания</h2>', '<h2 style="margin: 0; font: 900 22px/25px Roboto, sans-serif;">Приказ о розыске подрядчика</h2>')
sheet = sheet.replace('aria-label="Приказ: собрать показания"', 'aria-label="Приказ о розыске подрядчика"').replace('top: 128px; height: 506px', 'top: 140px; height: 494px').replace('(раскрылся из карты Бравуса)', '(раскрылся из карты каменщика)')
desk = m1b[m1b.index('  <!-- Стол: свободные агенты'):m1b.rindex('</div>\n</x-dc>')]
s = head('V7 · Лист приказа', DAY, 'ЗАМЕСТИТЕЛЬ', -20, None, 1, RULE1.format('3/6'), scales([55, 60, 65, 70])) + DECK + sheet + desk
save('R12-V7-Prikaz.dc.html', s, '')

# V8 · Дом 2: мысль (home_2, после перевода на заставу)
LAMP = '''<span class="flame" style="top: 40px; left: 64px;"></span>
    <div style="position: absolute; left: 52px; top: 70px; width: 42px; height: 22px; border-radius: 50% 50% 40% 40%; background: linear-gradient(180deg,#B48A55,#7A5A33); box-shadow: 0 10px 18px rgba(0,0,0,.5);"></div>
    <div style="position: absolute; left: 112px; top: 54px; width: 104px; height: 120px; background: #EFE4CF; border-radius: 3px; transform: rotate(5deg); box-shadow: 0 10px 20px rgba(0,0,0,.5); padding: 12px; box-sizing: border-box;"><span class="meta" style="font-size: 8px;">ЛЕКАРСКАЯ<br>ЗАПИСКА</span><div style="margin-top: 10px; height: 2px; background: rgba(42,34,28,.25); box-shadow: 0 9px 0 rgba(42,34,28,.2), 0 18px 0 rgba(42,34,28,.2), 0 27px 0 rgba(42,34,28,.2);"></div></div>'''
T = ['Я уже знаю цену лекаря. Сколько надежды я отдам за слова с чужой дороги?', 'Я не знаю, где Он. К кому мне идти за вестью?', 'Я сначала отложу на хлеб и лекаря. Утром смогу подумать о дороге.']
s = head('V8 · Дом: мысль', EVE, 'МЫТАРЬ · ДОМ', 34, 'ЛЕЧЕНИЕ ✓', 4, '<b>ДОМ 2</b>После перевода на заставу', scales([50, 50, 50, 60]))
s += '''  <!-- Голос героя: облачко цвета «Свеча», хвостик за край — говорит он сам -->
  <div class="hero">
    <p>Я отвёз семью к заставе под Иерихоном. Чашки завернул в свой дорожный плащ.</p>
    <p>Я разложил у лампы лекарскую записку и месячный счёт.</p>
    <svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true" style="position: absolute; right: -14px; bottom: 30px;"><path d="M0 0l18 12L0 16z" fill="#F4E6C6"/></svg>
  </div>
''' + DECK + card('night', None, 'О чём вы думаете', '', '', LAMP).replace('font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;">О чём вы думаете', "font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #CDBFA8;\">О ЧЁМ ВЫ ДУМАЕТЕ")
s += '''  <div class="desk poor"></div>
  <div role="radiogroup" aria-label="Мысль для дневника" style="position: absolute; left: 16px; right: 16px; bottom: 14px; display: flex; flex-direction: column; gap: 8px;">
''' + ''.join(f'    <button class="think{" on" if i == 2 else ""}" role="radio" aria-checked="{"true" if i == 2 else "false"}" style="font-size: 13px; line-height: 17px; padding: 8px 12px;">{t}</button>\n' for i, t in enumerate(T)) + '  </div>\n'
save('R12-V8-Dom.dc.html', s, '')

# V9 · Концовка «Дело с именем» (ending_toll), последний кадр последовательности
FOLDER = '''<span class="flame" style="top: 22px; left: 186px;"></span>
    <div style="position: absolute; left: 30px; top: 40px; width: 186px; height: 128px; border-radius: 4px 10px 10px 10px; background: linear-gradient(180deg,#D8C39A,#BFA77C); box-shadow: 0 18px 30px rgba(0,0,0,.6); transform: rotate(-3deg);"><div style="position: absolute; left: 0; top: -12px; width: 76px; height: 14px; border-radius: 6px 6px 0 0; background: #CDB78E;"></div><div style="position: absolute; left: 16px; right: 16px; top: 34px; padding: 10px; background: #F4ECDC; border-radius: 3px; font: 900 20px/22px Roboto, sans-serif; text-transform: uppercase; text-align: center; color: #2A221C;">Иисус</div></div>'''
s = head('V9 · Концовка «Дело с именем»', EVE, 'МЫТАРЬ', 3, 'ЛЕЧЕНИЕ ✕', 14, '<b>КОНЦОВКА · 19 РЕШЕНИЙ</b>Застава у иорданской переправы', scales([35, 60, 60, 40]))
s += '''  <div class="hero" style="gap: 7px;">
    <span class="meta">ДЕЛО С ИМЕНЕМ · 4 / 4</span>
    <p>Я положил выписку рядом со счётом. Я оставлю место для показания очевидца.</p>
    <p>Я спрошу о Нём у следующего обоза из Галилеи.</p>
    <span style="display: flex; gap: 5px;" aria-hidden="true"><i style="width: 6px; height: 6px; border-radius: 50%; background: #241C17;"></i><i style="width: 6px; height: 6px; border-radius: 50%; background: #241C17;"></i><i style="width: 6px; height: 6px; border-radius: 50%; background: #241C17;"></i><i style="width: 6px; height: 6px; border-radius: 50%; background: #241C17;"></i></span>
    <svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true" style="position: absolute; right: -14px; bottom: 30px;"><path d="M0 0l18 12L0 16z" fill="#F4E6C6"/></svg>
  </div>
''' + DECK + card('night', None, 'Дело с именем', 'Иисус · запись Д14', '', FOLDER)
s += '''  <div class="desk poor"></div>
  <div style="position: absolute; left: 16px; right: 16px; bottom: 18px; display: flex; flex-direction: column; gap: 8px;">
    <button class="btn" style="width: 100%;">Читать Ин 5</button>
    <div style="display: flex; gap: 8px;"><button class="sec" style="flex: 1;">Открыть дело</button><button class="sec" style="flex: 1;">Сыграть заново</button></div>
  </div>
'''
save('R12-V9-Konec.dc.html', s, '')

d = json.load(open('canvas.json', encoding='utf-8'))
B = [('R12-V1-Pokoy', 'V1 · Стол: первая карта (K2 → v5)'), ('R12-V2-Tyanut', 'V2 · Тянут влево (K1 → v5)'), ('R12-V3-Iskhod', 'V3 · Исход репликой (K3 → v5)'), ('R12-V4-Zhurnal', 'V4 · Исход записью журнала'), ('R12-V5-Zvonok', 'V5 · Карта без выбора: звонок (K4 → v5)'),
     ('R12-V6-Vypiska', 'V6 · Выписка: мытарь, слух о Христе'), ('R12-V7-Prikaz', 'V7 · Лист приказа (M1b → v5)'), ('R12-V8-Dom', 'V8 · Дом 2: мысль (E1 → v5)'), ('R12-V9-Konec', 'V9 · Концовка «Дело с именем» (F3 → v5)')]
for i, (n, t) in enumerate(B):
    n += '.dc.html'
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * (i % 5), 'y': 13354 + 1110 * (i // 5), 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
    else:
        d['boards'][n]['title'] = t
d['notes']['r12'] = {'x': 0, 'y': 13104, 'text': 'Утверждённое на нарративе v5 «Лестница» · партия «Мытарь» (sim --replay 19): числа шкал и кошелька из прогона', 'kind': 'title1', 'maxW': 2270}
d['notes']['legend5'] = {'x': 2350, 'y': 13354, 'w': 360, 'fill': 'orange', 'text': 'v5: шкалы Начальство · Храм · Народ · Казна (Армии нет; значок Начальства — печать, пурпур).\n\nФон карты (допущение, на утверждение): по стороне говорящего — Начальство/Рим пурпур (Бравус, Пилат, Квинт), Храм синий, Народ зелёный, Казна золото (Нумерий), свои и звонки — тёмный.\n\nГолоса: говорящий — бумажное облачко; герой — «Свеча» (подписи свайпов, дом, концовка); без говорящего — бумажная строка «Журнал».\n\nСтол: предмет посетителя слева, жетоны агентов только у заместителя; ниже по лестнице стол беднее.\n\nКошелёк в шапке — денарии семьи; под ним копилка «Рим N/600» до перевода и «Лечение ✓/✕» после.'}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('canvas ok')
