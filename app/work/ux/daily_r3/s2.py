from h import *
def vis(pg):
    return pg.evaluate("""()=>{const o={};const sc=document.scrollingElement;o.sy=sc.scrollTop;
    const vs=[...document.querySelectorAll('[data-v],[data-verse],.v,.verse')].filter(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.top<844&&r.height>0}).slice(0,3).map(e=>(e.dataset.v||e.dataset.verse||'')+':'+e.innerText.slice(0,30));o.vs=vs;return o}""")
with sync_playwright() as p:
    b,c,pg=start(p,'state7.json')
    show(pg,200)
    pg.click('[data-act=continue] >> nth=0'); N=1; pg.wait_for_timeout(1500)
    print('after continue 1 tap'); show(pg,500); print(vis(pg)); snap(pg,'a1')
    pg.mouse.move(200,500); pg.mouse.wheel(0,300); pg.wait_for_timeout(800); snap(pg,'a2'); print(vis(pg)); show(pg,300)
    print(ls(pg)['b'])
