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
        await hswipe(pg,195,560,340); await hswipe(pg,195,560,50)
        await pg.locator('[data-act=spmenu][data-id=pause]').tap(); await pg.wait_for_timeout(900)
        print((await pg.evaluate("document.body.innerText.slice(0,200)")).replace('\n',' | ')); await acts(pg)
        await pg.screenshot(path='z2a.png')
        await pg.locator('[data-act=spmenu][data-id=exit]').tap(); await pg.wait_for_timeout(1200)
        print('--- after exit',(await pg.evaluate("document.body.innerText.slice(0,200)")).replace('\n',' | ')); await acts(pg)
        await pg.screenshot(path='z2b.png')
        await b.close()
asyncio.run(main())
