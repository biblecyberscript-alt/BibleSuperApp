from h import *
with sync_playwright() as p:
    b,c,pg=start(p)
    show(pg); snap(pg,'s0a')
    pg.click('text=Пропустить'); pg.wait_for_timeout(800); show(pg); snap(pg,'s0b')
    print(ls(pg))
