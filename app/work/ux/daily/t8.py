from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=continue]','Продолжить')
    tapxy(pg,195,350,'тап по картинке')
    snap(pg,'v1'); print(pg.inner_text('body')[:400].replace('\n',' | ')); print(els(pg))
    b.close()
