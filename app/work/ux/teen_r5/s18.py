import asyncio,sys; sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.tap('[data-act=search]'); await pg.wait_for_timeout(500)
        await pg.fill('#sq','по морю'); await pg.wait_for_timeout(600)
        await pg.tap('[data-act=goverse][data-id="JHN.6.16"]'); await pg.wait_for_timeout(1500)
        await snap(pg,'a2_landing'); await show(pg)
        print(await pg.evaluate("JSON.stringify({ch:BSA_UI.ui.ch,bm:BSA_UI.ui.bm,stack:BSA_UI.ui.stack.map(s=>s.id)})"))
        await b.close()
asyncio.run(main())
