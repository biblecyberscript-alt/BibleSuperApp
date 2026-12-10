from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p); await onboard(pg)
        for i in range(4): await vswipe(pg,200,600,200)
        print('ch1 scroll',await sc(pg)); await pg.wait_for_timeout(1500)
        await pg.locator('[data-act=chpick]').first.tap(); await pg.wait_for_timeout(900)
        await pg.locator('[data-act=read]').nth(3).tap(); await pg.wait_for_timeout(1500)
        await pg.locator('[data-act=tab][data-id=home]').tap(); await pg.wait_for_timeout(900)
        # carousel slides
        for i in range(3):
            await hswipe(pg,330,400,60); 
            print('slide',i+2,(await txt(pg,200)))
        await pg.screenshot(path='n1.png')
        # open library from Bible tab
        await pg.locator('[data-act=tab][data-id=bible]').tap(); await pg.wait_for_timeout(1000)
        print('BIBLE TAB:',(await txt(pg,200)))
        await pg.screenshot(path='n2.png')
        await b.close()
asyncio.run(main())
