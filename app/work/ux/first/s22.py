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
        await pg.locator('[data-act=back]').tap(); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='x1.png'); print('after X'); await txt(pg,300); await ctl(pg)
        await b.close()
asyncio.run(main())
