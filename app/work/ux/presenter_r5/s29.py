from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_unlocked.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=home]',n,'Главная',wait=900)
    pg.evaluate(r"()=>{document.querySelector('[data-act=fmtlib][data-id=\"bsa.game\"]').scrollIntoView({block:'center'})}"); pg.wait_for_timeout(400)
    tap(pg,'[data-act=fmtlib][data-id="bsa.game"]',n,'Игры',wait=1000)
    tap(pg,'[data-act=fmtopen][data-id="bsa.game"]',n,'Заместитель Пилата',wait=900)
    print(pg.evaluate(r"()=>{const r=document.querySelector('.pstrip').getBoundingClientRect();return [r.top,r.bottom]}"))
    pg.mouse.click(195,705.5); pg.wait_for_timeout(900); print('[tap y=705]'); snap(pg,'r1'); print(pg.inner_text('body')[:200].replace('\n',' | '))
    print(log)
