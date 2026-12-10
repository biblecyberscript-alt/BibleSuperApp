from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p); await onboard(pg)
        for i in range(4): await vswipe(pg,200,600,200)
        await pg.wait_for_timeout(1500)
        await pg.locator('[data-act=chpick]').first.tap(); await pg.wait_for_timeout(900)
        await pg.locator('[data-act=read]').nth(3).tap(); await pg.wait_for_timeout(2500)
        await pg.touchscreen.tap(32,68); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='o0.png'); print('LIB from ch4:',(await txt(pg,200)))
        await pg.touchscreen.tap(80,650); await pg.wait_for_timeout(1500)
        print('ch1 via library ->',(await txt(pg,60)),await sc(pg))
        await pg.screenshot(path='o1.png')
        await b.close()
asyncio.run(main())
