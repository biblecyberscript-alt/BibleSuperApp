from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=continue]','Продолжить')
    tap(pg,'[data-act=nextstyle]','следующий стиль')
    snap(pg,'s1'); print(pg.locator('[data-act=nextstyle]').first.inner_text().replace('\n',' '))
    pg.wait_for_timeout(1500); snap(pg,'s1b')
    tap(pg,'[data-act=layers]','слои')
    snap(pg,'s2'); print(pg.inner_text('body')[:600].replace('\n',' | ')); print(els(pg))
    b.close()
