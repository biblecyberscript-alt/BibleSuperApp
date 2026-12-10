from lib import *
V=lambda pg,v: pg.evaluate("(()=>{const v=document.querySelector('.v[data-vid=\"JHN.13.%d\"]');return v?Math.round(v.getBoundingClientRect().top):null})()"%v)
with sync_playwright() as p:
    b,c,pg=setup_n(p,12,{'ch':13,'v':14})
    tap(pg,'[data-act=continue] >> visible=true','Продолжить'); print('v14',V(pg,14)); snap(pg,'d2_a')
    for i in range(3): pg.mouse.move(200,500); pg.mouse.wheel(0,200); pg.wait_for_timeout(400)
    pg.wait_for_timeout(1200)
    print(pg.evaluate("document.getElementById('rscroll').scrollTop"))
    pg.reload(); pg.wait_for_timeout(1800)
    print('COLD:',pg.inner_text('body')[:150].replace('\n',' | ')); print('v14 top',V(pg,14), pg.evaluate("document.getElementById('rscroll')&&document.getElementById('rscroll').scrollTop")); snap(pg,'d2_cold')
    print(pg.evaluate("localStorage.getItem('bsa.ui.v2')")[:400])
