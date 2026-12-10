from lib import *
with sync_playwright() as p:
    b,c,pg=start(p)
    pg.goto('http://localhost:8769/'); pg.wait_for_timeout(1200)
    for i in range(7):
        t=pg.locator('[data-act=onb][data-id=next]')
        if not t.count(): break
        print('--- onb', i); print(text(pg,400).split('\n')[-12:]); 
        snap(pg,f'02_onb{i}'); t.first.tap(); pg.wait_for_timeout(500)
    print('--- after'); print(text(pg,300)); show(pg,25); snap(pg,'02_after')
    c.storage_state(path=str(OUT/'state1.json'))
