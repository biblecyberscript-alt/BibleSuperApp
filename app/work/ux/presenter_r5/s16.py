from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log); go4(pg)
    pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=520}"); pg.wait_for_timeout(300); snap(pg,'i_on')
    tap(pg,'[data-act=tab][data-id=workshop]',n,'Мастерская',wait=700)
    tap(pg,'[data-act=fswitch][data-id="bsa.dossier"]',n,'Выкл Персонажи',wait=500); snap(pg,'i_ws_off'); print(pg.inner_text('body')[:250].replace('\n','|'))
    tap(pg,'[data-act=fswitch][data-id="bsa.map"]',n,'Выкл Карта',wait=500)
    tap(pg,'[data-act=tab][data-id=bible]',n,'Библия',wait=1000); snap(pg,'i_off'); print('scroll',scr(pg)); print(pg.inner_text('body')[:300].replace('\n','|'))
    print([a for a in els(pg) if a.startswith(('ent','chtab','g|'))][:12])
    tap(pg,'[data-act=tab][data-id=workshop]',n,'Мастерская',wait=700)
    tap(pg,'[data-act=fswitch][data-id="bsa.dossier"]',n,'Вкл Персонажи',wait=500)
    tap(pg,'[data-act=fswitch][data-id="bsa.map"]',n,'Вкл Карта',wait=500)
    tap(pg,'[data-act=tab][data-id=bible]',n,'Библия',wait=1000); snap(pg,'i_on2'); print('scroll',scr(pg)); print([a for a in els(pg) if a.startswith(('ent','chtab'))][:10])
    print(log)
