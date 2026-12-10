import sys
from lib import *
dev=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev)
        for i in range(5):
            await pg.locator('[data-act=onb][data-id=next]').first.tap(); await pg.wait_for_timeout(400)
        await audit(pg,dev+'_b_size')
        await pg.locator('[data-act=onbfs][data-id="18"]').tap(); await pg.wait_for_timeout(300)
        await audit(pg,dev+'_b_size_big')
        await pg.locator('[data-act=onb][data-id=done]').tap(); await pg.wait_for_timeout(1200)
        await audit(pg,dev+'_b_coach1'); print(await txt(pg,300))
        await pg.locator('[data-act=coach][data-id=skip]').tap(); await pg.wait_for_timeout(900)
        await audit(pg,dev+'_b_read1'); print(await txt(pg,500))
        # tour of what is on reader
        await b.close()
asyncio.run(main())
