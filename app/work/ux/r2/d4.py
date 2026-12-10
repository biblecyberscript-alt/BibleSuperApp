from lib import *
bm=lambda pg: pg.evaluate("JSON.parse(localStorage.getItem('bsa.ui.v2')).bm")
fv=lambda pg: pg.evaluate("(()=>{const vs=[...document.querySelectorAll('#rscroll .v')];const f=vs.find(v=>v.getBoundingClientRect().top>100);return f&&f.dataset.vid})()")
st=lambda pg: pg.evaluate("document.getElementById('rscroll').scrollTop")
with sync_playwright() as p:
    b,c,pg=setup_n(p,12,{'ch':13,'v':14})
    tap(pg,'[data-act=continue] >> visible=true','Продолжить'); pg.wait_for_timeout(1500); print(bm(pg),fv(pg),st(pg))
    for i in range(4):
        pg.mouse.move(200,500); pg.mouse.wheel(0,250); pg.wait_for_timeout(1500); print(bm(pg),fv(pg),st(pg))
