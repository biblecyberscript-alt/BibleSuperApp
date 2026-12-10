from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p); await onboard(pg)
        await pg.locator('[data-act=tab][data-id=home]').tap(); await pg.wait_for_timeout(800)
        # tap "Карта" tile on home
        await pg.locator('[data-act=fmtlib][data-id="bsa.map"]').tap(); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='g1.png'); print('MAPTILE:',await txt(pg,500)); await acts(pg)
        await pg.go_back(); await pg.wait_for_timeout(800); print('back ->', await txt(pg,80))
        # Вслух tile
        await pg.locator('[data-act=toast]').first.tap(); await pg.wait_for_timeout(500)
        await pg.screenshot(path='g2.png'); print('TOAST:',await txt(pg,2000)[-0:] if False else '')
        print(await pg.evaluate("[...document.querySelectorAll('[class*=toast]')].map(e=>e.innerText).join('|')"))
        # Workshop
        await pg.locator('[data-act=tab][data-id=workshop]').tap(); await pg.wait_for_timeout(900)
        await pg.screenshot(path='g3.png'); print('WORKSHOP:',await txt(pg,700)); await acts(pg)
        await b.close()
asyncio.run(main())
