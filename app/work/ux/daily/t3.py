from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=continue]','Продолжить (главная)')
    # scroll like a thumb
    for i in range(3):
        pg.mouse.move(200,500); pg.evaluate("document.getElementById('rscroll').scrollBy(0,500)"); pg.wait_for_timeout(500)
    snap(pg,'r2'); show(pg)
    print(pg.evaluate("document.getElementById('rscroll').scrollTop"))
    b.close()
