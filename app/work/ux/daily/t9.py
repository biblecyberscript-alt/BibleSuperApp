from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=continue]','Продолжить')
    # swipe on tab row to reach Иллюстрации
    tap(pg,'[data-act=chtab][data-id=ill]','таб Иллюстрации')
    snap(pg,'i1'); print(pg.inner_text('body')[:900].replace('\n',' | ')); print(els(pg))
    b.close()
