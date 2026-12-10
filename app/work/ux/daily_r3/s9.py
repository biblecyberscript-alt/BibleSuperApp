from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'state7.json')
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1500)
    print('--layers'); 
    pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(400)
    pg.click('[data-act=layers]'); pg.wait_for_timeout(900); show(pg,900); snap(pg,'g0')
