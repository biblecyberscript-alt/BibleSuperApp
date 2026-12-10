from lib2 import *
from s19 import drag
async def main():
    async with async_playwright() as p:
        b,pg = await setup(p)
        await pg.wait_for_timeout(2000)
        await pg.locator('[data-act=tab][data-id=home]').tap(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').tap(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=fmtopen]').tap(); await pg.wait_for_timeout(800)
        await pg.locator('.btn.sm[data-act=demo]').tap(); await pg.wait_for_timeout(1500)
        await pg.locator('[data-act=spmenu][data-id=new]').tap(); await pg.wait_for_timeout(1500)
        cdp = await pg.context.new_cdp_session(pg)
        await drag(pg,cdp,195,620,330,640,10)   # intro
        await drag(pg,cdp,195,620,60,640,10)    # turn1 left
        await pg.screenshot(path='g_t1.png'); await txt(pg,400)
        await drag(pg,cdp,195,620,330,640,10)   # turn2 right
        await pg.screenshot(path='g_t2.png'); await txt(pg,400)
        # now task card
        await pg.locator('[data-act=spag][data-id="0"]').tap(); await pg.wait_for_timeout(800)
        await pg.screenshot(path='g_t3a.png'); await txt(pg,500); await ctl(pg)
        await pg.locator('[data-act=spsend]').tap(); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='g_t3b.png'); await txt(pg,500); await ctl(pg)
        await b.close()
asyncio.run(main())
