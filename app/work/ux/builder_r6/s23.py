from lib import *
with sync_playwright() as p:
    b,c,pg=to_kv(p)
    pg.locator('#sticky [data-act=search]').first.tap(); pg.wait_for_timeout(500)
    inp=pg.locator('input').first; inp.fill('ключевой'); pg.wait_for_timeout(800)
    print('SEARCH ключевой:', text(pg,600).replace('\n',' | ')[:500]); snap(pg,'23_search')
    inp.fill('любовь'); pg.wait_for_timeout(800); print('SEARCH любовь:', text(pg,600).replace('\n',' | ')[:300])
