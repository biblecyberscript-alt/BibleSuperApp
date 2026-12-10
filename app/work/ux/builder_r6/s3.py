from lib import *
with sync_playwright() as p:
    b,c,pg=start(p)
    onb(pg); snap(pg,'03_coach')
    for i in range(5):
        co=pg.locator('.coach')
        if not co.count(): break
        print('COACH',i,co.first.inner_text().replace('\n',' | '), [ (x.get_attribute('data-act'),x.get_attribute('data-id')) for x in co.first.locator('[data-act]').all()])
        co.first.locator('[data-act]').last.tap(); pg.wait_for_timeout(500)
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(800)
    snap(pg,'03_ws'); print(text(pg,3500)); show(pg,50)
    c.storage_state(path=str(OUT/'state_onb.json'))
