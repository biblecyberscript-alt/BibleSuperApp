from h2 import *
log=[]; n=[0]
with sync_playwright() as p:
    b,c,pg=start(p); watch(pg,log)
    for i in range(5): clk(pg,'[data-act=onb][data-id=next]',n,'Дальше'); pg.wait_for_timeout(500)
    clk(pg,'[data-act=onb][data-id=done]',n,'Начать читать'); pg.wait_for_timeout(1500)
    snap(pg,'r0'); show(pg,500)
    print('scrollTop',pg.evaluate("()=>document.getElementById('rscroll')&&document.getElementById('rscroll').scrollTop"))
    c.storage_state(path='st_read.json')
    print(log)
