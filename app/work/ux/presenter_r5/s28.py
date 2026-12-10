from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_unlocked.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=home]',n,'Главная',wait=900)
    pg.evaluate(r"()=>{document.querySelector('[data-act=fmtlib][data-id=\"bsa.game\"]').scrollIntoView({block:'center'})}"); pg.wait_for_timeout(400)
    tap(pg,'[data-act=fmtlib][data-id="bsa.game"]',n,'Игры',wait=1000)
    tap(pg,'[data-act=fmtopen][data-id="bsa.game"]',n,'Заместитель Пилата',wait=900)
    print(pg.evaluate(r"()=>{const e=document.querySelector('[data-act=spmenu][data-id=new]');const r=e.getBoundingClientRect();const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return [r.left|0,r.top|0,r.width|0,r.height|0,t.className,t.innerText.slice(0,30)]}"))
    print('pill rect',pg.evaluate(r"()=>{const r=document.querySelector('[data-act=step]').parentElement.getBoundingClientRect();return [r.left|0,r.top|0,r.width|0,r.height|0]}"))
    # real tap on the button centre
    pos=pg.evaluate(r"()=>{const e=document.querySelector('[data-act=spmenu][data-id=new]');const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")
    pg.mouse.click(*pos); pg.wait_for_timeout(900); n[0]+=1; print('[tap Новая игра по координате]'); snap(pg,'r0'); dump(pg)
    print(log)
