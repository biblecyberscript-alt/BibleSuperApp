import asyncio, sys
sys.path.insert(0,'.')
from lib import *
async def txt(pg,n=500): return (await pg.evaluate("document.body.innerText.slice(0,%d)"%n)).replace('\n',' | ')
async def main():
    async with async_playwright() as p:
        b,pg=await start(p)
        for i in range(5):
            await pg.locator('[data-act=onb][data-id=next]').first.tap(); await pg.wait_for_timeout(400)
        await pg.locator('[data-act=onbfs][data-id="18"]').tap(); await pg.wait_for_timeout(300)
        await pg.locator('[data-act=onb][data-id=done]').tap(); await pg.wait_for_timeout(1200)
        # skip tour
        await pg.locator('[data-act=coach][data-id=skip]').tap(); await pg.wait_for_timeout(900)
        await pg.screenshot(path='c0.png'); print('HOME after skip:', await txt(pg,300))
        # tap Start from Jn 1 (CTA arrow)
        await pg.locator('[data-act=continue]').last.tap(); await pg.wait_for_timeout(1800)
        await pg.screenshot(path='c1.png'); print('READER:', await txt(pg,600)); await acts(pg)
        print('scroll', await sc(pg))
        await b.close()
asyncio.run(main())
