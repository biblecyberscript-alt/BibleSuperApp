from lib import *
with sync_playwright() as p:
    b,c,pg=start(p, state=str(OUT/'state_kv_off.json'))
    pg.goto('http://localhost:8769/'); pg.wait_for_timeout(1500); coach(pg)
    pg.locator('[data-act=tab][data-id=profile]').tap(); pg.wait_for_timeout(600); snap(pg,'15_profile'); print('PROFILE:', text(pg,2500).replace('\n',' | ')); show(pg,30)
