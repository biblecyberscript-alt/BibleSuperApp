from lib import *
with sync_playwright() as p:
    b,c,pg=to_kv(p)
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(600)
    ws(pg,'mine'); snap(pg,'12_mine'); print(text(pg,900).replace('\n',' | ')); show(pg,25)
