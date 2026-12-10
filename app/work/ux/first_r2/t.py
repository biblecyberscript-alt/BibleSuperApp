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
        await pg.touchscreen.tap(200,320); await pg.wait_for_timeout(900)
        await pg.screenshot(path='t1.png')
        print(await pg.evaluate("[...document.querySelectorAll('[data-act=g]')].map(e=>e.dataset.id+'|'+e.className+'|'+(e.getAttribute('aria-label')||'')).join(';')"))
        # go leave: home, then return, then find answer
        await pg.touchscreen.tap(60,630); await pg.wait_for_timeout(300)
        await pg.mouse.move(195,500); await pg.mouse.wheel(0,-3000); await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=tab][data-id=home]').tap(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='t2.png')
        print(await pg.evaluate("document.body.innerText.slice(0,500)")); await acts(pg)
        await b.close()
asyncio.run(main())
