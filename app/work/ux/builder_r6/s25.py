from lib import *
with sync_playwright() as p:
    b,c,pg=start(p, state=str(OUT/'state_kv_on.json'))
    pg.goto('http://localhost:8769/'); pg.wait_for_timeout(1800); coach(pg)
    pg.locator('[data-act=tab][data-id=profile]').tap(); pg.wait_for_timeout(500)
    e=pg.locator('[data-act=resetc]'); e.scroll_into_view_if_needed(); e.tap(); pg.wait_for_timeout(700)
    snap(pg,'25_reset'); print(text(pg,400).replace('\n',' | ')); show(pg,10)
