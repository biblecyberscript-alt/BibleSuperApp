from lib import *
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
async def head(pg): return (await text(pg))[:100].replace('\n','|')
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=chtab][data-id=places]').click(); await pg.wait_for_timeout(800)
        await pg.screenshot(path='t4_p.png'); print((await acts(pg))[-700:])
        await b.close()
asyncio.run(main())
