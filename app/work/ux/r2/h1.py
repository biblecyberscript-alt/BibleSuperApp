from lib import *
with sync_playwright() as p:
    b,c,pg=setup_n(p,3,{'ch':4,'v':1})
    show(pg)
    tap(pg,'[data-act=continue]','Продолжить'); 
    show(pg); snap(pg,'h1_a')
    for i in range(8):
        pg.mouse.move(200,500); pg.mouse.wheel(0,500); pg.wait_for_timeout(700)
        t=pg.evaluate("document.getElementById('rscroll')&&[document.getElementById('rscroll').scrollTop,document.getElementById('rscroll').scrollHeight]")
        print('swipe',i+1,t, pg.inner_text('body')[:0])
        el=els(pg); print([e for e in el if 'step' in e.lower() or 'Шаг' in e or 'Дальше' in e or 'close' in e.lower()])
        snap(pg,f'h1_s{i}')
