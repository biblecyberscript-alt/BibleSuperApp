from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=continue]','Продолжить')
    pg.evaluate("document.getElementById('rscroll').scrollBy(0,1200)"); pg.wait_for_timeout(500)
    tap(pg,'[data-act=marks2]','глаз: выключить разметку')
    cls=lambda: pg.evaluate("[...document.querySelectorAll('#app, .app, nav, .tabbar')].map(e=>e.className).join('||')")
    print(cls())
    # how to get nav back? try tap in text
    tapxy(pg,300,900,'тап по тексту')
    print('nav visible?', pg.locator('[data-act=tab][data-id=home]').first.is_visible(), pg.evaluate("(()=>{const e=document.elementFromPoint(195,1640-0);return e&&e.className})()"))
    snap(pg,'m1b')
    pg.mouse.move(200,600); pg.mouse.wheel(0,-150); pg.wait_for_timeout(600)
    snap(pg,'m1c')
    print('after small scroll up:', pg.evaluate("(()=>{const e=document.elementFromPoint(195,800);return e&&e.className})()"))
    b.close()
