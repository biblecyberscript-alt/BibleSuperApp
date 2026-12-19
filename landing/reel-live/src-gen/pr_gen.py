# Генератор блока 03 «Проблема → решение»: мини-сцены из плиток (иконки Lucide, ISC) в стиле лендинга
import re
LUC = '/tmp/luc/package/icons/'
def ic(n):
    s = open(LUC + n + '.svg').read()
    body = ''.join(re.findall(r'<(?:path|circle|rect|line|polyline|polygon|ellipse)[^>]*/>', s))
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + re.sub(r'\s*/>', '/>', body) + '</svg>'

def tile(n, x, y, cls='', r=0, s=38):
    st = 'left:%dpx;top:%dpx;width:%dpx;height:%dpx' % (x, y, s, s)
    if r: st += ';--r:%ddeg' % r
    return '<i class="pt %s" style="%s">%s</i>' % (cls, st, ic(n))

def scene(kind, inner):
    return '<div class="psc psc-%s"><div class="stg">%s</div></div>' % (kind, inner)

X = lambda x, y: '<b class="xx" style="left:%dpx;top:%dpx"></b>' % (x - 7, y - 7)

# --- 01 разбросаны ---
p1 = scene('p', '<svg class="pln" viewBox="0 0 260 128"><path d="M52 46 102 70M134 66 172 40M138 82 206 86M72 94 100 86"/></svg>'
    + tile('map', 16, 18, 't-g', -12) + tile('book-open', 100, 60, 't-g', 7) + tile('music', 168, 10, 't-g', -6) + tile('image', 206, 68, 't-g', 14) + tile('message-square', 34, 78, 't-g', 9)
    + X(77, 58) + X(153, 53) + X(172, 84) + X(86, 90))
s1 = scene('s', '<svg class="pln" viewBox="0 0 260 128"><path d="M52 33H80V52H104M52 97H80V78H104M208 33H180V52H156M208 97H180V78H156"/><g class="dt"><circle cx="80" cy="33" r="2.4"/><circle cx="80" cy="97" r="2.4"/><circle cx="180" cy="33" r="2.4"/><circle cx="180" cy="97" r="2.4"/></g></svg>'
    + tile('map', 18, 16, 't-l', 0, 34) + tile('music', 18, 80, 't-l', 0, 34) + tile('image', 208, 16, 't-l', 0, 34) + tile('message-square', 208, 80, 't-l', 0, 34)
    + tile('book-open', 104, 38, 't-hub', 0, 52))
# --- 02 идеям негде жить ---
p2 = scene('p', '<div class="slot" style="left:78px;top:14px;width:104px;height:86px"></div>'
    + '<svg class="pln" viewBox="0 0 260 128"><path d="M52 44C62 40 66 42 72 46M208 86C200 92 194 92 188 88"/></svg>'
    + tile('lightbulb-off', 108, 32, 't-g t-mid', 0, 44) + tile('file-text', 14, 30, 't-g', -10, 34) + tile('pen-line', 212, 64, 't-g', 12, 34)
    + '<span class="pchip">нет площадки</span>')
s2 = scene('s', ''.join(
    '<div class="row%s" style="top:%dpx">%s<i class="br"><b style="width:%dpx"></b><b style="width:%dpx"></b></i><span class="%s">%s</span></div>'
    % (' hot' if k == 0 else '', 10 + k * 37, tile(n, 0, 0, 't-l', 0, 26).replace('left:0px;top:0px;', ''), w1, w2, a, ic(g))
    for k, (n, w1, w2, a, g) in enumerate([('map', 78, 104, 'add', 'plus'), ('users', 92, 70, 'ok', 'check'), ('palette', 70, 96, 'add', 'plus')])))
# --- 03 недоверие ---
pl = lambda x, y, w, n, lens: '<div class="pg" style="left:%dpx;top:%dpx;width:%dpx">%s</div>' % (x, y, w, ''.join('<b style="width:%d%%"></b>' % v if v else n for v in lens))
p3 = scene('p', pl(36, 14, 168, '<svg class="psq" viewBox="0 0 120 8"><path d="M2 4c6-5 10 5 16 0s10 5 16 0 10 5 16 0 10 5 16 0 10 5 16 0 10 5 16 0 8 4 12 0"/></svg>', [92, 78, 0, 86, 64])
    + tile('shield-question-mark', 186, 66, 't-r', 8, 42))
s3 = scene('s', pl(18, 14, 140, '', [92, 80, 88, 70, 84]).replace('class="pg"', 'class="pg lk"')
    + tile('shield-check', 136, 2, 't-hub', 0, 36)
    + '<svg class="pln" viewBox="0 0 260 128"><path class="ds" d="M160 70H186"/></svg>'
    + '<div class="win" style="left:188px;top:34px"><i></i><b style="width:80%"></b><b style="width:60%"></b><b style="width:70%"></b></div>')

# ---------- три больших экрана «Было → Стало» ----------
ARR = '<svg viewBox="0 0 24 24"><path d="M5 12h13M12.5 6.5 18 12l-5.5 5.5"/></svg>'
def screen(n, theme, pq, pp, psc, sh, sp, ssc, wp, ws):
    return '''    <article class="pscr" style="--k:%s">
      <div class="psh"><span class="pnum">%s</span><span class="pthm">%s</span><span class="pcnt">%s&nbsp;/&nbsp;03</span></div>
      <div class="pba">
        <div class="pside was"><span class="wm">%s</span>
          <span class="plab"><i></i>Было</span>
          %s
          <h3 class="pq">%s</h3>
          <p class="pp">%s</p>
        </div>
        <div class="pmid" aria-hidden="true"><span class="pnd">%s</span></div>
        <div class="pside now"><span class="wm">%s</span>
          <span class="plab"><i></i>Стало</span>
          %s
          <h3 class="pq">%s</h3>
          <p class="pp">%s</p>
        </div>
      </div>
    </article>
''' % (int(n)-1, n, theme, n, ic(wp), psc, pq, pp, ARR, ic(ws), ssc, sh, sp)

html = '''<section class="prob" id="problem" aria-labelledby="prob-h">
  <div class="prh">
    <div class="tag"><i></i>03 · Проблема → решение</div>
    <h2 id="prob-h">Было <em class="r">сложно</em>. Стало <em>просто</em></h2>
    <p class="prl">Три барьера на&nbsp;пути к&nbsp;изучению Библии с&nbsp;современными инструментами&nbsp;— и&nbsp;как BSA их снимает</p>
  </div>
  <div class="pscs">
''' + screen('01', 'Инструменты', 'Инструменты разбросаны', 'Полезные ресурсы раскиданы по&nbsp;десяткам сайтов и&nbsp;приложений. Приходится постоянно переключаться между ними.', p1,
           'Всё в&nbsp;одном месте', 'Мини-приложения подключаются прямо к&nbsp;тексту Библии. Вы&nbsp;сами выбираете, какие инструменты использовать и&nbsp;как их сочетать.', s1, 'unplug', 'plug-zap') \
    + screen('02', 'Авторы', 'Новым идеям негде жить', 'Авторам и&nbsp;разработчикам негде разместить свои материалы так, чтобы их нашли читатели.', p2,
           'Мастерская сообщества', 'Открытый каталог: авторы публикуют инструменты, а&nbsp;пользователи подключают их в&nbsp;один клик.', s2, 'lightbulb-off', 'store') \
    + screen('03', 'Доверие', 'Недоверие к&nbsp;авторам', 'Материалы создают разные люди. Непонятно, можно ли им доверять и&nbsp;не&nbsp;исказят ли они текст Библии.', p3,
           'Защита и&nbsp;модерация', 'Текст Библии изменить нельзя: материалы открываются в&nbsp;отдельных окнах. В&nbsp;каталог попадают только проверенные разработки.', s3, 'shield-question-mark', 'shield-check') \
    + '''  </div>
</section>
'''
open('/tmp/gen/pr.html', 'w').write(html)
print(len(html))
