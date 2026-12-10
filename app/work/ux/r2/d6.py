from lib import *
bm=lambda pg: pg.evaluate("JSON.parse(localStorage.getItem('bsa.ui.v2')).bm")
st=lambda pg: pg.evaluate("document.getElementById('rscroll').scrollTop")
V=lambda pg,v: pg.evaluate("(()=>{const v=document.querySelector('.v[data-vid=\"JHN.13.%d\"]');return v?Math.round(v.getBoundingClientRect().top):null})()"%v)
with sync_playwright() as p:
    b,c,pg=setup_n(p,12,{'ch':13,'v':14})
    tap(pg,'[data-act=continue] >> visible=true','Продолжить'); pg.wait_for_timeout(1500)
    pg.mouse.move(200,500); pg.mouse.wheel(0,250); pg.wait_for_timeout(1500); print(bm(pg),st(pg))
    xy=pg.evaluate("""(()=>{const e=[...document.querySelectorAll('#rscroll [data-act=ent][data-id="person:peter"]')].find(e=>{const r=e.getBoundingClientRect();return r.top>150&&r.bottom<700});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()""")
    tapxy(pg,xy[0],xy[1],'Симон Пётр в тексте'); print('bm',bm(pg),st(pg))
    print('SHEET:',pg.inner_text('.sheet')[:300].replace('\n',' | ')); snap(pg,'d6_card')
    tap(pg,'[data-act=page][data-id=pchron]','Хроника'); print('bm',bm(pg)); print(pg.inner_text('body')[:500].replace('\n',' | ')); snap(pg,'d6_chron')
    print([e for e in els(pg) if e.startswith(('goverse','page','event','ev','back','sclose'))])
    evs=pg.evaluate("[...document.querySelectorAll('[data-act=goverse]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.dataset.id+'|'+e.innerText.replace(/ /g,' / ').slice(0,60))"); print(evs)
