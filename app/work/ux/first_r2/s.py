import asyncio, sys
sys.path.insert(0,'.')
from lib import *
from e import start2
from r import tapq
async def main():
    async with async_playwright() as p:
        b,pg=await start2(p)
        await tapq(pg)
        await pg.touchscreen.tap(130,379); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='s1.png')
        print(await pg.evaluate("document.body.innerText.slice(0,40)"));
        await acts(pg)
        await b.close()
asyncio.run(main())
