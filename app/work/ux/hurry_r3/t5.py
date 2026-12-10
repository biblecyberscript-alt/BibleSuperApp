from lib import *
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
async def head(pg): return (await text(pg))[:200].replace('\n','|')
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=tab][data-id=home]').click(); await pg.wait_for_timeout(700)
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').first.scroll_into_view_if_needed()
        await pg.screenshot(path='t5_a.png')
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').first.click(); print('tap Игры on Home'); await pg.wait_for_timeout(1000)
        print(await head(pg),await hl(pg)); await pg.screenshot(path='t5_b.png'); print((await acts(pg))[:400])
        await b.close()
asyncio.run(main())
