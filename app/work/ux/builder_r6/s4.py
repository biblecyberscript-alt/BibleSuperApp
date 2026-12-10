from lib import *
with sync_playwright() as p:
    b,c,pg=fresh(p)
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(600)
    ws(pg,'shop'); snap(pg,'04_shop'); print(text(pg,4000)); show(pg,60)
    pg.evaluate("document.querySelector('#view, main, .view')&&0")
    for y in (500,1000): 
        pg.mouse.wheel(0,500); pg.wait_for_timeout(300)
    snap(pg,'04_shop2'); print(text(pg,5000)[-1500:])
