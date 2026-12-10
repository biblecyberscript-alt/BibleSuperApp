from common import *
with sync_playwright() as p:
    b,pg=newpage(p)
    pg.goto(URL); pg.wait_for_timeout(2000)
    pg.click('.onb button[data-id=skip]'); pg.wait_for_timeout(800)
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1200)
    pg.mouse.wheel(0,500); pg.wait_for_timeout(400)
    for i in range(3):
        prevch(pg); pg.wait_for_timeout(1000)
    pg.screenshot(path=S+'12_ch1_top.png')
    q=pg.locator('.gm[data-act=g][data-id^="q:"]').first
    q.scroll_into_view_if_needed(); pg.wait_for_timeout(500)
    pg.screenshot(path=S+'13_q_icon_in_text.png')
    print(q.bounding_box())
    q.click(); pg.wait_for_timeout(1500)
    pg.screenshot(path=S+'14_q_bubble.png')
    print('--q'); dump(pg,'#app .ask button, #app .ask [data-act], #app #layer button',50)
    print(summarize(pg.evaluate(AUDIT_JS)))
    pg.click('.ask [data-act=askgo]'); pg.wait_for_timeout(1500)
    pg.screenshot(path=S+'15_q_answer1.png')
    dump(pg,'#app .ask button, #app .ask [data-act]',50)
    print(summarize(pg.evaluate(AUDIT_JS)))
    print(pg.logs)
    b.close()
