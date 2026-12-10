import asyncio, sys
sys.path.insert(0,'.')
from lib import *
async def start2(p):
    b,pg=await start(p)
    for i in range(5):
        await pg.locator('[data-act=onb][data-id=next]').first.tap(); await pg.wait_for_timeout(400)
    await pg.locator('[data-act=onbfs][data-id="18"]').tap()
    await pg.locator('[data-act=onb][data-id=done]').tap(); await pg.wait_for_timeout(1000)
    await pg.locator('[data-act=coach][data-id=skip]').tap(); await pg.wait_for_timeout(2500)
    return b,pg
async def main():
    async with async_playwright() as p:
        b,pg=await start2(p)
        await pg.screenshot(path='e0.png')
        await acts(pg)
        print(await pg.evaluate("[getComputedStyle(document.querySelector('.v')||document.body).fontSize, location.href]"))
        await pg.wait_for_timeout(5000)
        await pg.screenshot(path='e1.png')
        await pg.mouse.move(195,600)
        await pg.touchscreen.tap(195,300); await pg.wait_for_timeout(500)
        await pg.screenshot(path='e2.png')
        await b.close()
if __name__=="__main__": asyncio.run(main())
