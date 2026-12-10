from lib import *
async def top(pg): return await pg.evaluate("document.getElementById('rscroll').scrollTop")
async def sw(pg,n=1):
    for _ in range(n):
        await pg.mouse.move(200,500); await pg.mouse.wheel(0,500); await pg.wait_for_timeout(400)
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.locator('[data-act=continue]').nth(1).click(); await pg.wait_for_timeout(1000)
        await sw(pg,1)
        await pg.mouse.click(300,319); await pg.wait_for_timeout(1000)   # "Самарию" v4
        await pg.screenshot(path='t2_e.png')
        print(await pg.evaluate("document.querySelector('.sheet, .modal, [class*=sheet]')?.innerText||'none'"))
        await b.close()
asyncio.run(main())
