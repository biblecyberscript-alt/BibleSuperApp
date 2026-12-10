from lib import *
bm=lambda pg: pg.evaluate("JSON.parse(localStorage.getItem('bsa.ui.v2')).bm")
st=lambda pg: pg.evaluate("document.getElementById('rscroll').scrollTop")
with sync_playwright() as p:
    b,c,pg=setup_n(p,12,{'ch':13,'v':14})
    tap(pg,'[data-act=continue] >> visible=true','Продолжить'); pg.wait_for_timeout(1500)
    pg.mouse.move(200,500); pg.mouse.wheel(0,250); pg.wait_for_timeout(1500); print(bm(pg),st(pg))
    info=pg.evaluate("""[...document.querySelectorAll('#rscroll [data-act=ent][data-id="person:peter"]')].map(e=>{const r=e.getBoundingClientRect();const v=e.closest('.v');return [Math.round(r.top),v&&v.dataset.vid]})""")
    print(info)
    tap(pg,'[data-act=ent][data-id="person:peter"] >> visible=true','Пётр в тексте'); pg.wait_for_timeout(800); print(bm(pg),st(pg))
    # close card, see scroll
    tap(pg,'[data-act=sclose] >> visible=true','закрыть'); print(bm(pg),st(pg)); 
