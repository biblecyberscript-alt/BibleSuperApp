from lib import *
import json
with sync_playwright() as p:
    b,c,pg=start(p, state=str(OUT/'state_kv_off.json'))
    pg.goto('http://localhost:8769/'); pg.wait_for_timeout(1500); coach(pg)
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(600); ws(pg,'shop')
    # re-add from catalog
    pg.locator('[data-act=lswitch2][data-id="bsa.keyverses"]').tap(); pg.wait_for_timeout(600); print('RE-ADD toast:', tt(pg)[:150])
    print('btn now', pg.evaluate("()=>[...document.querySelectorAll('[data-id=\"bsa.keyverses\"]')].map(e=>e.dataset.act+':'+e.innerText)"))
    # open detail, disable from detail page
    pg.locator('[data-act=fmtopen][data-id="bsa.keyverses"]').tap(); pg.wait_for_timeout(600)
    pg.locator('[data-act=fswitch][data-id="bsa.keyverses"]').tap(); pg.wait_for_timeout(600)
    snap(pg,'14_detail_off'); print('DETAIL OFF:', text(pg,2000)[-300:].replace('\n',' | ')); show(pg,10); print(tt(pg)[:120])
    # detail of another core format
    pg.locator('[data-act=back]').first.tap(); pg.wait_for_timeout(400)
    pg.locator('[data-act=fmtopen][data-id="bsa.map"]').tap(); pg.wait_for_timeout(600); snap(pg,'14_detail_map'); print('MAP:',text(pg,2500).replace('\n',' | ')); show(pg,10)
    # Profile
    pg.locator('[data-act=tab][data-id=profile]').tap(); pg.wait_for_timeout(600); snap(pg,'14_profile'); print('PROFILE:', text(pg,2000).replace('\n',' | ')); show(pg,30)
