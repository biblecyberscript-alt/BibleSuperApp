from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=profile]',n,'Профиль',wait=800)
    pg.mouse.move(195,600); pg.mouse.wheel(0,900); pg.wait_for_timeout(500)
    tap(pg,'[data-act=showmode]',n,'Режим показа',wait=900)
    tap(pg,'[data-act=tab][data-id=workshop]',n,'Мастерская',wait=800)
    tap(pg,'[data-act=page][data-id=format]',n,'Игровой режим',wait=900)
    tap(pg,'[data-act=demo][data-id=readAll]',n,'Отметить книгу прочитанной',wait=1200); snap(pg,'o2'); dump(pg); print(pg.inner_text('body')[:400].replace('\n',' | '))
    c.storage_state(path='st_unlocked.json')
    print(log)
