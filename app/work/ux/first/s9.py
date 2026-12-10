from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg = await setup(p)
        await pg.wait_for_timeout(2500)
        print(await pg.evaluate("(()=>{const s=document.getElementById('rscroll');const c=getComputedStyle(s);return [c.scrollSnapType,c.touchAction,c.overscrollBehavior,c.scrollBehavior]})()"))
        await pg.mouse.move(195,760); await pg.mouse.wheel(0,300); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("document.getElementById('rscroll').scrollTop"))
        await pg.keyboard.press('PageDown'); await pg.wait_for_timeout(800)
        print(await pg.evaluate("document.getElementById('rscroll').scrollTop"))
        await pg.evaluate("document.getElementById('rscroll').scrollTop=400"); await pg.wait_for_timeout(500)
        print(await pg.evaluate("document.getElementById('rscroll').scrollTop"))
        await pg.screenshot(path='x.png')
        await b.close()
asyncio.run(main())
