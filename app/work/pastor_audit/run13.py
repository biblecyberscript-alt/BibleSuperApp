from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.evaluate("BSA_UI.goRead(1)"); pg.wait_for_timeout(1000)
    bb=scroll_to(pg,'.gm[data-id^="q:"]'); pg.mouse.click(*bb); pg.wait_for_timeout(1200)
    print('--q'); dump(pg,'.gcl button, .gcl [data-act]',20)
    print(summarize(pg.evaluate(AUDIT_JS)))
    pg.click('.gcl [data-act=g][data-g=ans] >> nth=0'); pg.wait_for_timeout(1200)
    pg.screenshot(path=S+'15_q_answered.png')
    dump(pg,'.gcl button, .gcl [data-act]',20)
    print(summarize(pg.evaluate(AUDIT_JS)))
    pg.mouse.click(60,150)  # tap outside? 
    b.close()
