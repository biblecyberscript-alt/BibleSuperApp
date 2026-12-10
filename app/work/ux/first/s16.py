from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg = await setup(p)
        await pg.wait_for_timeout(2000)
        await pg.locator('[data-act=tab][data-id=home]').tap(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').tap(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=fmtopen]').tap(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='t6_c.png'); await txt(pg,300); await ctl(pg)
        # back, workshop
        await pg.locator('[data-act=tab][data-id=workshop]').tap(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='t4_w.png'); await txt(pg,900); await ctl(pg)
        await b.close()
asyncio.run(main())
