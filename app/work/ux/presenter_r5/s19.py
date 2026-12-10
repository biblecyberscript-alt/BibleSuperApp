from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=profile]',n,'Профиль',wait=800)
    pg.mouse.move(195,600); pg.mouse.wheel(0,900); pg.wait_for_timeout(500)
    tap(pg,'[data-act=showmode]',n,'Режим показа',wait=900)
    snap(pg,'sm0')
    tap(pg,'[data-act=step]',n,'Далее',wait=1500); snap(pg,'sm1'); dump(pg)
    print(pg.evaluate("()=>[...document.querySelectorAll('[data-act=step],[data-act=smnext],[data-act=smexit]')].map(e=>e.outerHTML.slice(0,160))"))
    print(log)
