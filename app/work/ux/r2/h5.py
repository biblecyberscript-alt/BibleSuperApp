from lib import *
with sync_playwright() as p:
    b,c,pg=setup_n(p,3,{'ch':4,'v':1})
    tap(pg,'[data-act=continue]','Продолжить')
    tapxy(pg,79,68,'Поиск с обложки')
    pg.keyboard.type('Бог есть дух'); pg.wait_for_timeout(700)
    print([e for e in els(pg) if e.startswith('goverse')])
    tap(pg,'[data-act=goverse][data-id="JHN.4.24"]','результат 4:24'); snap(pg,'h5_a')
    print(pg.evaluate("(()=>{const v=document.querySelector('.v[data-vid=\"JHN.4.24\"]');return v?Math.round(v.getBoundingClientRect().top):null})()"))
    print(pg.inner_text('body')[-400:].replace('\n',' | '))
    # progress of plan: tap plank/g К плану
    print([e for e in els(pg) if 'chtab' in e])
    tap(pg,'[data-act=chtab][data-id=plan] >> visible=true','вкладка План'); snap(pg,'h5_plan'); print(pg.inner_text('body')[:900].replace('\n',' | '))
