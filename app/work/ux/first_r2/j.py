import asyncio, sys
sys.path.insert(0,'.')
from lib import *
from e import start2
async def main():
    async with async_playwright() as p:
        b,pg=await start2(p)
        for k in range(3):
            await pg.mouse.move(195,760); await pg.mouse.wheel(0,200); await pg.wait_for_timeout(400)
        await pg.wait_for_timeout(800)
        await pg.locator('[data-act=search]').first.tap(); await pg.wait_for_timeout(600)
        await pg.locator('#sq').fill('воскрешение Лазаря'); await pg.wait_for_timeout(700)
        await pg.locator('[data-act=goverse]').first.tap(); await pg.wait_for_timeout(1800)
        await pg.screenshot(path='j1.png')
        print(await sc(pg)); print(await pg.evaluate("document.body.innerText.slice(0,300)"))
        await acts(pg)
        # back to ch1?
        await b.close()
asyncio.run(main())
