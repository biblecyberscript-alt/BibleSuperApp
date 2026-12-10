import sys
from lib import *
dev=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev)
        for i in range(1,9):
            await audit(pg,'%s_onb%d'%(dev,i))
            print('TEXT:',await txt(pg,350))
            btn=pg.locator('[data-act=onb][data-id=next]')
            if await btn.count()==0: break
            print('BTN:',await btn.first.inner_text())
            await btn.first.tap(); await pg.wait_for_timeout(600)
        await b.close()
asyncio.run(main())
