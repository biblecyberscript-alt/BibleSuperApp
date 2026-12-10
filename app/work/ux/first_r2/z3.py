import asyncio, sys
sys.path.insert(0,'.')
from lib import *
from e import start2
async def main():
    async with async_playwright() as p:
        b,pg=await start2(p)
        for k in range(3):
            await pg.mouse.move(195,760); await pg.mouse.wheel(0,200); await pg.wait_for_timeout(400)
        await pg.wait_for_timeout(1500); await pg.mouse.wheel(0,-60); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=tab][data-id=home]').tap(); await pg.wait_for_timeout(900)
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').tap(); await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=fmtopen]').tap(); await pg.wait_for_timeout(1000)
        await pg.locator('button.btn.sm.ghost[data-act=demo]').tap(); await pg.wait_for_timeout(1500)
        await pg.locator('[data-act=spmenu][data-id=new]').tap(); await pg.wait_for_timeout(1500)
        await pg.locator('[data-act=spmenu][data-id=pause]').tap(); await pg.wait_for_timeout(500)
        await pg.locator('[data-act=spmenu][data-id=exit]').tap(); await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=back]').tap(); await pg.wait_for_timeout(1000)
        print('--- ',(await pg.evaluate("document.body.innerText.slice(0,120)")).replace('\n',' | '))
        await pg.screenshot(path='z3a.png')
        await pg.locator('[data-act=continue]').first.tap(); await pg.wait_for_timeout(2000)
        print('after continue sc',await sc(pg),(await pg.evaluate("document.body.innerText.slice(0,40)")).replace('\n',' | '))
        await pg.screenshot(path='z3b.png')
        await b.close()
asyncio.run(main())
