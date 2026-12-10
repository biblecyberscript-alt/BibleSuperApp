from lib2 import *
async def pill(pg): return (await pg.evaluate("[...document.querySelectorAll('[data-act=nextstyle]')].map(e=>e.getAttribute('aria-label')).join(' / ')"))
async def main():
    async with async_playwright() as p:
        b,pg=await start(p); await onboard(pg)
        print('0',await pill(pg))
        await hswipe(pg,330,250,60); print('after swipe left',await pill(pg)); await pg.screenshot(path='k1.png')
        await hswipe(pg,60,250,330); print('after swipe right',await pill(pg)); await pg.screenshot(path='k2.png')
        await hswipe(pg,60,250,330); print('after swipe right2',await pill(pg))
        # tap prev arrow
        await pg.locator('[data-act=nextstyle]').first.tap(); await pg.wait_for_timeout(700); print('prev tap',await pill(pg))
        # tap style name (what does it do?)
        await pg.locator('[data-act=nextstyle]').nth(1).tap(); await pg.wait_for_timeout(700); await pg.screenshot(path='k3.png'); print('name tap',await pill(pg), (await txt(pg,200)))
        await acts(pg)
        # layers button
        await b.close()
asyncio.run(main())
