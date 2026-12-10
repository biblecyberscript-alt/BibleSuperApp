import asyncio, sys
sys.path.insert(0,'.')
from lib import *
from e import start2
async def main():
    async with async_playwright() as p:
        b,pg=await start2(p)
        for k in range(8):
            await pg.mouse.move(195,760); await pg.mouse.wheel(0,200); await pg.wait_for_timeout(500); print(k*0.5,await sc(pg))
        await b.close()
asyncio.run(main())
