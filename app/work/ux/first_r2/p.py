import asyncio, sys
sys.path.insert(0,'.')
from lib import *
from e import start2
async def main():
    async with async_playwright() as p:
        b,pg=await start2(p)
        print(await pg.evaluate("[...document.querySelectorAll('[data-act=ask],[data-act=askq],.ask,.askchip')].map(e=>e.className+'|'+e.dataset.act+'|'+e.innerText.slice(0,40)).join(';')"))
        await pg.touchscreen.tap(195,640); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='p1.png')
        print(await pg.evaluate("document.body.innerText.slice(0,500)")); await acts(pg)
        await b.close()
asyncio.run(main())
