import asyncio, sys
sys.path.insert(0,'.')
from lib import *
from e import start2
async def main():
    async with async_playwright() as p:
        b,pg=await start2(p)
        await pg.locator('[data-act=tab][data-id=workshop]').tap(); await pg.wait_for_timeout(900)
        await pg.screenshot(path='k1.png')
        print(await pg.evaluate("document.body.innerText.slice(0,900)")); await acts(pg)
        await b.close()
asyncio.run(main())
