from h2 import *
log=[]; n=[0]
with sync_playwright() as p:
    b,c,pg=start(p); watch(pg,log)
    clk(pg,'[data-act=onb][data-id=skip]',n,'Пропустить онб'); pg.wait_for_timeout(600)
    snap(pg,'q0'); print([a for a in els(pg) if a.startswith(('coach','onb'))])
    clk(pg,'[data-act=coach][data-id=skip]',n,'Пропустить тур'); pg.wait_for_timeout(500)
    t=time.time(); pg.click('[data-act=continue] >> nth=0'); 
    pg.wait_for_selector('#rscroll',timeout=5000); print('open reader ms',int((time.time()-t)*1000)); n[0]+=1
    pg.wait_for_timeout(1200); snap(pg,'q1'); print(pg.inner_text('body')[:600].replace('\n',' | ')); print(els(pg))
    c.storage_state(path='st_clean_skip.json'); print(log)
