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
        for i in range(4):
            await drag(pg,cdp,195,620,330,640,10)
            await pg.screenshot(path=f'g_s{i}.png'); print('--- swipe',i); await txt(pg,450); await ctl(pg)
        await b.close()
asyncio.run(main())
