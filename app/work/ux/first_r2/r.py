import asyncio, sys
sys.path.insert(0,'.')
from lib import *
from e import start2
async def tapq(pg):
    el=pg.locator('[data-act=g][data-id="q:1-14"]')
    await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(700)
    bb=await el.bounding_box(); print(bb)
    await pg.touchscreen.tap(bb['x']+22,bb['y']+22); await pg.wait_for_timeout(1000)
async def main():
    async with async_playwright() as p:
        b,pg=await start2(p)
        await tapq(pg)
        await pg.screenshot(path='r1.png')
        print(await pg.evaluate("document.body.innerText.slice(0,40)"));
        await acts(pg)
        await b.close()
if __name__=="__main__": asyncio.run(main())
