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
        await pg.touchscreen.tap(118,417); await pg.wait_for_timeout(900)
        await pg.screenshot(path='h1.png')
        print(await pg.evaluate("document.body.innerText.slice(0,100)"))
        await acts(pg)
        await b.close()
asyncio.run(main())
