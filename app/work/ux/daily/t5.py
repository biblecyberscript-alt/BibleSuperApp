from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=continue]','Продолжить')
    pg.evaluate("document.getElementById('rscroll').scrollBy(0,1100)"); pg.wait_for_timeout(500)
    tap(pg,'[data-act=ent][data-id="person:peter"]','нажать Симон Петр')
    tap(pg,'[data-act=page][data-id=pchron]','Хроника')
    snap(pg,'p2'); print(pg.inner_text('body')[:1500].replace('\n',' | ')); print(els(pg))
    b.close()
