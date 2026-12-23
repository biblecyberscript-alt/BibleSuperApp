# Блок 03 «Проблема → решение», v6: три главы, у каждой схема проблемы и схема решения (иконки Lucide, ISC)
import re
LUC = '/tmp/luc/package/icons/'
def ip(n):
    s = open(LUC + n + '.svg').read()
    return ''.join(re.sub(r'\s*/>', ' vector-effect="non-scaling-stroke"/>', m) for m in re.findall(r'<(?:path|circle|rect|line|polyline|polygon|ellipse)[^>]*/>', s))
def I(n, x, y, s=22, c='ic'):
    return '<g class="%s" transform="translate(%g %g) scale(%g)">%s</g>' % (c, x - s / 2, y - s / 2, s / 24, ip(n))
def R(x, y, w, h, r=10, c='sf', extra=''):
    return '<rect class="%s" x="%g" y="%g" width="%g" height="%g" rx="%g"%s/>' % (c, x, y, w, h, r, extra)
def T(x, y, s, c='tx', a='start'):
    return '<text class="%s" x="%g" y="%g" text-anchor="%s">%s</text>' % (c, x, y, a, s)
def P(d, c='ln'):
    return '<path class="%s" d="%s"/>' % (c, d)
def lines(x, y, w, n, step=15, c='tl', seed=0):
    L = [.92, .78, .86, .64, .9, .72, .84, .58, .88, .7, .8, .66, .9, .76]
    return ''.join(R(x, y + i * step, w * L[(i + seed) % len(L)], 4, 2, c) for i in range(n))
def svg(body, label):
    return '<svg viewBox="0 0 520 300" role="img" aria-label="%s">%s</svg>' % (label, body)

def win(x, y, ic, rot):
    return '<g transform="rotate(%g %g %g)">' % (rot, x + 52, y + 36) + R(x, y, 104, 72, 9, 'sf') + P('M%g %gH%g' % (x, y + 17, x + 104), 'ln') \
        + ''.join('<circle class="dot" cx="%g" cy="%g" r="2.2"/>' % (x + 11 + i * 7, y + 8.5) for i in range(3)) + R(x + 34, y + 5, 58, 7, 3.5, 'tl') + I(ic, x + 52, y + 45, 22) + '</g>'

# ---------- 01 ----------
f1p = svg(
    win(22, 38, 'map', -6) + win(156, 14, 'book-open', 4) + win(300, 30, 'music', -3) + win(396, 128, 'image', 7) + win(238, 166, 'users', -5) + win(58, 176, 'languages', 5)
    + P('M84 96C110 150 160 120 206 64', 'rd dash') + P('M214 62C270 20 300 60 348 70', 'rd dash') + P('M356 92C380 160 330 190 296 200', 'rd dash') + P('M282 214C220 270 160 250 118 236', 'rd dash')
    + I('mouse-pointer-2', 118, 240, 20, 'rd'), 'Полезные инструменты открыты в разных окнах, приходится прыгать между ними')
page1 = R(190, 26, 140, 248, 12, 'sf2') + lines(208, 50, 104, 13, 16) + R(204, 94, 112, 14, 4, 'lhl')
def tile(x, y, ic, c=''):
    return R(x, y, 44, 44, 12, 'sfl ' + c) + I(ic, x + 22, y + 22, 20, 'lm' if c != 'add' else 'ic')
conn = ''
for (tx, ty), py in zip([(56, 40), (56, 128), (56, 216)], [58, 120, 200]):
    conn += P('M%g %gH150V%gH190' % (tx + 44, ty + 22, py), 'lm dr') + '<circle class="port" cx="190" cy="%g" r="3.4"/>' % py
for (tx, ty), py in zip([(420, 40), (420, 128)], [74, 152]):
    conn += P('M%g %gH370V%gH330' % (tx, ty + 22, py), 'lm dr') + '<circle class="port" cx="330" cy="%g" r="3.4"/>' % py
f1s = svg(conn + page1 + tile(56, 40, 'map') + tile(56, 128, 'music') + tile(56, 216, 'users') + tile(420, 40, 'image') + tile(420, 128, 'languages')
          + R(420, 216, 44, 44, 12, 'sfd') + I('plus', 442, 238, 18, 'ic') + T(442, 282, 'ваш', 'txs', 'middle'),
          'Мини-приложения подключены прямо к тексту Библии')

# ---------- 02 ----------
stack = [('Приложение с нуля', 'smartphone'), ('Сервер и хранение', 'server'), ('Аккаунты и вход', 'key-round'), ('Тексты переводов', 'scroll-text'), ('Публикация в магазинах', 'store')]
st = R(236, 20, 132, 30, 9, 'sfl') + I('lightbulb', 254, 35, 16, 'lm') + T(270, 39.5, 'Идея формата', 'tx lt')
for i, (lab, ic) in enumerate(stack):
    y = 62 + i * 44
    st += R(200, y, 270, 36, 9, 'sf') + I(ic, 222, y + 18, 17, 'ic') + T(242, y + 22.5, lab)
st += P('M484 62h8v212h-8', 'rd') + T(504, 168, 'всё с нуля', 'txs rdt', 'middle').replace('<text', '<text transform="rotate(90 504 168)"')
f2p = svg(R(26, 132, 56, 56, 15, 'sf') + I('pen-line', 54, 160, 24, 'ic') + T(54, 210, 'Автор', 'txs', 'middle')
          + P('M90 160H186', 'rd dash') + P('M180 154l7 6-7 6', 'rd')
          + R(10, 70, 150, 34, 17, 'rbub') + I('circle-help', 30, 87, 16, 'rd') + T(44, 91.5, 'Где разместить?', 'tx rdt') + st,
          'Чтобы выпустить один формат, автору приходится делать целое приложение')
rows = ''
for i, (ic, hot) in enumerate([('map', 0), ('sparkles', 1), ('image', 0)]):
    y = 92 + i * 52
    rows += R(152, y, 212, 42, 11, 'sfl' if hot else 'sf') + I(ic, 174, y + 21, 17, 'lm' if hot else 'ic') \
        + (T(194, y + 25.5, 'Ваш формат', 'tx lt') if hot else R(194, y + 15, 92, 4, 2, 'tl') + R(194, y + 25, 64, 4, 2, 'tl')) \
        + (R(300, y + 11, 54, 20, 10, 'lf') + T(327, y + 25, 'Новое', 'txd', 'middle') if hot else '')
f2s = svg(R(26, 126, 56, 56, 15, 'sfl') + I('pen-line', 54, 154, 24, 'lm') + T(54, 204, 'Автор', 'txs', 'middle')
          + P('M86 154H140', 'lm dr') + '<circle class="port" cx="144" cy="154" r="3.4"/>'
          + R(140, 30, 236, 246, 16, 'sf2') + I('store', 164, 58, 18, 'lm') + T(182, 63, 'Мастерская', 'tx lt') + rows
          + ''.join(P('M376 %gC400 %g 410 %g 428 %g' % (154, 154, y, y), 'lm dr') + '<circle class="rdr" cx="452" cy="%g" r="20"/>' % y + I('user-round', 452, y, 18, 'lm')
                    + '<circle class="lfc" cx="467" cy="%g" r="7"/>' % (y - 14) + I('plus', 467, y - 14, 9, 'dk') for y in (76, 154, 232))
          + T(452, 284, 'Читатели', 'txs', 'middle'),
          'Автор публикует формат в Мастерской, читатели подключают его в один клик')

# ---------- 03 ----------
pg = R(130, 22, 230, 256, 14, 'sf2') + lines(150, 46, 190, 4, 16) + lines(150, 186, 190, 5, 16, seed=5)
ins = R(140, 112, 210, 58, 9, 'rins') + P('M156 132c8-6 14 6 22 0s14 6 22 0 14 6 22 0 14 6 22 0 14 6 22 0 14 6 22 0 12 5 18 0', 'rd') + P('M156 152c8-6 14 6 22 0s14 6 22 0 14 6 22 0 14 6 22 0', 'rd')
f3p = svg(pg + ins + R(22, 116, 56, 56, 15, 'sf') + I('user-round-search', 50, 144, 24, 'ic') + T(50, 194, 'Кто автор?', 'txs', 'middle')
          + P('M84 142H134', 'rd dash') + P('M128 136l7 6-7 6', 'rd')
          + '<circle class="rbg" cx="360" cy="24" r="20"/>' + I('shield-question-mark', 360, 24, 20, 'rd')
          + T(392, 150, 'Вставка', 'txs rdt') + T(392, 166, 'между строк', 'txs rdt'),
          'Чужой материал вставлен прямо в текст Библии, непонятно, можно ли ему доверять')
pg2 = R(30, 22, 196, 256, 14, 'sfk') + lines(48, 48, 160, 13, 16) + R(44, 108, 168, 14, 4, 'lhl')
f3s = svg(pg2 + '<circle class="lfc" cx="226" cy="24" r="18"/>' + I('lock', 226, 24, 18, 'dk')
          + P('M212 115H262', 'lm dr dash') + '<circle class="port" cx="212" cy="115" r="3.4"/>'
          + R(264, 62, 220, 110, 13, 'sfl') + P('M264 84H484', 'lnl') + ''.join('<circle class="dotl" cx="%g" cy="73" r="2.2"/>' % (276 + i * 7) for i in range(3))
          + I('map', 290, 112, 22, 'lm') + R(314, 104, 140, 4, 2, 'tl') + R(314, 116, 104, 4, 2, 'tl') + R(280, 136, 178, 4, 2, 'tl') + R(280, 148, 132, 4, 2, 'tl')
          + R(264, 192, 220, 36, 10, 'sfl') + I('badge-check', 284, 210, 18, 'lm') + T(302, 214.5, 'Проверенные', 'tx lt')
          + R(264, 236, 220, 36, 10, 'sfd') + I('sparkles', 284, 254, 17, 'ic') + T(302, 258.5, 'Новинки — отдельно', 'tx'),
          'Текст Библии закрыт от изменений, материалы открываются в отдельном окне, каталог разделён на проверенные и новинки')

def chap(n, qa, qb, fp, pt, fs, stx):
    return '''    <article class="pch">
      <span class="pnode" aria-hidden="true">%s</span>
      <h3 class="ptit"><span class="pqa">%s</span> <span class="parr" aria-hidden="true">→</span> <span class="pqb">%s</span></h3>
      <div class="ppair">
        <figure class="pfig was"><div class="pvis">%s</div><figcaption><span class="plb">Проблема</span><p>%s</p></figcaption></figure>
        <figure class="pfig now"><div class="pvis">%s</div><figcaption><span class="plb">Решение</span>%s</figcaption></figure>
      </div>
    </article>
''' % (n, qa, qb, fp, pt, fs, stx)

html = '''<section class="prob" id="problem" aria-labelledby="prob-h">
  <div class="pbody">
    <i class="pspine" aria-hidden="true"></i>
    <div class="prh">
      <div class="tag"><i></i>03 · Проблема → решение</div>
      <h2 id="prob-h">Почему библейские инструменты не&nbsp;служат в&nbsp;полную силу&nbsp;— и&nbsp;как мы это <em>меняем</em></h2>
    </div>
''' + chap('01', 'Инструменты разбросаны', 'Собрать их в&nbsp;одном месте', f1p,
           'Полезные ресурсы раскиданы по&nbsp;десяткам сайтов и&nbsp;приложений&nbsp;— переключаться между ними неудобно.', f1s,
           '<p>Мини-приложения подключаются прямо к&nbsp;библейскому тексту. Вы&nbsp;сами выбираете, какие инструменты задействовать и&nbsp;как сочетать их между собой.</p>') \
    + chap('02', 'Новым идеям негде жить', 'Мастерская сообщества', f2p,
           'Авторам и&nbsp;разработчикам негде удобно разместить свои материалы, чтобы их нашли читатели.', f2s,
           '<p>Открытая Мастерская, где авторы публикуют инструменты, а&nbsp;пользователи подключают их в&nbsp;один клик.</p>') \
    + chap('03', 'Недоверие к&nbsp;авторам', 'Защита и&nbsp;модерация', f3p,
           'Когда материалы создают разные люди, непонятно, можно ли им доверять и&nbsp;не&nbsp;повредят ли они тексту Библии.', f3s,
           '<p>Текст защищён технически: его невозможно изменить или вставить что-то между строк&nbsp;— дополнительные материалы открываются только в&nbsp;отдельных окнах.</p><p>В&nbsp;общий каталог попадают лишь проверенные разработки, а&nbsp;новинки выносятся в&nbsp;отдельный раздел.</p>') \
    + '''  </div>
</section>
'''
open('/tmp/gen/pr.html', 'w').write(html)
print(len(html))
