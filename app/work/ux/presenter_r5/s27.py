from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_unlocked.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=home]',n,'Главная',wait=900)
    pg.evaluate(r"()=>{document.querySelector('[data-act=fmtlib][data-id=\"bsa.game\"]').scrollIntoView({block:'center'})}"); pg.wait_for_timeout(400)
    tap(pg,'[data-act=fmtlib][data-id="bsa.game"]',n,'Игры',wait=1000)
    t=time.time(); tap(pg,'[data-act=fmtopen][data-id="bsa.game"]',n,'Заместитель Пилата',wait=100)
    for ms in (300,800,1500,2500):
        pg.wait_for_timeout(ms if ms==300 else 600); pg.screenshot(path=f'q_{ms}.png')
    dump(pg); print(pg.inner_text('body')[:300].replace('\n',' | '))
    fr=pg.frames; print('frames',[f.url[-60:] for f in fr])
    print(log)
