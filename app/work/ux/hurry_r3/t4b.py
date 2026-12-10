from lib import *
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
async def head(pg): return (await text(pg))[:120].replace('\n','|')
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=chtab][data-id=events]').click(); await pg.wait_for_timeout(800)
        await pg.screenshot(path='t4_a.png')
        await pg.locator('[data-act=goverse][data-id="JHN.4.1"]').click(); print('tap event'); await pg.wait_for_timeout(1000)
        print(await head(pg)); await pg.screenshot(path='t4_b.png'); print((await acts(pg))[-500:])
        print([l for l in (await text(pg)).split('\n') if 'Карт' in l or 'карт' in l])
        await b.close()
asyncio.run(main())
