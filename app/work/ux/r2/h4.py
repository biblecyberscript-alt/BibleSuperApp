from lib import *
with sync_playwright() as p:
    b,c,pg=setup_n(p,3,{'ch':4,'v':1})
    tap(pg,'[data-act=continue]','Продолжить')
    for i in range(30):
        pg.mouse.move(200,500); pg.mouse.wheel(0,300); pg.wait_for_timeout(300)
        r=pg.evaluate("(()=>{const v=document.querySelector('.v[data-vid=\"JHN.4.9\"]');return v?v.getBoundingClientRect().top:null})()")
        if r is not None and r<500: break
    y=lambda: pg.evaluate("(()=>{const v=document.querySelector('.v[data-vid=\"JHN.4.9\"]');return v?Math.round(v.getBoundingClientRect().top):null})()")
    y0=y(); print('y0',y0)
    tap(pg,'[data-act=g][data-id=samaritan-water]','i факт 4:9'); print(pg.inner_text('body')[-700:].replace('\n',' | ')); snap(pg,'h4_fact')
    print([e for e in els(pg) if 'close' in e.lower() or 'Закрыть' in e or 'sclose' in e])
    # close with back-ish? try tapping X
    for sel in ['[data-act=sclose]','[data-act=askdone]']:
        n=pg.locator(sel).count(); print(sel,n)
    # try Escape/android back
    pg.go_back() ; pg.wait_for_timeout(700); print('after system back: url',pg.url, 'text?',pg.inner_text('body')[:60].replace('\n',' | '))
