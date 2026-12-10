from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg = await setup(p)
        await pg.wait_for_timeout(2500)
        await pg.locator('[data-act=layers]').tap(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=aa]').tap(); await pg.wait_for_timeout(600)
        await pg.locator('[data-act=fs][data-id="22"]').tap(); await pg.wait_for_timeout(600)
        await pg.screenshot(path='t5_c.png')
        await pg.touchscreen.tap(195,150); await pg.wait_for_timeout(800)  # tap scrim to close
        await pg.screenshot(path='t5_d.png')
        await txt(pg,80)
        await pg.mouse.move(195,760); await pg.mouse.wheel(0,500); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='t5_e.png')
        # home -> games
        await pg.locator('[data-act=tab][data-id=home]').tap(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='t6_a.png')
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').tap(); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='t6_b.png'); await txt(pg,500); await ctl(pg)
        await b.close()
asyncio.run(main())
