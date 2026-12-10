from lib import *
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
async def head(pg): return (await text(pg))[:80].replace('\n','|')
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=tab][data-id=workshop]').click(); print('tap Мастерская'); await pg.wait_for_timeout(800)
        print(await head(pg)); await pg.screenshot(path='t3_a.png')
        print((await acts(pg))[:900]); print((await text(pg))[:900].replace('\n','|'))
        await b.close()
asyncio.run(main())
