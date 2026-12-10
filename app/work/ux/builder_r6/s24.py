from lib import *
with sync_playwright() as p:
    b,c,pg=to_kv(p)
    c.storage_state(path=str(OUT/'state_kv_on.json'))
    b.close()
    b,c,pg=start(p, state=str(OUT/'state_kv_on.json'))
    pg.goto('http://localhost:8769/'); pg.wait_for_timeout(1800); coach(pg)
    print('cold start tab', pg.evaluate("()=>BSA_UI.ui.tab"), 'KVS', len(kvs(pg)))
    pg.locator('[data-act=tab][data-id=profile]').tap(); pg.wait_for_timeout(500)
    pg.get_by_text('Начать заново').first.scroll_into_view_if_needed(); pg.get_by_text('Начать заново').first.tap(); pg.wait_for_timeout(600)
    print('RESET dialog:', tt(pg)[:300]); snap(pg,'24_reset'); 
    print([ (e.get_attribute('data-act'),e.inner_text()) for e in pg.locator('[data-act=sclose],[data-act=reset],[data-act=confirm],button').all()][:12])
