from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=search]','лупа')
    pg.keyboard.type('Вифан',delay=80); N[0]+=1; pg.wait_for_timeout(800); print('[typed] Вифан')
    tap(pg,'[data-act=ent][data-id="place:bethany"]','результат Вифания')
    pg.wait_for_timeout(1500)
    tap(pg,'[data-act=page][data-id=plchron]','Хроника')
    pg.wait_for_timeout(800); snap(pg,'b3'); print(pg.inner_text('body')[:1200].replace('\n',' | ')); print(els(pg))
    tap(pg,'[data-act=goverse]','первое событие'); snap(pg,'b4'); print(pg.inner_text('body')[:150].replace('\n',' | '))
    print('bm',pg.evaluate("JSON.stringify(BSA_UI.ui.bm)"))
    tap(pg,'[data-act=back]' if pg.locator('[data-act=back]').count() else '[data-act=tab][data-id=home]','назад?')
    print(pg.inner_text('body')[:100].replace('\n',' | '))
    b.close()
