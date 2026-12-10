from lib import *
def sw(pg): return pg.locator('[data-act=fswitch][data-id="bsa.keyverses"]')
with sync_playwright() as p:
    b,c,pg=to_kv(p)
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(600)
    ws(pg,'mine')
    print('sw attrs before', pg.evaluate("()=>{const e=document.querySelector('[data-act=fswitch][data-id=\"bsa.keyverses\"]');return e.outerHTML.slice(0,200)+'|'+e.innerText}"))
    sw(pg).tap(); pg.wait_for_timeout(600); print('OFF toast/page:', tt(pg)[:200]); snap(pg,'13_off')
    print('sw attrs after', pg.evaluate("()=>{const e=document.querySelector('[data-act=fswitch][data-id=\"bsa.keyverses\"]');return e.outerHTML.slice(0,200)}"))
    print('mine text', text(pg,700).replace('\n',' | '))
    # reading
    pg.locator('[data-act=tab][data-id=bible]').tap(); pg.wait_for_timeout(1000)
    print('where', pg.evaluate("()=>BSA_UI.ui.tab+' '+(BSA_UI.ui.ch||'')"), 'KVS', kvs(pg)); snap(pg,'13_read_off')
    print(text(pg,200).replace('\n',' | '))
    # reload
    pg.reload(); pg.wait_for_timeout(1500); coach(pg)
    print('after reload tab', pg.evaluate("()=>BSA_UI.ui.tab")); 
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(600); ws(pg,'mine')
    print('mine after reload', text(pg,700).replace('\n',' | '))
    print('sw after reload', pg.evaluate("()=>document.querySelector('[data-act=fswitch][data-id=\"bsa.keyverses\"]')?.outerHTML.slice(0,200)"))
    ws(pg,'shop'); print('shop kv row btn:', pg.evaluate("()=>[...document.querySelectorAll('[data-id=\"bsa.keyverses\"]')].map(e=>e.dataset.act+':'+e.innerText)"))
    c.storage_state(path=str(OUT/'state_kv_off.json'))
