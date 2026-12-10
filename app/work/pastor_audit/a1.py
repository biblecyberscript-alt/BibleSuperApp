from common import *
JS=r"""()=>{const o={};document.querySelectorAll('#app *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height||r.bottom<0||r.top>innerHeight)return;const s=getComputedStyle(e);if(s.visibility=='hidden'||s.display=='none')return;const t=[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim());if(!t)return;const fs=parseFloat(s.fontSize);if(fs<11){const k=fs+'|'+(e.parentElement.className+'>'+e.className).slice(0,50)+'|'+e.textContent.trim().slice(0,18);o[k]=1}});return Object.keys(o)}"""
with sync_playwright() as p:
    b,pg=newpage(p); pg.goto(URL); pg.wait_for_timeout(2000)
    for i in range(5):
        print('onb',i,pg.evaluate(JS))
        pg.evaluate("document.querySelector('[data-act=onb][data-id=next]')?.click()"); pg.wait_for_timeout(500)
    pg.evaluate("BSA_UI.ui.onboarded=true;BSA_UI.ui.stack=[];BSA_UI.ui.tab='home';BSA_UI.render()"); pg.wait_for_timeout(800)
    print('home',pg.evaluate(JS))
    for y in (600,1200,1800):
        pg.evaluate("(()=>{const s=document.querySelector('.scroll');if(s)s.scrollTop=%d})()"%y); pg.wait_for_timeout(300)
        print('home',y,pg.evaluate(JS))
    for tab in ('bible','workshop','profile','lib','format'):
        pg.evaluate("BSA_UI.ui.tab=%r;BSA_UI.render()"%tab); pg.wait_for_timeout(500); print(tab,pg.evaluate(JS))
    b.close()
