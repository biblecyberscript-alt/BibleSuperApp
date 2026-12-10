from common import *
with sync_playwright() as p:
    b,pg=newpage(p)
    pg.goto(URL); pg.wait_for_timeout(2000)
    pg.click('.onb button[data-id=skip]'); pg.wait_for_timeout(800)
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1500)
    pg.screenshot(path=S+'08_read_ch4_top.png')
    print('--read top'); dump(pg,n=40)
    print(summarize(pg.evaluate(AUDIT_JS)))
    # scroll to text
    pg.click('[data-act=chtab][data-id=text]') if pg.query_selector('[data-act=chtab][data-id=text]') else None
    pg.mouse.wheel(0,700); pg.wait_for_timeout(600)
    pg.screenshot(path=S+'09_read_ch4_text.png')
    dump(pg,n=40)
    print(summarize(pg.evaluate(AUDIT_JS)))
    print(pg.logs)
    b.close()
