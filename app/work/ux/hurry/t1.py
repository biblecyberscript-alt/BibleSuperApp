from lib import *
async def top(pg): return await pg.evaluate("document.getElementById('rscroll').scrollTop")
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.locator('[data-act=continue]').nth(1).click(); await pg.wait_for_timeout(1000)
        taps=1; sw=0
        for i in range(30):
            await pg.mouse.move(200,500); await pg.mouse.wheel(0,600); await pg.wait_for_timeout(500); sw+=1
            modal='Дальше:' in await text(pg)
            print(sw, await top(pg), 'MODAL' if modal else '')
            if modal:
                if 'Шаг 1 из 2' in await text(pg):
                    await pg.get_by_text('Дальше:').first.click(); taps+=1; await pg.wait_for_timeout(700); print('tapped Дальше'); continue
                else:
                    print('2nd modal'); 
                    # try swipe down / tap outside
                    await pg.mouse.click(195,25); await pg.wait_for_timeout(600)
                    print('after outside tap modal?', 'Дальше:' in await text(pg)); 
                    if 'Дальше:' in await text(pg):
                        await pg.mouse.move(195,300); await pg.mouse.wheel(0,400); await pg.wait_for_timeout(500)
                        print('after wheel modal?', 'Дальше:' in await text(pg))
                    break
        print('taps',taps,'swipes',sw,'top',await top(pg),'max',await pg.evaluate("document.getElementById('rscroll').scrollHeight"))
        print(await pg.evaluate("JSON.parse(localStorage.getItem('bsa.proto.v1')).readChapters"))
        await pg.screenshot(path='t1_end.png')
        await save(c); await b.close()
asyncio.run(main())
