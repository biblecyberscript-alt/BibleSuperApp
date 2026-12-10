import asyncio, sys
sys.path.insert(0,'.')
from lib import *
from e import start2
async def main():
    async with async_playwright() as p:
        b,pg=await start2(p)
        await pg.locator('[data-act=chtab][data-id=places]').tap(); await pg.wait_for_timeout(900)
        await pg.touchscreen.tap(200,690); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='n1.png')
        print(await pg.evaluate("document.body.innerText.slice(0,300)")); await acts(pg)
        await b.close()
asyncio.run(main())
