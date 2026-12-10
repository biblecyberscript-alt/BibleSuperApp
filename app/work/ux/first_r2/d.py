import asyncio, sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p)
        for i in range(5):
            await pg.locator('[data-act=onb][data-id=next]').first.tap(); await pg.wait_for_timeout(400)
        await pg.locator('[data-act=onbfs][data-id="18"]').tap()
        await pg.locator('[data-act=onb][data-id=done]').tap(); await pg.wait_for_timeout(1200)
        await acts(pg)
        print('=====coach buttons')
        await pg.locator('[data-act=coach][data-id=skip]').tap(); await pg.wait_for_timeout(600)
        await pg.screenshot(path='d0.png')
        await pg.locator('[data-act=continue]').first.tap(); await pg.wait_for_timeout(1800)
        await pg.screenshot(path='d1.png')
        print(await pg.evaluate("document.body.innerText.slice(0,700)"))
        print('=====')
        await acts(pg)
        await pg.evaluate("localStorage.setItem('x','1')")
        await b.close()
asyncio.run(main())
