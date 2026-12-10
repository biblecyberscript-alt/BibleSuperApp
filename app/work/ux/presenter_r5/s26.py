from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_unlocked.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=home]',n,'Главная',wait=900)
    pg.evaluate(r"()=>{const s=document.querySelector('[data-act=fmtlib][data-id=\"bsa.game\"]');s.scrollIntoView({block:'center'})}")
    pg.wait_for_timeout(400)
    tap(pg,'[data-act=fmtlib][data-id="bsa.game"]',n,'Игры',wait=1200); snap(pg,'p1'); dump(pg)
    print(log)
