from lib import *
def tt(pg): return pg.evaluate("()=>[...document.querySelectorAll('[class*=toast]')].map(e=>e.innerText).join(' || ')")
def where(pg): return pg.evaluate("()=>JSON.stringify({tab:BSA_UI.ui.tab,stack:BSA_UI.ui.stack,ch:BSA_UI.ui.chapter||BSA_UI.ui.ch})")
with sync_playwright() as p:
    b,c,pg=fresh(p)
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(600)
    ws(pg,'shop')
    pg.locator('[data-act=lswitch2][data-id="bsa.keyverses"]').tap(); pg.wait_for_timeout(800)
    pg.locator('[data-act=fmtopen][data-id="bsa.keyverses"]').tap(); pg.wait_for_timeout(800)
    pg.locator('[data-act=kvgo]').tap(); pg.wait_for_timeout(1500)
    print(where(pg)); snap(pg,'10_kvgo'); print(text(pg,900).replace('\n',' | ')); show(pg,25)
    print('KV els:', pg.evaluate("()=>[...document.querySelectorAll('[class*=kv],[data-act*=kv]')].map(e=>e.tagName+'.'+e.className+'|'+(e.dataset.act||'')+'|'+e.innerText.slice(0,60)+'|'+JSON.stringify(e.getBoundingClientRect().toJSON()))"))
