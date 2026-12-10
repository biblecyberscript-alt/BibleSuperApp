from h2 import *
def swipe(pg,dx,y=520,steps=12):
    pg.mouse.move(195,y); pg.mouse.down(); 
    for i in range(1,steps+1): pg.mouse.move(195+dx*i/steps,y+0); 
    pg.mouse.up()
with sync_playwright() as p:
    b,c,pg=start(p,'st_unlocked.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=home]',n,'Главная',wait=900)
    pg.evaluate(r"()=>{document.querySelector('[data-act=fmtlib][data-id=\"bsa.game\"]').scrollIntoView({block:'center'})}"); pg.wait_for_timeout(400)
    tap(pg,'[data-act=fmtlib][data-id="bsa.game"]',n,'Игры',wait=1000)
    tap(pg,'[data-act=fmtopen][data-id="bsa.game"]',n,'Заместитель Пилата',wait=900)
    pg.mouse.click(195,705.5); pg.wait_for_timeout(1500); n[0]+=1; snap(pg,'t0'); dump(pg)
    print(pg.evaluate(r"()=>[...document.querySelectorAll('[data-act]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.top<844&&r.bottom>0}).map(e=>e.dataset.act+'|'+e.dataset.id+'|'+(e.innerText||e.getAttribute('aria-label')||'').slice(0,30))"))
    print(log)
