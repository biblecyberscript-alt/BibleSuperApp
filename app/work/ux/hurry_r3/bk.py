from lib import *
async def head(pg): return (await text(pg))[:70].replace('\n','|')
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
async def open_reader(p):
    b,c,pg=await open_(p); await pg.wait_for_timeout(1000)
    await pg.locator('[data-act=continue]').last.click(); await pg.wait_for_timeout(1200); return b,c,pg
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_reader(p)
        # fact sheet
        await pg.locator('[data-act=g][data-id="q:1-14"]').count()
        print([x for x in (await pg.evaluate("[...document.querySelectorAll('[data-act=g]')].filter(e=>e.offsetParent).map(e=>e.dataset.id).slice(0,6)"))])
        # entity card
        e=pg.locator('[data-act=ent]:visible').first; await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(800)
        print('entity open',await hl(pg),await pg.locator('[data-act=sclose]:visible').count())
        await pg.go_back(); await pg.wait_for_timeout(800)
        print('BACK entity ->',pg.url,await hl(pg),await pg.locator('[data-act=sclose]:visible').count(),await head(pg))
        # library
        # profile tab
        await pg.locator('[data-act=tab][data-id=profile]').click(); await pg.wait_for_timeout(700); print('profile',await hl(pg),await head(pg))
        await pg.go_back(); await pg.wait_for_timeout(800); print('BACK profile ->',pg.url,await hl(pg),await head(pg))
        await pg.locator('[data-act=tab][data-id=home]').click(); await pg.wait_for_timeout(700); print('home',await hl(pg))
        await pg.go_back(); await pg.wait_for_timeout(800); print('BACK home->',pg.url,await hl(pg),await head(pg))
        await b.close()
asyncio.run(main())
