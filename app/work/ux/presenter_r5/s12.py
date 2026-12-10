from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log); go4(pg)
    pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=500}"); pg.wait_for_timeout(300)
    tap(pg,'[data-act=chtab][data-id=events]',n,'Вкладка События',wait=800); snap(pg,'e0'); dump(pg); print('scroll',scr(pg))
    print(pg.evaluate("()=>[...document.querySelectorAll('[data-act]')].filter(e=>{const r=e.getBoundingClientRect();return r.top>300&&r.top<844&&r.width>0}).map(e=>e.dataset.act+'|'+e.dataset.id+'|'+e.innerText.slice(0,40).replace(/\n/g,' '))"))
    print(log)
    c.storage_state(path='st_ev.json')
