import asyncio, sys
sys.path.insert(0,'.')
from lib import *
from e import start2
from r import tapq
async def main():
    async with async_playwright() as p:
        b,pg=await start2(p)
        await tapq(pg)
        await pg.touchscreen.tap(130,379); await pg.wait_for_timeout(1000)
        await pg.mouse.move(195,700); await pg.mouse.wheel(0,400); await pg.wait_for_timeout(900)
        print('card still?',await pg.evaluate("!!document.querySelector('.gopt')"))
        await pg.mouse.wheel(0,-6000); await pg.wait_for_timeout(1200)
        await pg.locator('[data-act=chtab][data-id=plan]').tap(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='u1.png')
        print(await pg.evaluate("document.querySelector('#rscroll').innerText.slice(0,900)")); 
        await b.close()
asyncio.run(main())
