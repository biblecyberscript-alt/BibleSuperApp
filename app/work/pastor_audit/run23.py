from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.click('[data-act=search]'); pg.wait_for_timeout(800)
    pg.screenshot(path=S+'35_search_empty.png')
    print(summarize(pg.evaluate(AUDIT_JS)))
    pg.fill('#sq','Никодим'); pg.wait_for_timeout(1000)
    pg.screenshot(path=S+'36_search_nikodim.png')
    dump(pg,n=25)
    print(pg.evaluate("document.querySelector('.scroll, .screen').innerText.slice(0,900)"))
    print(summarize(pg.evaluate(AUDIT_JS)))
    pg.fill('#sq','Нукодим'); pg.wait_for_timeout(800); print('typo:', pg.evaluate("document.querySelector('.screen').innerText.slice(0,300)"))
    pg.fill('#sq','Никодим'); pg.wait_for_timeout(800)
    # open first result
    pg.locator('.screen [data-act]').filter(has_not=pg.locator('xpath=self::*[@data-act="back"]')).nth(0)
    pg.screenshot(path=S+'36b.png')
    print(pg.logs)
    b.close()
