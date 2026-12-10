from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=continue]','Продолжить')
    pg.evaluate("document.getElementById('rscroll').scrollBy(0,1200)"); pg.wait_for_timeout(500)
    tap(pg,'[data-act=nextstyle]' if False else '[data-act=marks2]','глаз выкл')
    pg.wait_for_timeout(800)
    pg.reload(); pg.wait_for_timeout(1800)
    print(pg.inner_text('body')[:200].replace('\n',' | ')); print(els(pg)[:10]); snap(pg,'rl')
    print(pg.evaluate("JSON.stringify({tab:BSA_UI.ui.tab,bm:BSA_UI.ui.bm,marks:BSA_UI.ui.marks})"))
    b.close()
