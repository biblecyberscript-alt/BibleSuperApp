import os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P = 'project/R5-K1-Tyanut.dc.html'
s = open(P, encoding='utf-8').read()

# 1. без свечей
i = s.index('  <!-- Свеча на стене слева -->'); j = s.index('  <!-- Шапка -->')
s = s[:i] + s[j:]
s = s.replace('radial-gradient(ellipse 60% 40% at 18% 34%, rgba(255,176,80,.28) 0%, rgba(255,176,80,0) 70%), ', 'radial-gradient(ellipse 70% 45% at 50% 30%, rgba(255,190,110,.12) 0%, rgba(255,190,110,0) 70%), ')

# 2. облачко речи: постоянный размер и место, текст по центру
s = s.replace('.say{position:absolute;left:16px;right:16px;bottom:452px;padding:13px 15px 14px;', '.say{position:absolute;left:16px;right:16px;top:128px;height:246px;box-sizing:border-box;justify-content:center;padding:14px 16px;')

# 3. шкалы: минималистичные значки, заливка снизу по уровню
i = s.index('  <!-- Шкалы'); j = s.index('  <!-- Его реплика')
ICONS = {
 'Храм': ('#9FB0EE', '<path d="M12 4v15M5 6v3a7 7 0 0 0 14 0V6M8.5 6v3a3.5 3.5 0 0 0 7 0V6M8 20h8"/>', 45, True),
 'Народ': ('#8FCBA3', '<path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"/>', 60, False),
 'Казна': ('#E8C15A', '<path d="M9 4h6l-2 3h-2zM7.5 9C5 12 4.5 15.5 5.5 18c.8 2 3 3 6.5 3s5.7-1 6.5-3c1-2.5.5-6-2-9z"/>', 35, False),
 'Армия': ('#EE8E80', '<path d="M20 4l-9.5 9.5M20 4h-4M20 4v4M7 13l4 4M8.5 15.5L4 20"/>', 55, True),
}
cols = []
for name, (c, path, v, hot) in ICONS.items():
    dot = '<span class="dot" style="background: #F6EFE3;"></span>' if hot else '<span class="dot"></span>'
    cols.append(f'''    <div class="sc" data-scale="{name}">{dot}<div class="ic"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(239,230,216,.2)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{path}</svg><div class="fill" style="height: {v}%;"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{path}</svg></div></div><span class="lab" style="color: {c};">{name}</span></div>''')
SC = '  <!-- Шкалы: значки заливаются снизу по уровню, цвет направления -->\n  <div class="scales" role="group" aria-label="Шкалы: Храм 45, Народ 60, Казна 35, Армия 55">\n' + '\n'.join(cols) + '\n  </div>\n\n'
s = s[:i] + SC + s[j:]
s = re.sub(r'\.scales\{[^}]*\}', '.scales{position:absolute;left:44px;right:44px;top:58px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}', s)
s = re.sub(r'\.sc\{[^}]*\}', '.sc{display:flex;flex-direction:column;align-items:center;gap:4px}', s)
s = re.sub(r'\.sh\{[^}]*\}\n', '', s)
s = re.sub(r'\.dot\{[^}]*\}', '.dot{width:6px;height:6px;border-radius:50%}\n.ic{position:relative;width:30px;height:30px}\n.ic svg{position:absolute;left:0;bottom:0}\n.fill{position:absolute;left:0;right:0;bottom:0;overflow:hidden}\n.lab{font:500 9px/11px "JetBrains Mono",monospace;letter-spacing:.08em;text-transform:uppercase}', s)
s = re.sub(r'\.bar\{[^}]*\}\n\.bar i\{[^}]*\}\n', '', s)

# 4. ответ героя: облачко на верхнем крае карты, хвостик уходит вправо за край
i = s.index('  <!-- Ответ героя'); j = s.index('  <!-- Стол с жетонами агентов -->')
s = s[:i] + '''  <!-- Ответ героя: облачко на верхнем крае карты, хвостик уходит вправо — говорит герой «из-за кадра» -->
  <div style="position: absolute; right: 22px; top: 396px;">
    <div style="padding: 10px 16px; border-radius: 18px; background: #F4E6C6; color: #19252A; font: 700 17px/20px Roboto, sans-serif; box-shadow: 0 8px 22px rgba(0,0,0,.4), 0 0 20px rgba(244,230,198,.3); white-space: nowrap;">Не вмешиваться</div>
    <svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true" style="position: absolute; right: -14px; top: 18px;"><path d="M0 0l18 12L0 16z" fill="#F4E6C6"/></svg>
  </div>

''' + s[j:]
open(P, 'w', encoding='utf-8').write(s)

# K2: подсказки — хвостики наружу, к краям экрана
M = 'mk_k.py'
m = open(M, encoding='utf-8').read()
m = m.replace('''  <div style="position: absolute; left: 48px; top: 394px; padding: 7px 12px; border-radius: 16px; border: 1.5px dashed #CDBFA8; background: #2A211B; color: #EFE6D8; font: 500 13px/16px Roboto, sans-serif;">Оставить в казне</div>
  <div style="position: absolute; right: 48px; top: 394px; padding: 7px 12px; border-radius: 16px; border: 1.5px dashed #CDBFA8; background: #2A211B; color: #EFE6D8; font: 500 13px/16px Roboto, sans-serif;">Выписать премию</div>''',
'''  <div style="position: absolute; left: 22px; top: 396px; padding: 7px 12px; border-radius: 16px; border: 1.5px dashed #CDBFA8; background: #2A211B; color: #EFE6D8; font: 500 13px/16px Roboto, sans-serif;">Оставить в казне<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; left: -12px; top: 12px;"><path d="M14 0L0 9l14 3z" fill="#CDBFA8"/></svg></div>
  <div style="position: absolute; right: 22px; top: 396px; padding: 7px 12px; border-radius: 16px; border: 1.5px dashed #CDBFA8; background: #2A211B; color: #EFE6D8; font: 500 13px/16px Roboto, sans-serif;">Выписать премию<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; right: -12px; top: 12px;"><path d="M0 0l14 9L0 12z" fill="#CDBFA8"/></svg></div>''')
# K3: Казна у границы — подсветка значка вместо полосы
m = re.sub(r"k3 = k3\.replace\('<span class=\"sh\".*?\n", '', m)
m = re.sub(r"k3 = k3\.replace\('Казна</span><span class=\"bar\">.*?\n", '', m)
m = m.replace("k3 = k3.replace('width: 45%; background: #9FB0EE', 'width: 65%; background: #9FB0EE').replace('width: 55%; background: #EE8E80', 'width: 50%; background: #EE8E80')",
 "k3 = k3.replace('<div class=\"fill\" style=\"height: 45%;\">', '<div class=\"fill\" style=\"height: 65%;\">').replace('<div class=\"fill\" style=\"height: 35%;\">', '<div class=\"fill\" style=\"height: 12%;\">').replace('<span class=\"lab\" style=\"color: #E8C15A;\">Казна</span>', '<span class=\"lab\" style=\"color: #E8C15A; font-weight: 700;\">Казна !</span>').replace('<div class=\"sc\" data-scale=\"Казна\">', '<div class=\"sc\" data-scale=\"Казна\" style=\"filter: drop-shadow(0 0 6px rgba(232,193,90,.7));\">')")
m = re.sub(r"for a, b in \[\('width: 45%'.*?\n", "for a in ['45%', '60%', '35%', '55%']: k2 = k2.replace(f'<div class=\"fill\" style=\"height: {a};\">', '<div class=\"fill\" style=\"height: 50%;\">')\n", m)
open(M, 'w', encoding='utf-8').write(m)
print('patched')
