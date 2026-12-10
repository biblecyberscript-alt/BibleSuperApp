from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg = await setup(p)
        await pg.wait_for_timeout(2500)
        await pg.touchscreen.tap(32,68); await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=bpv]').nth(10).tap(); await pg.wait_for_timeout(1200)
        await pg.get_by_text('Читать').tap(); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='t3_c.png'); await txt(pg,120)
        await pg.mouse.move(195,760); await pg.mouse.wheel(0,400); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='t3_d.png')
        await pg.locator('[data-act=layers]').tap(); await pg.wait_for_timeout(800)
        await pg.screenshot(path='t5_a.png'); await ctl(pg)
        await b.close()
asyncio.run(main())
