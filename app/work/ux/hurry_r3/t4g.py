from lib import *
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
async def head(pg): return (await text(pg))[:100].replace('\n','|')
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=chtab][data-id=places]').click(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=ent][data-id="place:sychar"]').first.click(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='t4_q.png'); print((await acts(pg))[-500:]); print(await hl(pg))
        await pg.locator('[data-act=page][data-id=map]').first.click(); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='t4_r.png'); print(await hl(pg))
        await pg.go_back(); await pg.wait_for_timeout(1000); print('B1',await head(pg),await hl(pg)); 
        await pg.go_back(); await pg.wait_for_timeout(1000); print('B2',pg.url,await head(pg),await hl(pg)); 
        await b.close()
asyncio.run(main())
