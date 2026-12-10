from lib import *
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
async def head(pg): return (await text(pg))[:120].replace('\n','|')
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=chtab][data-id=events]').click(); print('tap События'); await pg.wait_for_timeout(800)
        print(await head(pg)); await pg.screenshot(path='t4_a.png'); print((await acts(pg))[:700])
        await b.close()
asyncio.run(main())
