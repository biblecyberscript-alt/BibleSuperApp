from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'st0.json')
    pg.click('[data-act=search]'); pg.fill('#sq','Ин 6'); pg.wait_for_timeout(500)
    print(els(pg))
    pg.click('text=Перейти к главе'); pg.wait_for_timeout(1500); snap(pg,'b0'); show(pg,500)
    print([a for a in els(pg) if a.startswith(('chtab','toast','fmt','ws'))])
    # scroll chtab row?
    print(pg.evaluate("()=>[...document.querySelectorAll('[data-act=chtab],[data-act=toast]')].map(e=>e.innerText.trim()+'@'+Math.round(e.getBoundingClientRect().left))"))
    c.storage_state(path='st1.json')
