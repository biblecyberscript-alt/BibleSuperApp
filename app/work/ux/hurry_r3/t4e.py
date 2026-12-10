from lib import *
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
async def head(pg): return (await text(pg))[:100].replace('\n','|')
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=chtab][data-id=events]').click(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=goverse][data-id="JHN.4.1"]').click(); await pg.wait_for_timeout(1200)
        await pg.locator('[data-act=ent][data-id="place:sychar"]').first.click(); print('tap Сихарь in text (1 click after 2)'); await pg.wait_for_timeout(1000)
        print(await head(pg),await hl(pg)); await pg.screenshot(path='t4_f.png'); print((await acts(pg))[-400:])
        await pg.get_by_text('На карте').first.click(); print('tap На карте'); await pg.wait_for_timeout(2500)
        print(await head(pg),await hl(pg)); await pg.screenshot(path='t4_g.png'); print((await acts(pg))[:500])
        await pg.go_back(); await pg.wait_for_timeout(1200)
        print('BACK1',await head(pg),await hl(pg)); await pg.screenshot(path='t4_h.png')
        await pg.go_back(); await pg.wait_for_timeout(1200)
        print('BACK2',pg.url,await head(pg),await hl(pg))
        await b.close()
asyncio.run(main())
