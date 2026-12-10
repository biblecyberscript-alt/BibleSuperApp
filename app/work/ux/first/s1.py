from lib import *
async def main():
    async with async_playwright() as p:
        b,pg = await start(p)
        await info(pg,'01_start')
        await b.close()
asyncio.run(main())
