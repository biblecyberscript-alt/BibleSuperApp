from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    def bar(): return pg.evaluate("(()=>{const e=document.querySelector('.gbar,[class*=pbar] i,[class*=plan] i');return e?e.outerHTML.slice(0,150):'-'})()")
    tap(pg,'[data-act=continue]','Продолжить')
    pg.evaluate("document.querySelector('[data-act=g][data-id=\"q:13-8\"]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(500)
    print('plan bar before:', pg.evaluate("[...document.querySelectorAll('i')].filter(e=>e.style.width).map(e=>e.style.width).join(',')"))
    tap(pg,'[data-act=g][data-id="q:13-8"]','нажать ?')
    pg.locator('[data-act=g][data-id="q:13-8"]', has_text='Позволил').click(); N[0]+=1; pg.wait_for_timeout(1200); print('[tap] ответ')
    print('plan bar after:', pg.evaluate("[...document.querySelectorAll('i')].filter(e=>e.style.width).map(e=>e.style.width).join(',')"))
    # close: tap outside
    tapxy(pg,390,250,'тап снаружи карточки (закрыть?)')
    snap(pg,'a4'); print('sheet still open?', pg.locator('text=Позволил(а) бы').count())
    print(els(pg)[-8:])
    b.close()
