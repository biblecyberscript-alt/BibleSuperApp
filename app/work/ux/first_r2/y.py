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
        await pg.locator('[data-act=spmenu][data-id=help]').tap(); await pg.wait_for_timeout(800)
        await pg.screenshot(path='y0.png'); print(await pg.evaluate("document.body.innerText.slice(0,500)")); await acts(pg)
        await b.close()
asyncio.run(main())
