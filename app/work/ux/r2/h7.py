from lib import *
with sync_playwright() as p:
    b,c,pg=setup_n(p,3,{'ch':4,'v':1})
    tap(pg,'[data-act=continue]','Продолжить')
    for i in range(4): pg.mouse.move(200,500); pg.mouse.wheel(0,500); pg.wait_for_timeout(600)
    print(pg.evaluate("document.getElementById('rscroll').scrollTop"))
    tap(pg,'[data-act=open] >> text=Дальше','Дальше (плашка шаг 1)')
    print(pg.evaluate("document.getElementById('rscroll')&&document.getElementById('rscroll').scrollTop"), pg.inner_text('body')[:120].replace('\n',' | ')); snap(pg,'h7_a')
