from common import *
J=r"""()=>{const o={};document.querySelectorAll('#app button,#app [data-act],#app a,#app input').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height||r.bottom<0||r.top>innerHeight)return;if(r.width<44||r.height<44){const k=Math.round(r.width)+'x'+Math.round(r.height)+'|'+e.tagName+'.'+String(e.className).slice(0,30)+'|'+(e.dataset.act||'')+'|'+(e.getAttribute('aria-label')||e.textContent.trim()).slice(0,16);o[k]=1}});return Object.keys(o)}"""
with sync_playwright() as p:
    b,pg=start(p)
    print('home',pg.evaluate(J))
    pg.evaluate("BSA_UI.goRead(4)"); pg.wait_for_timeout(1200); print('read',pg.evaluate(J))
    pg.evaluate("document.querySelector('[data-act=chtab][data-id=people]')?.click()"); pg.wait_for_timeout(400)
    for tab in ('bible','workshop','profile'):
        pg.evaluate("BSA_UI.ui.stack=[];BSA_UI.ui.tab=%r;BSA_UI.render()"%tab); pg.wait_for_timeout(500); print(tab,pg.evaluate(J))
    b.close()
