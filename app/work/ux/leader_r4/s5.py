from h import *
def sc(pg): return pg.evaluate("()=>{const s=document.getElementById('rscroll');return s?Math.round(s.scrollTop):null}")
def topv(pg): return pg.evaluate("()=>{const s=document.getElementById('rscroll');if(!s)return null;const r=s.getBoundingClientRect();const v=[...document.querySelectorAll('.v[data-vid]')].find(e=>e.getBoundingClientRect().top>r.top+60);return v&&v.dataset.vid}")
if __name__=="__main__":
  pass
with sync_playwright() as p:
    b,c,pg=start(p,'st.json')
    pg.click('[data-act=search]'); pg.fill('#sq','колодец'); pg.wait_for_timeout(500)
    pg.click('[data-act=goverse] >> nth=0'); pg.wait_for_timeout(1500)
    # scroll to verse ~ 25
    pg.mouse.move(200,500)
    for i in range(6): pg.mouse.wheel(0,600); pg.wait_for_timeout(300)
    pg.wait_for_timeout(800); print('before',sc(pg),topv(pg)); snap(pg,'d0')
    for t in ['people','places','events','plan','ill']:
        pg.click(f'[data-act=chtab][data-id={t}]'); pg.wait_for_timeout(600); print(t,sc(pg)); snap(pg,'d_'+t)
        if t=='plan': show(pg,900)
    pg.click('[data-act=chtab][data-id=text]'); pg.wait_for_timeout(800); print('back text',sc(pg),topv(pg)); snap(pg,'d_back')
