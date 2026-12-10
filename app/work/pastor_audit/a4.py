from common import *
J=r"""()=>[...document.querySelectorAll('[data-act=ws],.switch,[data-act=fswitch]')].map(e=>{const c=getComputedStyle(e),a=getComputedStyle(e,'::after'),b=getComputedStyle(e,'::before'); return e.tagName+'.'+e.className+' par='+e.parentElement.className+' pos='+c.position+' af='+a.content+' bf='+b.content+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)}).slice(0,12)"""
with sync_playwright() as p:
    b,pg=start(p)
    for tab in ('workshop','profile'):
        pg.evaluate("BSA_UI.ui.stack=[];BSA_UI.ui.tab=%r;BSA_UI.render()"%tab); pg.wait_for_timeout(500); print('\n'.join(pg.evaluate(J)))
    b.close()
