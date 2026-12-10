from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=profile]',n,'Профиль',wait=800); snap(pg,'j0'); dump(pg)
    print(pg.evaluate("()=>document.body.innerText.slice(0,1500)").replace('\n',' | '))
    pg.mouse.move(195,600); pg.mouse.wheel(0,600); pg.wait_for_timeout(500); snap(pg,'j1'); dump(pg)
    print(log)
