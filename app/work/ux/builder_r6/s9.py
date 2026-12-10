from lib import *
def tt(pg): return pg.evaluate("()=>[...document.querySelectorAll('[class*=toast]')].map(e=>e.innerText).join(' || ')")
with sync_playwright() as p:
    b,c,pg=fresh(p)
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(600)
    ws(pg,'shop')
    pg.locator('[data-act=lswitch2][data-id="bsa.keyverses"]').tap(); pg.wait_for_timeout(800)
    print('--Tap Есть'); pg.locator('[data-act=fmtopen][data-id="bsa.keyverses"]').tap(); pg.wait_for_timeout(800)
    snap(pg,'09_kv_page'); print(text(pg,2500).replace('\n',' | ')); show(pg,30)
    c.storage_state(path=str(OUT/'state_kv.json'))
