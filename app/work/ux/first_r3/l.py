from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p); await onboard(pg)
        for i in range(4): await vswipe(pg,200,600,200)
        print('scroll',await sc(pg))
        await pg.wait_for_timeout(1500)
        await pg.locator('[data-act=chpick]').first.tap(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='l1.png'); print('LIB:',await txt(pg,900)); await acts(pg)
        await b.close()
asyncio.run(main())
