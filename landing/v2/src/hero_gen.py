# Генерирует разметку 3D-сцены первого экрана (окна, иконки, колода, телефон) и вставляет её в src/index.html внутрь .st-rig.
# Запуск: python3 landing/v2/src/hero_gen.py. Положение окон задаётся в site.css (классы .t-*, .i*).
import pathlib
SRC = pathlib.Path(__file__).resolve().parent / 'index.html'
LUCIDE = {  # иконки lucide (ISC) для игровых плиток
    'gamepad-2': '<line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5"/>',
    'joystick': '<path d="M21 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z"/><path d="M6 15v-2"/><path d="M12 15V9"/><circle cx="12" cy="6" r="3"/>',
}
# окна позади телефона: имя, файл, ширина и высота файла, глубина (far/mid), задержка входа, период и фаза парения
BACK = [
    ('prophet', 'h-prophet', 420, 236, 'mid', .55, 6.4, -2),
    ('samaria', 'h-samaria', 570, 533, 'mid', .5, 6.9, -3.1),
    ('links', 'h-links', 440, 363, 'mid', .5, 7.0, -1),
    ('cube', 'h-cube', 400, 866, 'far', .45, 7.2, -3),
    ('chron', 'h-chron', 440, 485, 'mid', .5, 6.8, -4),
    ('map', 'h-map', 500, 769, '', .6, 6.2, -1.4),
]
FRONT = [
    ('tree', 'h-tree', 440, 508, '', .65, 6.6, -3.4),
    ('jesus', 'h-jesus', 480, 430, '', .6, 7.0, -.8),
    ('formats', 'h-formats', 420, 428, '', .8, 5.8, -2.2),
]
# плитки форматов из img/hc/ics.webp (номер плитки) и игровые плитки (иконка, цвет)
IC_BACK = [('i3', 3, 'far'), ('i4', 4, ''), ('i5', 5, 'far'), ('i10', 10, 'mid'), ('g1', 'joystick', 'mid')]
IC_FRONT = [('i0', 0, ''), ('i8', 8, ''), ('i14', 14, ''), ('g2', 'gamepad-2', '')]
GAME_COLOR = {'joystick': '#F0B44C', 'gamepad-2': '#B8E026'}


def cls(*a):
    return ' '.join(x for x in a if x)


def win(n, f, w, h, dep, d, bt, bd, extra=''):
    return (f'          <div class="{cls("it", "t-" + n, dep)}" style="--d:{d}s"><div class="in"><div class="bob" style="--bt:{bt}s;--bd:{bd}s">{extra}'
            f'<div class="pane"><img src="img/hero/{f}.webp" alt="" width="{w}" height="{h}"><i class="gl"></i></div></div></div></div>')


def ic(n, i, dep, k):
    if isinstance(i, int):
        face, var = '<i class="ict"></i>', f';--i:{i}'
    else:
        face, var = (f'<i class="ict gm" style="--c:{GAME_COLOR[i]}"><svg viewBox="0 0 24 24" aria-hidden="true">{LUCIDE[i]}</svg></i>', '')
    return (f'          <div class="{cls("it", "ic", n, dep)}" style="--d:{.9 + k * .06:.2f}s{var}"><div class="in"><div class="bob" style="--bt:{5 + (k * .37) % 1.4:.2f}s;--bd:-{(k * .7) % 4:.1f}s">'
            f'<div class="pane">{face}<i class="gl"></i></div></div></div></div>')


def deck():
    cards = [('h-card-sever', 'dk1'), ('h-card-numeriy', 'dk2'), ('h-card-fabius', 'dk3')]
    inner = ''.join(f'<div class="pane card {c}"><img src="img/hero/{f}.webp" alt="" width="300" height="301"><i class="gl"></i></div>' for f, c in cards)
    return f'          <div class="it t-deck" style="--d:.75s"><div class="in"><div class="bob" style="--bt:5.6s;--bd:-2.9s">{inner}</div></div></div>'


PHONE = ('          <div class="it t-phone" style="--d:0s"><div class="in"><div class="hp" id="hero-phone">\n'
         '            <i class="hp-b hp-act"></i><i class="hp-b hp-vu"></i><i class="hp-b hp-vd"></i><i class="hp-b hp-pw"></i>\n            '
         + ''.join(f'<i class="hp-e" style="--e:{e}"></i>' for e in range(1, 15)) + '\n'
         '            <div class="hp-f"><div class="hp-s"><div class="hp-scr"><img src="img/hero/h-reader-long.webp" alt="" width="780" height="2728"></div>'
         '<img class="hp-nav" src="img/hero/h-nav.webp" alt="" width="780" height="288"><i class="hp-g"></i></div><i class="hp-isl"></i></div>\n'
         '          </div></div></div>')

L = [win(*x) for x in BACK]
L += [ic(n, i, dep, k) for k, (n, i, dep) in enumerate(IC_BACK)]
L.append(PHONE)
L.append(deck())
L += [win(*x) for x in FRONT]
L.append(win('quest', 'h-question', 640, 415, '', .7, 6, -2.6, '<img class="masc" src="assets/guide/w2-think.webp" alt="" width="321" height="360">'))
L += [ic(n, i, dep, k + len(IC_BACK)) for k, (n, i, dep) in enumerate(IC_FRONT)]

s = SRC.read_text(encoding='utf-8')
a = s.index('<div class="st-rig">') + len('<div class="st-rig">')
b = s.index('        </div></div></div></div></div>', a)
SRC.write_text(s[:a] + '\n' + '\n'.join(L) + '\n' + s[b:], encoding='utf-8')
print(len(L), 'элементов')
