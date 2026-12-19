# Генерирует разметку 3D-сцены первого экрана (окна, иконки, телефон) и вставляет в src/index.html внутрь .st-rig. Запуск: python3 landing/v2/src/hero_gen.py
import pathlib, re
SRC = pathlib.Path(__file__).resolve().parent / 'index.html'
# имя, файл, ширина×высота файла, глубина (far/mid/''), задержка входа, период парения, фаза
W = [
 ('prophet','h-prophet',420,236,'mid',.55,6.4,-2),
 ('links','h-links',440,363,'mid',.5,7.0,-1),
 ('cube','h-cube',400,866,'far',.45,7.2,-3),
 ('chron','h-chron',440,485,'mid',.5,6.8,-4),
 ('map','h-map',500,769,'',.6,6.2,-1.4),
]
F = [
 ('samaria','h-samaria',570,533,'',.65,6.6,-3.4),
 ('jesus','h-jesus',480,430,'',.6,7.0,-.8),
 ('formats','h-formats',420,428,'',.8,5.8,-2.2),
]
ICB = [('i0',0,'',5.2),('i1',1,'mid',5.8),('i3',3,'far',6.1),('i4',4,'',5.5),('i5',5,'far',5.0),('i10',10,'mid',5.9),('i11',11,'far',6.3)]
ICF = [('i6',6,'',4.8),('i8',8,'',5.4),('i9',9,'',5.7),('i13',13,'',5.1),('i14',14,'',6.0)]
def win(n,f,w,h,dep,d,bt,bd,extra=''):
    return (f'          <div class="it t-{n} {dep}".strip() style="--d:{d}s"><div class="in"><div class="bob" style="--bt:{bt}s;--bd:{bd}s">{extra}'
            f'<div class="pane"><img src="img/hero/{f}.webp" alt="" width="{w}" height="{h}" loading="eager"><i class="gl"></i></div></div></div></div>').replace(f' {dep}".strip()', (' '+dep if dep else '')+'"')
def ic(n,i,dep,bt,k):
    return f'          <div class="it ic {n}{" "+dep if dep else ""}" style="--d:{.9+k*.05:.2f}s;--i:{i}"><div class="in"><div class="bob" style="--bt:{bt}s;--bd:-{(k*.7)%4:.1f}s"><div class="pane"><i class="ict"></i><i class="gl"></i></div></div></div></div>'
L = []
L += [win(*x) for x in W]
L += [ic(n,i,dep,bt,k) for k,(n,i,dep,bt) in enumerate(ICB)]
L.append('''          <div class="it t-phone" style="--d:0s"><div class="in"><div class="hp" id="hero-phone">
            <i class="hp-b hp-act"></i><i class="hp-b hp-vu"></i><i class="hp-b hp-vd"></i><i class="hp-b hp-pw"></i>
            ''' + ''.join(f'<i class="hp-e" style="--e:{e}"></i>' for e in range(1,15)) + '''
            <div class="hp-f"><div class="hp-s"><img src="img/hero/h-reader.webp" alt="" width="780" height="1688"><i class="hp-g"></i></div><i class="hp-isl"></i></div>
          </div></div></div>''')
L.append('          <div class="it t-mark" style="--d:.75s"><div class="in"><div class="bob" style="--bt:5.6s;--bd:-2.9s"><div class="pane card"><img src="img/hero/h-mark.webp" alt="" width="300" height="301"><i class="gl"></i></div></div></div></div>')
L += [win(*x) for x in F]
L.append(win('quest','h-question',640,415,'',.7,6,-2.6,'<img class="masc" src="assets/guide/w2-think.webp" alt="" width="321" height="360">'))
L += [ic(n,i,dep,bt,k+7) for k,(n,i,dep,bt) in enumerate(ICF)]
body = '\n'.join(L)
s = SRC.read_text()
a = s.index('<div class="st-rig">') + len('<div class="st-rig">')
b = s.index('        </div></div></div></div></div>', a)
s = s[:a] + '\n' + body + '\n' + s[b:]
SRC.write_text(s)
print(len(L), 'elements')
