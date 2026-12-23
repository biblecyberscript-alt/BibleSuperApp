# Схемы блока «Проблема → решение» для лендинга v2.
# Запуск: python3 schemes.py  →  пишет gen/schemes.json (6 SVG: p1 s1 p2 s2 p3 s3).
# Иконки — Lucide (ISC License, lucide.dev), берутся из /tmp/luc/package/icons/.
# Сетка рисунка 400×260: на телефоне схема ≈310 px шириной, подписи 16.5 ед. → не мельче 12.5 px.
import re, json, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
LUC = pathlib.Path('/tmp/luc/package/icons')
CACHE = HERE / 'gen' / 'lucide.json'   # чтобы сборка работала и без /tmp/luc
FS = 16.5                              # кегль подписей в единицах рисунка

_icons = json.loads(CACHE.read_text()) if CACHE.exists() else {}

def ip(n):
    if n not in _icons:
        s = (LUC / (n + '.svg')).read_text()
        _icons[n] = ''.join(re.findall(r'<(?:path|circle|rect|line|polyline|polygon|ellipse)[^>]*/>', s))
    return _icons[n]

def I(n, x, y, s=20, c='p-ic'):
    return '<g class="%s" transform="translate(%g %g) scale(%g)">%s</g>' % (c, x - s / 2, y - s / 2, s / 24, ip(n))

def R(x, y, w, h, r=10, c='p-win', extra=''):
    return '<rect class="%s" x="%g" y="%g" width="%g" height="%g" rx="%g"%s/>' % (c, x, y, w, h, r, extra)

def T(x, y, s, c='p-tx', a='start'):
    return '<text class="%s" x="%g" y="%g" text-anchor="%s">%s</text>' % (c, x, y, a, s)

def P(d, c='p-path', extra=''):
    return '<path class="%s" d="%s"%s/>' % (c, d, extra)

def C(x, y, r, c):
    return '<circle class="%s" cx="%g" cy="%g" r="%g"/>' % (c, x, y, r)

LW = [.92, .78, .86, .64, .9, .72, .84, .58, .88, .7, .8, .66, .9, .76]
def lines(x, y, w, n, step=15, c='p-tl', seed=0, skip=()):
    return ''.join(R(x, y + i * step, w * LW[(i + seed) % len(LW)], 5, 2.5, c) for i in range(n) if i not in skip)

def svg(body, label, key):
    return ('<svg class="sc sc-%s" viewBox="0 0 400 260" role="img" aria-label="%s">' % (key, label)) + body + '</svg>'

# ---------- 01 · проблема: пять инструментов — пять отдельных окон на разных сайтах ----------
def win(x, y, rot, icon, label, w=164, h=66, k=0):
    cx, cy = x + w / 2, y + h / 2
    return ('<g class="p-float f%d" style="--r:%gdeg"><g transform="rotate(%g %g %g)">' % (k, rot, rot, cx, cy)
            + R(x, y, w, h, 11, 'p-win') + P('M%g %gH%g' % (x, y + 18, x + w), 'p-bar')
            + ''.join(C(x + 12 + i * 8, y + 9, 2.4, 'p-dot') for i in range(3))
            + R(x + 42, y + 6, 70, 6, 3, 'p-pill')
            + I(icon, x + 24, y + 43, 20) + T(x + 44, y + 49, label) + '</g></g>')

W1 = [(8, 12, -5, 'map', 'Карта'), (228, 4, 4, 'users', 'Персонажи'), (118, 98, -2, 'compass', 'Путеводитель'),
      (6, 182, 3, 'palette', 'Иллюстрации'), (226, 180, -4, 'gamepad-2', 'Игры')]
hop = P('M90 46C150 70 160 120 198 131S300 60 312 40C330 90 320 170 306 214S150 250 88 214', 'p-hop')
p1 = svg(hop + ''.join(win(*w, k=i) for i, w in enumerate(W1))
         + '<g class="p-cur">' + I('mouse-pointer-2', 206, 246, 22, 'p-ic p-ic-hi') + '</g>',
         'Пять инструментов открыты в пяти разных окнах и на разных сайтах; приходится прыгать между ними', 'p1')

# ---------- 01 · решение: те же инструменты подключены к главе Ин 4 ----------
page = R(14, 12, 156, 236, 14, 's-page') + T(32, 42, 'Ин 4', 's-ref') \
    + lines(32, 58, 120, 12, 15, 's-tl', skip=(0, 2, 5, 7, 10)) \
    + ''.join(R(32, 58 + k * 15, 120 * LW[k % len(LW)], 5, 2.5, 's-hl') for k in (0, 2, 5, 7))
plugs, wires = '', ''
VY = [58, 88, 133, 163, 208]
for i, (ic, lab) in enumerate([('map', 'Карта'), ('users', 'Персонажи'), ('compass', 'Путеводитель'), ('palette', 'Иллюстрации'), ('gamepad-2', 'Игры')]):
    y = 14 + i * 47; py = y + 19; on = i < 4
    plugs += R(214, y, 176, 38, 10, 's-plug' if on else 's-plug off') + I(ic, 236, py, 20, 's-ic' if on else 'p-ic') + T(256, py + 6, lab, 's-tx' if on else 'p-tx')
    if on:
        vy = VY[i] + 2.5
        wires += P('M170 %gC194 %g 190 %g 214 %g' % (vy, vy, py, py), 's-con d') + C(170, vy, 3.2, 's-port') + C(214, py, 3.2, 's-port')
    else:
        plugs += R(358, py - 8, 22, 16, 8, 's-tog') + C(366, py, 5, 's-togk')
s1 = svg(page + wires + plugs, 'Те же инструменты подключены прямо к тексту главы Иоанна 4; один инструмент выключен — набор выбираете вы', 's1')

# ---------- 02 · проблема: между автором и читателями — стена «сделай целое приложение» ----------
wall = ''
for i, (ic, lab) in enumerate([('smartphone', 'Своё приложение'), ('server', 'Сервер'), ('key-round', 'Аккаунты и вход'), ('scroll-text', 'Тексты переводов'), ('store', 'Публикация')]):
    y = 13 + i * 46
    wall += R(94, y, 208, 40, 9, 'p-brick') + I(ic, 116, y + 20, 19) + T(136, y + 26, lab)
p2 = svg(C(40, 124, 27, 'p-node') + I('pen-line', 40, 124, 22) + T(40, 178, 'Автор', 'p-tx', 'middle')
         + P('M70 124H86', 'p-hop') + P('M89 112V136', 'p-stop')
         + wall
         + ''.join(C(352, y, 19, 'p-node dim') + I('user-round', 352, y, 18, 'p-ic dim') for y in (62, 124, 186))
         + T(352, 238, 'Читатели', 'p-tx', 'middle') + P('M306 124H328', 'p-hop'),
         'Чтобы выпустить свой формат, автору приходится строить целое приложение: сервер, аккаунты, тексты переводов, публикацию. До читателей он так и не доходит', 'p2')

# ---------- 02 · решение: автор публикует в Мастерской, читатели подключают в один клик ----------
rows = ''
for i, (ic, lab, hot) in enumerate([('map', 'Карта', 0), ('sparkles', 'Ваш формат', 1), ('palette', 'Иллюстрации', 0)]):
    y = 62 + i * 54
    rows += R(106, y, 166, 44, 10, 's-row hot' if hot else 's-row') + I(ic, 128, y + 22, 19, 's-ic' if hot else 's-ic mute') + T(146, y + 28, lab, 's-tx' if hot else 's-tx mute')
ws = R(92, 12, 194, 236, 16, 's-page') + I('store', 116, 38, 20, 's-ic') + T(136, 44, 'Мастерская', 's-tx b') + rows
rd = ''
for y in (62, 138, 214):
    rd += P('M272 138C300 138 300 %g 326 %g' % (y, y), 's-con d') + C(348, y, 20, 's-node') + I('user-round', 348, y, 18, 's-ic') \
        + C(363, y - 15, 8, 's-plus') + I('plus', 363, y - 15, 11, 's-ic dk')
s2 = svg(C(38, 138, 26, 's-node') + I('pen-line', 38, 138, 22, 's-ic') + T(38, 190, 'Автор', 's-tx', 'middle')
         + P('M64 138C84 138 88 138 106 138', 's-con d') + C(106, 138, 3.2, 's-port') + ws + rd,
         'Автор публикует формат в Мастерской, читатели подключают его в один клик', 's2')

# ---------- 03 · проблема: чужая вставка между строк Писания ----------
pg = R(118, 12, 172, 236, 14, 'p-win') + T(136, 42, 'Ин 4', 'p-ref') + lines(136, 58, 134, 3, 15) + lines(136, 184, 134, 4, 15, seed=5)
ins = R(108, 104, 186, 64, 10, 'p-ins') + I('user-round', 132, 136, 20, 'p-ic p-ic-hi') \
    + P('M152 126c8-5 13 5 21 0s13 5 21 0 13 5 21 0 13 5 21 0 13 5 21 0 13 5 21 0', 'p-sq') + P('M152 146c8-5 13 5 21 0s13 5 21 0 13 5 21 0', 'p-sq')
p3 = svg(pg + ins + C(46, 136, 27, 'p-node') + I('user-round', 46, 136, 22) + C(66, 114, 12, 'p-q') + T(66, 120, '?', 'p-qt', 'middle')
         + T(46, 190, 'Кто автор?', 'p-tx', 'middle') + P('M76 136H104', 'p-hop')
         + I('shield-question-mark', 344, 92, 30, 'p-ic p-ic-hi') + T(310, 134, 'Можно ли', 'p-tx') + T(310, 156, 'доверять?', 'p-tx'),
         'Чужой материал вставлен прямо между строк Писания; непонятно, кто автор и можно ли ему доверять', 'p3')

# ---------- 03 · решение: текст под замком, материал — в отдельном окне, каталог делится ----------
pg2 = R(10, 12, 160, 236, 14, 's-page') + T(28, 42, 'Ин 4', 's-ref') + lines(28, 58, 124, 12, 15, 's-tl', skip=(4,)) + R(28, 118, 116, 5, 2.5, 's-hl')
wn = R(196, 12, 194, 112, 13, 's-win') + P('M196 30H390', 's-bar') + ''.join(C(208 + i * 8, 21, 2.4, 's-dot') for i in range(3)) \
    + T(212, 62, 'Гора Гаризим', 's-tx b') + T(212, 86, 'Ин 4:20', 's-ref') + R(212, 102, 150, 5, 2.5, 's-tl')
sh = R(196, 140, 194, 46, 11, 's-row hot') + I('badge-check', 218, 163, 20, 's-ic') + T(238, 169, 'Проверенные', 's-tx') \
    + R(196, 200, 194, 46, 11, 's-row new') + I('sparkles', 218, 223, 19, 'p-ic') + T(238, 229, 'Новинки', 'p-tx')
s3 = svg(pg2 + P('M152 120.5C176 120.5 174 68 196 68', 's-con dash d') + C(152, 120.5, 3.2, 's-port') + wn + sh
         + C(166, 16, 19, 's-lock') + I('lock', 166, 15, 18, 's-ic dk'),
         'Текст главы закрыт от изменений; дополнительный материал открывается в отдельном окне; каталог разделён на проверенные разработки и новинки', 's3')

out = {'p1': p1, 's1': s1, 'p2': p2, 's2': s2, 'p3': p3, 's3': s3}
(HERE / 'gen').mkdir(exist_ok=True)
(HERE / 'gen' / 'schemes.json').write_text(json.dumps(out, ensure_ascii=False))
CACHE.write_text(json.dumps(_icons))
print('schemes:', {k: len(v) for k, v in out.items()})
