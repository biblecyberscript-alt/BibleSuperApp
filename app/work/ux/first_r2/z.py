import asyncio, sys
sys.path.insert(0,'.')
from lib import *
from e import start2
async def main():
    async with async_playwright() as p:
        b,pg=await start2(p)
        await pg.locator('[data-act=tab][data-id=home]').tap(); await pg.wait_for_timeout(900)
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').tap(); await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=fmtopen]').tap(); await pg.wait_for_timeout(1000)
        await pg.locator('button.btn.sm.ghost[data-act=demo]').tap(); await pg.wait_for_timeout(1500)
        await pg.locator('[data-act=spmenu][data-id=new]').tap(); await pg.wait_for_timeout(1500)
        for i in range(1,5):
            await hswipe(pg,195,560,340 if i%2 else 50)
            await pg.screenshot(path='z_t%d.png'%i)
            print('--- turn',i, (await pg.evaluate("document.body.innerText.slice(0,420)")).replace('\n',' | '))
        await acts(pg)
        await b.close()
asyncio.run(main())
