from common import *
with sync_playwright() as p:
    b,pg=newpage(p)
    pg.goto(URL); pg.wait_for_timeout(2000)
    pg.click('.onb button[data-id=skip]'); pg.wait_for_timeout(800)
    pg.evaluate("BSA_UI.goRead(1)"); pg.wait_for_timeout(1000)
    for i in range(7):
        pg.mouse.move(200,500); pg.mouse.wheel(0,300); pg.wait_for_timeout(250)
        bb=pg.evaluate("(()=>{const e=document.querySelector('.gm[data-id^=\"q:\"]');if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
        if bb and 200<bb[1]<700: break
    print(bb); pg.screenshot(path=S+'13b_q_icon.png')
    pg.mouse.click(bb[0],bb[1]); pg.wait_for_timeout(1500)
    pg.screenshot(path=S+'14c_q_open.png')
    print(pg.evaluate("document.querySelector('#layer').innerHTML.length"), pg.evaluate("!!document.querySelector('.stepend, #jend, .sheet')"))
    print(pg.evaluate("[...document.querySelectorAll('#layer *')].slice(0,6).map(e=>e.tagName+'.'+e.className+'#'+e.id)"))
    b.close()
