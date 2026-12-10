from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1500)
    pg.mouse.move(200,500)
    for i in range(120):
        pg.mouse.wheel(0,300); pg.wait_for_timeout(40)
        t=pg.evaluate(r"document.querySelector('.gmo')?.innerText.replace(/\n+/g,'|').slice(0,300)")
        if t: print(i,t); pg.screenshot(path=S+'p1d_%d.png'%i); break
    print(pg.evaluate("JSON.stringify(BSA.state.readChapters)"))
    pg.evaluate("document.querySelector('#end .gto')?.scrollIntoView()"); pg.wait_for_timeout(500)
    pg.screenshot(path=S+'p1d_end.png')
    pg.evaluate("document.querySelector('.gto')?.click()"); pg.wait_for_timeout(1200)
    pg.screenshot(path=S+'p1d_plan.png')
    print(pg.evaluate(r"document.querySelector('#app').innerText.replace(/\n+/g,'|').slice(0,900)"))
    b.close()
