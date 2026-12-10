from common import *
with sync_playwright() as p:
    b,pg=newpage(p)
    pg.goto(URL); pg.wait_for_timeout(2000)
    pg.click('.onb button[data-id=skip]'); pg.wait_for_timeout(800)
    pg.evaluate("BSA_UI.goRead(1)"); pg.wait_for_timeout(1000)
    pg.mouse.move(200,500)
    # scroll gradually until q at y~250
    for i in range(30):
        bb=pg.evaluate("(()=>{const e=document.querySelector('.gm[data-id^=\"q:\"]');const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
        if bb[1]<260: break
        pg.mouse.wheel(0,100); pg.wait_for_timeout(120)
    print(bb, pg.evaluate("[...document.querySelectorAll('.gm')].map(e=>e.dataset.id+':'+Math.round(e.getBoundingClientRect().top))"))
    pg.screenshot(path=S+'13c_q_near_top.png')
    pg.mouse.click(bb[0],bb[1]); pg.wait_for_timeout(1500)
    pg.screenshot(path=S+'14d_q_open_top.png')
    print(pg.evaluate("[...document.querySelectorAll('.gmo,.gcl,.qwin,.sheet')].map(e=>e.className)"))
    b.close()
