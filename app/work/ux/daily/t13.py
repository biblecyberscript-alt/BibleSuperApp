from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=tab][data-id=profile]','Профиль (смотрю прогресс Путеводителя до)')
    print(pg.inner_text('body')[:900].replace('\n',' | ')); snap(pg,'a0')
    tap(pg,'[data-act=tab][data-id=home]','Главная')
    print('HOME:',pg.inner_text('body')[:700].replace('\n',' | '))
    tap(pg,'[data-act=continue]','Продолжить')
    pg.evaluate("document.querySelector('[data-act=g][data-id=\"q:13-8\"]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(500)
    snap(pg,'a1')
    tap(pg,'[data-act=g][data-id="q:13-8"]','нажать ? у стиха 8')
    snap(pg,'a2'); print(pg.inner_text('body')[:900].replace('\n',' | ')); print(els(pg))
    b.close()
