from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p); await onboard(pg)
        await vswipe(pg,200,750,350); print(await sc(pg)); await pg.screenshot(path='e1.png')
        print(await pg.evaluate("document.elementFromPoint(200,700).outerHTML.slice(0,150)"))
        await vswipe(pg,200,600,200); print(await sc(pg)); await pg.screenshot(path='e2.png')
        await vswipe(pg,200,600,200); print(await sc(pg))
        await b.close()
asyncio.run(main())
