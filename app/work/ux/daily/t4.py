from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=continue]','Продолжить')
    pg.evaluate("document.getElementById('rscroll').scrollBy(0,1100)"); pg.wait_for_timeout(500)
    tap(pg,'[data-act=ent][data-id="person:peter"]','нажать Симон Петр в тексте')
    snap(pg,'p1'); show(pg)
    b.close()
