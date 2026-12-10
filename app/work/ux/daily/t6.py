from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=continue]','Продолжить')
    pg.evaluate("document.getElementById('rscroll').scrollBy(0,1100)"); pg.wait_for_timeout(500)
    tap(pg,'[data-act=ent][data-id="person:peter"]','нажать Симон Петр')
    tap(pg,'[data-act=page][data-id=pchron]','Хроника')
    tap(pg,'[data-act=goverse][data-id="JHN.6.60"]','событие гл.6')
    snap(pg,'p3'); print(pg.inner_text('body')[:500].replace('\n',' | ')); print(els(pg)[:8])
    pg.wait_for_timeout(1500); snap(pg,'p3b')
    print('stack depth/ch', pg.evaluate("BSA_UI.ui.ch"), pg.evaluate("JSON.stringify(BSA_UI.ui.bm)"))
    tap(pg,'[data-act=tab][data-id=home]','Главная')
    snap(pg,'p4'); print(pg.inner_text('body')[:300].replace('\n',' | '))
    b.close()
