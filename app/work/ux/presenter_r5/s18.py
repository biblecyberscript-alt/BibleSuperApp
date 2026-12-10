from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=profile]',n,'Профиль',wait=800)
    pg.mouse.move(195,600); pg.mouse.wheel(0,900); pg.wait_for_timeout(500); n[0]+=1; print('[swipe] прокрутка профиля'); snap(pg,'k0')
    tap(pg,'[data-act=showmode]',n,'Режим показа',wait=900); snap(pg,'k1'); dump(pg); print(pg.inner_text('body')[:900].replace('\n',' | '))
    print(log)
