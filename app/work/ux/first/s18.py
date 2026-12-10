from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg = await setup(p)
        await pg.wait_for_timeout(2000)
        await pg.locator('[data-act=tab][data-id=home]').tap(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').tap(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=fmtopen]').tap(); await pg.wait_for_timeout(800)
        await pg.locator('.btn.sm[data-act=demo]').tap(); await pg.wait_for_timeout(1500)
        await pg.locator('[data-act=spmenu][data-id=new]').tap(); await pg.wait_for_timeout(1500)
        for i in range(3):
            await pg.screenshot(path=f'g_n{i}.png'); print('-----',i); await txt(pg,500); await ctl(pg)
            break
        await b.close()
asyncio.run(main())
