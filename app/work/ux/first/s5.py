from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg = await setup(p)
        await pg.wait_for_timeout(3000)
        await pg.screenshot(path='r1_a.png')
        await ctl(pg)
        print('scroll H', await pg.evaluate("(()=>{const s=document.getElementById('rscroll');return [s.scrollTop,s.scrollHeight]})()"))
        await pg.mouse.move(195,600)
        await pg.evaluate("document.getElementById('rscroll').scrollTop=0")
        # real swipe
        await pg.touchscreen.tap(195,700)
        await b.close()
asyncio.run(main())
