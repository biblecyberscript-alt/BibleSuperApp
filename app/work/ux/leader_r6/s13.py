from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'st0.json')
    ch6(pg); pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=0}"); pg.wait_for_timeout(400)
    pg.click('[data-act=ws][data-id=shop]'); pg.wait_for_timeout(900)
    pg.click('[data-act=lswitch2][data-id="bsa.keyverses"]'); pg.wait_for_timeout(800)
    pg.click('[data-act=ws][data-id=mine]'); pg.wait_for_timeout(800); snap(pg,'m0'); print('MINE',pg.inner_text('body')[:900].replace('\n',' | ')); print(els(pg)[:25])
    pg.click('[data-act=tab][data-id=bible]'); pg.wait_for_timeout(1000)
    print('kv size',pg.evaluate("()=>{pg=document.querySelector('.v.kv [data-act=kv]');return pg?JSON.stringify(pg.getBoundingClientRect()):null}"))
    print('kv ch6:', pg.evaluate("()=>[...document.querySelectorAll('.v.kv')].map(e=>e.dataset.vid)"))
    pg.click('[data-act=search]'); pg.fill('#sq','Ин 7'); pg.wait_for_timeout(400); pg.click('text=Перейти к главе'); pg.wait_for_timeout(1200)
    print('kv ch7:', pg.evaluate("()=>[...document.querySelectorAll('.v.kv')].map(e=>e.dataset.vid)"))
