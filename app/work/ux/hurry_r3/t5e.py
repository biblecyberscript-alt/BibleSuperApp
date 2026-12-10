from lib import *
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
async def head(pg): return (await text(pg))[:500].replace('\n','|')
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=tab][data-id=home]').click(); await pg.wait_for_timeout(700)
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').first.click(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=fmtopen]').first.click(); await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=demo][data-id=readAll]:visible').first.click(); print('tap demo'); await pg.wait_for_timeout(1500)
        print(await head(pg),await hl(pg)); await pg.screenshot(path='t5_f.png'); print((await acts(pg))[:600])
        await save(c); await b.close()
asyncio.run(main())
