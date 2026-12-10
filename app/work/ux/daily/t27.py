from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=continue]','Продолжить'); pg.wait_for_timeout(1500)
    st=lambda: pg.locator('[data-act=nextstyle]').first.inner_text().replace('\n',' ')
    print('style',st())
    pg.mouse.move(330,450); pg.mouse.down(); pg.mouse.move(80,450,steps=8); pg.mouse.up(); pg.wait_for_timeout(700)
    print('after swipe-left on cover:',st(), 'ch', pg.evaluate("BSA_UI.ui.ch"))
    pg.mouse.move(80,450); pg.mouse.down(); pg.mouse.move(330,450,steps=8); pg.mouse.up(); pg.wait_for_timeout(700)
    print('after swipe-right:',st(), 'ch', pg.evaluate("BSA_UI.ui.ch"))
    # long press on pill?
    # does style persist across chapters
    tap(pg,'[data-act=nextstyle]','pill'); print(st())
    tapxy(pg,356,608,'стрелка «следующая глава» у заголовка'); pg.wait_for_timeout(300)
    print('ch14 style', st())
    pg.reload(); pg.wait_for_timeout(1500); print('after reload', st())
    b.close()
