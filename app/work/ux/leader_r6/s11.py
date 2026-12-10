from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'st0.json')
    ch6(pg)
    pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=0}"); pg.wait_for_timeout(400)
    pg.click('[data-act=ws][data-id=shop]'); pg.wait_for_timeout(900)
    pg.click('[data-act=lswitch2][data-id="bsa.keyverses"]'); pg.wait_for_timeout(1000); snap(pg,'k0'); print(pg.inner_text('body')[-700:].replace('\n',' | ')); print([a for a in els(pg) if not a.startswith(('toast','tab|','wscat'))])
    pg.click('[data-act=tab][data-id=bible]'); pg.wait_for_timeout(1200); snap(pg,'k1'); print('BIBLE',pg.inner_text('body')[:150].replace('\n',' | '))
    pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=0}"); pg.wait_for_timeout(500)
    print(pg.evaluate(r"()=>[...document.querySelectorAll('[class*=key],[data-act*=key],[data-act=kv]')].map(e=>e.className+'|'+e.dataset.act+'|'+e.innerText.slice(0,50))"))
    print('layers badge',pg.inner_text('[data-act=layers]'))
    # scroll to find the strips
    pg.evaluate("()=>{const e=document.querySelector('[class*=keyv],[class*=kverse],[data-act=kv]');if(e)e.scrollIntoView({block:'center'})}"); pg.wait_for_timeout(600); snap(pg,'k2')
    # via search to 6:35
    pg.click('[data-act=search]'); pg.fill('#sq','6:35'); pg.wait_for_timeout(500); pg.click('[data-act=goverse] >> nth=0'); pg.wait_for_timeout(1500); snap(pg,'k3')
    print(pg.evaluate(r"()=>{const v=document.querySelector('.v[data-vid=\"JHN.6.35\"]');return v?v.parentElement.innerText.slice(0,200)+'||'+v.outerHTML.slice(0,300):'none'}"))
