from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=continue]','Продолжить (главная)')
    snap(pg,'r1'); show(pg)
    b.close()
