from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg = await setup(p)
        await pg.wait_for_timeout(2500)
        await pg.touchscreen.tap(32,68); await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=bpv]').nth(10).tap(); await pg.wait_for_timeout(1200)
        await pg.get_by_text('Читать').tap(); await pg.wait_for_timeout(1500)
        await pg.locator('[data-act=layers]').tap(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=lswitch][data-id="bsa.dossier"]').tap(); await pg.wait_for_timeout(900)
        await pg.screenshot(path='t4_a.png'); await txt(pg,100)
        await pg.locator('[data-act=aa]').tap(); await pg.wait_for_timeout(900)
        await pg.screenshot(path='t5_b.png'); await ctl(pg)
        await b.close()
asyncio.run(main())
