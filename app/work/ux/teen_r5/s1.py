import asyncio,sys; sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        await snap(pg,'01_first')
        print(await pg.evaluate("document.body.innerText.slice(0,600)"))
        for l in await vis(pg): print(l)
        await b.close()
asyncio.run(main())
