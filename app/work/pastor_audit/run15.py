from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.evaluate("BSA_UI.goRead(1)"); pg.wait_for_timeout(1000)
    pg.mouse.move(200,500)
    for i in range(14):
        pg.mouse.wheel(0,100); pg.wait_for_timeout(100)
    print(pg.evaluate("document.querySelector('#rscroll').scrollTop"), pg.evaluate("[...document.querySelectorAll('.gm')].map(e=>e.dataset.id+':'+Math.round(e.getBoundingClientRect().top))"))
    pg.screenshot(path=S+'dbg.png')
    for i in range(20):
        pg.mouse.wheel(0,100); pg.wait_for_timeout(100)
    print(pg.evaluate("document.querySelector('#rscroll').scrollTop"), pg.evaluate("[...document.querySelectorAll('.gm')].map(e=>e.dataset.id+':'+Math.round(e.getBoundingClientRect().top))"))
    print(pg.evaluate("[...document.querySelectorAll('#layer *, .gmo')].map(e=>e.className).slice(0,5)"))
    b.close()
