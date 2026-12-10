from common import *
J=r"""(sels)=>sels.map(s=>{const e=document.querySelector(s);if(!e)return s+': none';const c=getComputedStyle(e),a=getComputedStyle(e,'::after'),b=getComputedStyle(e,'::before');return s+': pos='+c.position+' after='+a.content+' before='+b.content+' ov='+c.overflow})"""
S1=['.glass[data-act=search]','.st','.cta[data-act=goverse]','.cta[data-act=ws]','[data-act=hedit]','.nav button','.sbtn3','.glass[data-act=layers]','.glass[data-act=aa]','.wsearch','[data-act=ws].on','.switch','.ap.empty','button[data-act=ws]:not(.on):not(.ap)']
with sync_playwright() as p:
    b,pg=start(p)
    print('\n'.join(pg.evaluate(J,S1)))
    pg.evaluate("BSA_UI.goRead(4)"); pg.wait_for_timeout(1200); print('\n'.join(pg.evaluate(J,S1)))
    b.close()
