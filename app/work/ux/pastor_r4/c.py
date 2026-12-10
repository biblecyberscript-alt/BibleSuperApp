import sys
from lib2 import *
dev=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg)
        print('verse fs after Крупный:',await vs(pg))
        await pg.locator('[data-act=layers]').tap(); await pg.wait_for_timeout(600)
        await audit(pg,dev+'_c_layers'); print(await txt(pg,900))
        await b.close()
asyncio.run(main())
