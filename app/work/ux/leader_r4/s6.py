from h import *
def sc(pg): return pg.evaluate("()=>{const s=document.getElementById('rscroll');return s?Math.round(s.scrollTop):null}")
def topv(pg): return pg.evaluate("()=>{const s=document.getElementById('rscroll');if(!s)return null;const r=s.getBoundingClientRect();const v=[...document.querySelectorAll('.v[data-vid]')].find(e=>e.getBoundingClientRect().top>r.top+60);return v&&v.dataset.vid}")
def bm(pg): return __import__('json').loads(ls(pg)['b']).get('bm')
with sync_playwright() as p:
    b,c,pg=start(p,'st.json')
    pg.click('[data-act=search]'); pg.fill('#sq','колодец'); pg.wait_for_timeout(500)
    pg.click('[data-act=goverse] >> nth=0'); pg.wait_for_timeout(1500)
    pg.mouse.move(200,500)
    for i in range(2): pg.mouse.wheel(0,500); pg.wait_for_timeout(300)
    pg.wait_for_timeout(1500); print('mid',sc(pg),topv(pg),bm(pg)); snap(pg,'e0')
    pg.click('[data-act=chtab][data-id=people]'); pg.wait_for_timeout(700)
    pg.click('[data-act=ent][data-id="person:samaritan-woman"]'); pg.wait_for_timeout(1200); snap(pg,'e1'); show(pg,900)
    print(bm(pg))
    pg.go_back() if False else None
