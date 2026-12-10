from lib import *
async def head(pg): return (await text(pg))[:420].replace('\n','|')
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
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
        await swipe(pg,160); await swipe(pg,160); await swipe(pg,-160)
        print('at commission',await head(pg))
        await pg.mouse.click(98,350); await pg.wait_for_timeout(600); print('pick agent'); await pg.screenshot(path='g2a.png')
        print(await head(pg))
        await pg.get_by_text('Отправить',exact=True).first.click(); await pg.wait_for_timeout(1200); print('send'); await pg.screenshot(path='g2b.png')
        print(await head(pg))
        for n in range(4):
            await swipe(pg,160 if n%2==0 else -160); print('swipe',n,await head(pg)); await pg.screenshot(path=f'g2c{n}.png')
        print('hist',await hl(pg))
        await pg.go_back(); await pg.wait_for_timeout(1200); print('BACK from game:',pg.url,await head(pg),await hl(pg)); await pg.screenshot(path='g2d.png')
        await pg.go_back(); await pg.wait_for_timeout(1200); print('BACK2:',pg.url,await head(pg),await hl(pg)); 
        await b.close()
asyncio.run(main())
