from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p,fresh=True)
        for i in range(4):
            await pg.locator('[data-act=onb][data-id=next]').first.click(); await pg.wait_for_timeout(300)
        await pg.locator('[data-act=onb][data-id=done]').first.click(); await pg.wait_for_timeout(600)
        await pg.locator('[data-act=coach][data-id=skip]').first.click(); await pg.wait_for_timeout(400)
        await pg.locator('[data-act=tab][data-id=bible]').click(); await pg.wait_for_timeout(700)
        for n in (1,2,3):
            await pg.evaluate("var s=document.getElementById('rscroll'); s.scrollTop=s.scrollHeight"); await pg.wait_for_timeout(800)
            if n<3:
                await pg.locator(f'[data-act=read][data-ch="{n+1}"]').last.click(); await pg.wait_for_timeout(900)
        print(await pg.evaluate("JSON.parse(localStorage.getItem('bsa.proto.v1')).readChapters"))
        await pg.locator('[data-act=tab][data-id=home]').click(); await pg.wait_for_timeout(700)
        print((await text(pg))[:200])
        await pg.screenshot(path='home.png')
        await save(c); await b.close()
asyncio.run(main())
