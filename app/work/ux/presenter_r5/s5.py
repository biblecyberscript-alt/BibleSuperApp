from h2 import *
log=[]; n=[0]
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    tap(pg,'[data-act=search]',n,'Поиск'); pg.wait_for_timeout(400)
    pg.type('#sq','Ин 4',delay=60); pg.wait_for_timeout(500); snap(pg,'t0')
    print(pg.inner_text('body')[:300].replace('\n',' | ')); print([a for a in els(pg)][:25])
    print(log)
