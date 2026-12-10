from lib import *
V=lambda pg,v: pg.evaluate("(()=>{const v=document.querySelector('.v[data-vid=\"JHN.13.%d\"]');return v?Math.round(v.getBoundingClientRect().top):null})()"%v)
bm=lambda pg: pg.evaluate("JSON.parse(localStorage.getItem('bsa.ui.v2')).bm")
with sync_playwright() as p:
    b,c,pg=setup_n(p,12,{'ch':13,'v':14})
    tap(pg,'[data-act=continue] >> visible=true','Продолжить'); print('v14',V(pg,14),bm(pg))
    # Peter is in 13:6; scroll to find
    for i in range(10):
        pg.mouse.move(200,500); pg.mouse.wheel(0,250); pg.wait_for_timeout(300)
        n=pg.locator('[data-act=ent][data-id="person:peter"] >> visible=true').count()
        if n: break
    print('peter links visible',n, pg.evaluate("document.getElementById('rscroll').scrollTop"))
    print([e for e in els(pg) if 'peter' in e])
    # Peter near 13:36? tap first visible
    tap(pg,'[data-act=ent][data-id="person:peter"] >> visible=true','Пётр в тексте'); print(bm(pg)); snap(pg,'d3_a'); print(pg.inner_text('body')[:600].replace('\n',' | '))
    print(els(pg))
