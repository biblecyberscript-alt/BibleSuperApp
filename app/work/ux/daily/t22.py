from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=search]','лупа')
    snap(pg,'b0'); print(pg.inner_text('body')[:500].replace('\n',' | ')); print(els(pg)[:12])
    pg.keyboard.type('Вифан',delay=80); N[0]+=1; pg.wait_for_timeout(800); print('[typed] Вифан')
    snap(pg,'b1'); print(pg.inner_text('body')[:900].replace('\n',' | ')); print(els(pg)[:15])
    b.close()
