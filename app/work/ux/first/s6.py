from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg = await setup(p)
        await pg.wait_for_timeout(2500)
        await swipe_up(pg,400,y=720)
        print(await pg.evaluate("document.getElementById('rscroll').scrollTop"))
        await pg.screenshot(path='r1_b.png')
        await ctl(pg)
        await b.close()
asyncio.run(main())
