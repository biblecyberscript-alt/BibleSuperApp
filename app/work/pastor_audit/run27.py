from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1500)
    pg.mouse.wheel(0,800); pg.wait_for_timeout(500)
    pg.click('[data-act=aa] >> visible=true >> nth=0'); pg.wait_for_timeout(900)
    pg.click('[data-act=theme][data-id=light]'); pg.wait_for_timeout(600); pg.mouse.click(195,60); pg.wait_for_timeout(1200)
    print('sheet still:',pg.evaluate("!!document.querySelector('.sheet')"), pg.evaluate("[...document.querySelectorAll('.sheet,.scrim,#layer *')].length"))
    pg.screenshot(path=S+'45_light_after_close.png')
    pg.mouse.move(200,500); pg.mouse.wheel(0,-200); pg.wait_for_timeout(800)
    pg.click('[data-act=tab][data-id=home]'); pg.wait_for_timeout(1000)
    pg.screenshot(path=S+'46_home_light.png')
    # gutter i contrast in light
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1200)
    pg.mouse.wheel(0,900); pg.wait_for_timeout(500)
    print(pg.evaluate("(()=>{const e=document.querySelector('.gm.g');const s=getComputedStyle(e);return [s.color,s.opacity]})()"))
    b.close()
