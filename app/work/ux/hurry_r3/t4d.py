from lib import *
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
async def head(pg): return (await text(pg))[:100].replace('\n','|')
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=chtab][data-id=events]').click(); await pg.wait_for_timeout(800)
        await pg.mouse.click(110,686); print('tap pill at coords'); await pg.wait_for_timeout(1500)
        print(await head(pg),await hl(pg)); await pg.screenshot(path='t4_e.png')
        # place tab route
        await pg.go_back(); await pg.wait_for_timeout(800); print('back ->',await head(pg),await hl(pg))
        await b.close()
asyncio.run(main())
