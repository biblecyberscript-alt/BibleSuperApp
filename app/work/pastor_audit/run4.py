from common import *
with sync_playwright() as p:
    b,pg=newpage(p)
    pg.goto(URL); pg.wait_for_timeout(2000)
    pg.click('.onb button[data-id=skip]'); pg.wait_for_timeout(800)
    pg.screenshot(path=S+'06_home_after_skip.png')
    print('--home'); dump(pg,n=60)
    print(summarize(pg.evaluate(AUDIT_JS)))
    pg.mouse.wheel(0,600); pg.wait_for_timeout(500); pg.screenshot(path=S+'07_home_scrolled.png')
    print(pg.evaluate("document.querySelector('.screen')&&[...document.querySelectorAll('.screen, .scroll, main')].map(e=>e.className+':'+e.scrollTop)"))
    print(pg.logs)
    b.close()
