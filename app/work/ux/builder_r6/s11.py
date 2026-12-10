from lib import *
with sync_playwright() as p:
    b,c,pg=to_kv(p)
    print('KVS',kvs(pg)); snap(pg,'11_kv_flash')
    pg.locator('button.kvl').nth(1).tap(); pg.wait_for_timeout(500); snap(pg,'11_kv_tap'); print('TAP KV:', tt(pg)); show(pg,12)
    # scroll to first kv
    pg.evaluate("document.getElementById('rscroll').scrollTop=0"); pg.wait_for_timeout(400); snap(pg,'11_kv_top')
    c.storage_state(path=str(OUT/'state_kv_read.json'))
    # which chapters have kv
    res={}
    for ch in (2,3,11,21):
        pg.evaluate(f"BSA_UI.goRead({ch})"); pg.wait_for_timeout(500); res[ch]=len(kvs(pg))
    print('per chapter', res)
