from lib import *
async def head(pg): return (await text(pg))[:700].replace('\n','|')
async def swipe(pg,dx):
    await pg.mouse.move(195,520); await pg.mouse.down()
    for i in range(1,11):
        await pg.mouse.move(195+dx*i/10,520); await pg.wait_for_timeout(15)
    await pg.mouse.up(); await pg.wait_for_timeout(900)
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=tab][data-id=home]').click(); await pg.wait_for_timeout(700)
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').first.click(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=fmtopen]').first.click(); await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=spmenu][data-id=new]').click(); await pg.wait_for_timeout(1500)
        await pg.mouse.click(195,520); print('tap card'); await pg.wait_for_timeout(900)
        print(await head(pg)); await pg.screenshot(path='g1.png')
        for n in range(1,6):
            await swipe(pg, 160 if n%2 else -160)
            print('MOVE',n, await head(pg)); await pg.screenshot(path=f'g_m{n}.png')
        await b.close()
asyncio.run(main())
