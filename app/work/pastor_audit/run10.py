from common import *
with sync_playwright() as p:
    b,pg=newpage(p)
    pg.goto(URL); pg.wait_for_timeout(2000)
    pg.click('.onb button[data-id=skip]'); pg.wait_for_timeout(800)
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1200)
    pg.mouse.wheel(0,500); pg.wait_for_timeout(400)
    for i in range(3):
        prevch(pg); pg.wait_for_timeout(1000)
    q=pg.locator('.gm[data-act=g][data-id^="q:"]').first
    q.scroll_into_view_if_needed(); pg.wait_for_timeout(500)
    q.click(); pg.wait_for_timeout(250)
    pg.screenshot(path=S+'14a_q_click_250ms.png')
    pg.wait_for_timeout(1200)
    pg.screenshot(path=S+'14b_q_click_1500ms.png')
    print(pg.evaluate("[...document.querySelectorAll('#app > *, #layer > *')].map(e=>e.tagName+'.'+e.className+'#'+e.id)"))
    print(pg.evaluate("document.body.innerHTML.match(/class=\"ask[^\"]*\"/g)"))
    print(pg.evaluate("[...document.querySelectorAll('[data-act=askgo],[data-act=askclose]')].map(e=>e.dataset.act+' '+e.textContent+JSON.stringify(e.getBoundingClientRect()))"))
    b.close()
