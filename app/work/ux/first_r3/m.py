from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p); await onboard(pg)
        for i in range(4): await vswipe(pg,200,600,200)
        print('scroll ch1',await sc(pg), await pg.evaluate("(()=>{const v=[...document.querySelectorAll('#rscroll .v')].find(e=>e.getBoundingClientRect().top>150);return v&&v.dataset.vid})()"))
        await pg.wait_for_timeout(1500)
        await pg.locator('[data-act=chpick]').first.tap(); await pg.wait_for_timeout(900)
        await pg.locator('[data-act=read]').nth(3).tap(); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='m1.png'); print('CH4:',(await txt(pg,200))); print('scroll',await sc(pg))
        await pg.locator('[data-act=tab][data-id=home]').tap(); await pg.wait_for_timeout(900)
        print('HOME:',(await txt(pg,250)))
        await pg.screenshot(path='m2.png')
        await pg.locator('[data-act=continue]').first.tap(); await pg.wait_for_timeout(1500)
        print('after continue:',(await txt(pg,150)),'scroll',await sc(pg))
        await pg.screenshot(path='m3.png')
        await b.close()
asyncio.run(main())
