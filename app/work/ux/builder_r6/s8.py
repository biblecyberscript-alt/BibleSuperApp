from lib import *
def tt(pg): return pg.evaluate("()=>[...document.querySelectorAll('[class*=toast]')].map(e=>e.innerText).join(' || ')")
def ls(pg): return pg.evaluate("()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>/format|enabled|install|keyv|kv/i.test(k)).map(([k,v])=>[k,v.slice(0,200)]))")
with sync_playwright() as p:
    b,c,pg=fresh(p)
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(600)
    print('LS0', ls(pg))
    ws(pg,'shop')
    pg.locator('[data-act=lswitch2][data-id="bsa.keyverses"]').tap(); pg.wait_for_timeout(800)
    snap(pg,'08_after_add'); print('TOAST',tt(pg)); print(text(pg,1500).replace('\n',' | ')); show(pg,30)
    print('LS1', ls(pg))
