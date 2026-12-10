from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg = await setup(p)
        await pg.wait_for_timeout(2500)
        await pg.mouse.move(195,760); await pg.mouse.wheel(0,400); await pg.wait_for_timeout(1000)
        await pg.touchscreen.tap(45,508); await pg.wait_for_timeout(1000)
        await pg.touchscreen.tap(361,172); await pg.wait_for_timeout(1000)   # X
        print('scroll after close', await pg.evaluate("document.getElementById('rscroll').scrollTop"))
        await pg.screenshot(path='t2_b.png')
        # task 3
        await pg.touchscreen.tap(195,215)
        await pg.wait_for_timeout(1000)
        await pg.screenshot(path='t3_a.png'); await ctl(pg); await txt(pg,500)
        await b.close()
asyncio.run(main())
