from h import *
with sync_playwright() as p:
    b,c,pg=start(p)
    pg.screenshot(path='s0.png')
    print(pg.inner_text('body')[:600]); print(els(pg))
    b.close()
