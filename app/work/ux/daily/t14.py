from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=continue]','Продолжить')
    pg.evaluate("document.querySelector('[data-act=g][data-id=\"q:13-8\"]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(500)
    tap(pg,'[data-act=g][data-id="q:13-8"]','нажать ? у стиха 8')
    pg.locator('[data-act=g][data-id="q:13-8"]', has_text='Позволил').click(); N[0]+=1; pg.wait_for_timeout(1200); print('[tap] Позволил(а) бы')
    snap(pg,'a3'); print(pg.inner_text('body')[-700:].replace('\n',' | ')); print(els(pg)[-12:])
    b.close()
