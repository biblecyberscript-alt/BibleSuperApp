from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p,fresh=True)
        n=0
        while True:
            a=await acts(pg)
            if 'onb/' not in a: break
            print('--',n,(await text(pg))[-200:].replace('\n',' | '))
            loc=pg.locator('[data-act=onb]:not([data-id=skip]):not([data-id=back])').last
            print(await loc.inner_text()); await loc.click(); n+=1; await pg.wait_for_timeout(500)
            if n>9: break
        print('CLICKS',n); print(await acts(pg)); print((await text(pg))[:400]); await pg.screenshot(path='a1.png')
        await save(c); await b.close()
asyncio.run(main())
