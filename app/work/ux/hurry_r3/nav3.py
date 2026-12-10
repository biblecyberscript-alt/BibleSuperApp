from lib import *
async def st(pg): return await pg.evaluate("document.getElementById('rscroll').scrollTop")
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=continue]').last.click(); await pg.wait_for_timeout(1800)
        print('read',await st(pg))
        e=pg.locator('[data-act=ent]:visible').first; print(await e.inner_text()); await e.click(); await pg.wait_for_timeout(800); print('card open',await st(pg))
        await pg.screenshot(path='nav3a.png')
        await pg.go_back(); await pg.wait_for_timeout(1500); print('after BACK',await st(pg))
        await pg.screenshot(path='nav3b.png')
        # close via X variant
        e=pg.locator('[data-act=ent]:visible').first; await e.click(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=sclose]:visible').first.click(); await pg.wait_for_timeout(1000); print('after X',await st(pg))
        await b.close()
asyncio.run(main())
