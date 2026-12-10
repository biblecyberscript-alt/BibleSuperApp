import asyncio, sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p)
        for i in range(5):
            await pg.locator('[data-act=onb][data-id=next]').first.tap(); await pg.wait_for_timeout(500)
        print('btns on 6:'); await acts(pg)
        # choose large
        await pg.get_by_text('Крупный').first.tap(); await pg.wait_for_timeout(400)
        await pg.screenshot(path='b0.png')
        await pg.locator('[data-act=onb][data-id=done]').first.tap(); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='b1.png')
        print('AFTER START:', (await pg.evaluate("document.body.innerText.slice(0,500)")).replace('\n',' | '))
        await acts(pg)
        await b.close()
asyncio.run(main())
