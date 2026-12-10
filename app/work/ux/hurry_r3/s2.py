from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.locator('[data-act=continue]').last.click(); await pg.wait_for_timeout(1000)
        print(await acts(pg)); await pg.screenshot(path='b1.png')
        for n in (1,2,3):
            for i in range(12):
                await pg.evaluate("var s=document.getElementById('rscroll'); s.scrollTop+=500"); await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(500)
            print(n,(await acts(pg))[:900])
            l=pg.locator(f'[data-act=read][data-ch="{n+1}"]')
            print(await l.count())
            await pg.screenshot(path=f'b_end{n}.png')
            await l.last.click(); await pg.wait_for_timeout(900)
        for i in range(2):
            await pg.evaluate("var s=document.getElementById('rscroll'); s.scrollTop+=500"); await pg.wait_for_timeout(250)
        await pg.screenshot(path='b4.png')
        print(await pg.evaluate("JSON.parse(localStorage.getItem('bsa.proto.v1')).readChapters"), await pg.evaluate("JSON.stringify(JSON.parse(localStorage.getItem('bsa.proto.v1')).bookmark||null)"))
        await save(c); await b.close()
asyncio.run(main())
