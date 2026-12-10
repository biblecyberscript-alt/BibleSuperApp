from common import *
with sync_playwright() as p:
    b,pg=newpage(p)
    pg.goto(URL); pg.wait_for_timeout(2000)
    pg.click('.onb button[data-id=skip]'); pg.wait_for_timeout(800)
    for ch in range(1,22):
        pg.evaluate(f"BSA_UI.goRead({ch})"); pg.wait_for_timeout(300)
        r=pg.evaluate("[...document.querySelectorAll('.gm[data-act=g]')].map(e=>(e.dataset.act)+':'+(e.dataset.id||'').slice(0,10))")
        print(ch,r)
    b.close()
