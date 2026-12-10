from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'state7.json')
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1500)
    pg.click('[data-act=layers]'); pg.wait_for_timeout(700)
    pg.click('[data-act=aa]'); pg.wait_for_timeout(700)
    pg.click('[data-act=fs][data-id="20"]'); pg.wait_for_timeout(700); snap(pg,'h0')
    pg.click('[data-act=theme][data-id=light]'); pg.wait_for_timeout(900); snap(pg,'h1')
    pg.mouse.click(361,400); pg.wait_for_timeout(900); snap(pg,'h2')
    print(ls(pg)['b'])
    for i in range(4):
        pg.mouse.move(200,500); pg.mouse.wheel(0,500); pg.wait_for_timeout(600)
    snap(pg,'h3'); print(ls(pg)['b'])
    c.storage_state(path='state_after_r3.json')
    pg.reload(); pg.wait_for_timeout(2000); snap(pg,'h4'); show(pg,150); print(ls(pg)['b'])
    print(pg.evaluate("()=>({fs:getComputedStyle(document.querySelector('.verse,[data-v],p')||document.body).fontSize,bg:getComputedStyle(document.body).backgroundColor})"))
