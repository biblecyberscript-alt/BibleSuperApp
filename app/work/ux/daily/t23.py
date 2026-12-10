from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=search]','лупа')
    pg.keyboard.type('Вифан',delay=80); N[0]+=1; pg.wait_for_timeout(800); print('[typed] Вифан')
    tap(pg,'[data-act=ent][data-id="place:bethany"]','результат Вифания')
    pg.wait_for_timeout(2500); snap(pg,'b2'); print(pg.inner_text('body')[:1100].replace('\n',' | ')); print(els(pg))
    b.close()
