from s36 import summ, uistate
from s32 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_used.json'); watch(pg,log)
    print('loaded',body(pg)[:40].replace('\n','|'))
    pg.mouse.move(195,600); pg.mouse.wheel(0,1500); pg.wait_for_timeout(500)
    tap(pg,'[data-act=aa]',n,'Текст и тема',wait=800)
    tap(pg,'[data-act]',n,'Светлая',txt='Светлая',wait=100); 
    for ms in (0,1):
        pg.wait_for_timeout(150); snap(pg,f'th{ms}')
    tap(pg,'[data-act=fs][data-id="20"]',n,'размер 20',wait=400); snap(pg,'th2'); print([a for a in els(pg) if a.startswith('fs')])
    tap(pg,'[data-act=sclose]',n,'закрыть',wait=500)
    tap(pg,'[data-act=tab][data-id=bible]',n,'Библия',wait=1000); snap(pg,'th3')
    print(body(pg)[:80].replace('\n',' | '))
    c.storage_state(path='st_used2.json'); print(log)
