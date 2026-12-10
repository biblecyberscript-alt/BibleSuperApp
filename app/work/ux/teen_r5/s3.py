import asyncio,sys; sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(700)
        await snap(pg,'05_home'); await show(pg)
        # tap bright: nextstyle
        pass
        pass
        pass
        pass
        await c.storage_state(path=str(OUT/'state_home.json'))
        await b.close()
asyncio.run(main())
