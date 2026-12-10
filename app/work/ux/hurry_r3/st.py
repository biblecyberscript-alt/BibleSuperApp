from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        print((await text(pg))[:120].replace('\n','|')); await pg.screenshot(path='cold.png')
        print(await pg.evaluate("history.length+' '+JSON.stringify(history.state)"))
        await b.close()
asyncio.run(main())
