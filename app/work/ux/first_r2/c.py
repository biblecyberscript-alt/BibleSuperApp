import asyncio, sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p)
        for i in range(5):
            await pg.locator('[data-act=onb][data-id=next]').first.tap(); await pg.wait_for_timeout(500)
        await pg.locator('[data-act=onbfs][data-id="18"]').tap(); await pg.wait_for_timeout(400)
        await pg.screenshot(path='c1.png')
        await pg.locator('[data-act=onb][data-id=done]').tap(); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='c2.png')
        print(await pg.evaluate("document.body.innerText.slice(0,500)"))
        await acts(pg)
        await b.close()
asyncio.run(main())
