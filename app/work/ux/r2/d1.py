from lib import *
V=lambda pg,v: pg.evaluate("(()=>{const v=document.querySelector('.v[data-vid=\"JHN.13.%d\"]');return v?Math.round(v.getBoundingClientRect().top):null})()"%v)
with sync_playwright() as p:
    b,c,pg=setup_n(p,12,{'ch':13,'v':14})
    print('HOME:',pg.inner_text('body')[:300].replace('\n',' | ')); snap(pg,'d1_home')
    # cold start: reload (as if app reopened)
    pg.reload(); pg.wait_for_timeout(1800)
    print('COLD:',pg.inner_text('body')[:200].replace('\n',' | ')); print('v14 top',V(pg,14)); snap(pg,'d1_cold')
    # go to home then continue
    if V(pg,14) is None or V(pg,14)>800 or V(pg,14)<0:
        pg.mouse.move(200,500); pg.mouse.wheel(0,-120); pg.wait_for_timeout(600)
        tap(pg,'[data-act=tab][data-id=home]','Главная')
    tap(pg,'[data-act=continue] >> visible=true','Продолжить')
    pg.wait_for_timeout(600); print('v14 top',V(pg,14)); snap(pg,'d1_cont')
