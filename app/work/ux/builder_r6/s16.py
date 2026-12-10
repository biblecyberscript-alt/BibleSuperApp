from lib import *
with sync_playwright() as p:
    b,c,pg=to_kv(p)
    # home with kv on
    pg.locator('[data-act=tab][data-id=home]').tap(); pg.wait_for_timeout(700); snap(pg,'16_home_kv'); 
    print('HOME fmt:', pg.evaluate("()=>[...document.querySelectorAll('[data-act=fmtlib],[data-act=hedit]')].map(e=>e.innerText.replace(/\s+/g,' '))"))
    # add pack, check profile
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(500); ws(pg,'shop')
    pg.locator('[data-act=page][data-id=pack]').first.tap(); pg.wait_for_timeout(600)
    pg.locator('[data-act=packadd]').tap(); pg.wait_for_timeout(600)
    print('pack btn after add:', pg.locator('[data-act=packadd],button.btn').first.inner_text(), tt(pg)[:100])
    pg.reload(); pg.wait_for_timeout(1500); coach(pg)
    pg.locator('[data-act=tab][data-id=profile]').tap(); pg.wait_for_timeout(600)
    print('PROFILE packs:', text(pg,700).replace('\n',' | '))
    snap(pg,'16_profile_packs')
