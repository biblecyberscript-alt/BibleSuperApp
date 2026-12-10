from lib import *
async def sc(pg): return await pg.evaluate("document.getElementById('rscroll')&&document.getElementById('rscroll').scrollTop")
async def head(pg): return (await text(pg))[:60].replace('\n','|')
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        print('start',await head(pg),await sc(pg))
        await pg.locator('[data-act=search]').first.click(); print('click1 search')
        await pg.wait_for_timeout(500)
        await pg.locator('input').first.fill('Бог мир'); await pg.wait_for_timeout(700)
        t=await text(pg); print('Бог мир =>',t[:200].replace('\n','|'))
        await pg.locator('input').first.fill('возлюбил Бог'); await pg.wait_for_timeout(700)
        print(await acts(pg)[:0] if False else (await acts(pg))[:300])
        # tap first verse result
        r=pg.locator('[data-act=goverse]').first
        print('result',await r.inner_text()); await r.click(); print('click2 result'); await pg.wait_for_timeout(1200)
        print('after',await head(pg),await sc(pg)); await pg.screenshot(path='t1c_a.png')
        print((await acts(pg))[:600])
        print([e for e in (await text(pg)).split('\n') if '↩' in e or 'Ин 4' in e or 'Вернуть' in e])
        # system back
        await pg.go_back(); await pg.wait_for_timeout(1000)
        print('after BACK',pg.url,await head(pg),await sc(pg)); await pg.screenshot(path='t1c_b.png')
        await b.close()
asyncio.run(main())
