import asyncio,sys; sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p,state=str(OUT/'state_ch2.json'))
        await pg.goto(URL); await pg.wait_for_timeout(1800)
        await snap(pg,'70_return'); await show(pg)
        print((await pg.evaluate("document.body.innerText.slice(0,300)")).replace('\n',' / '))
        print(await pg.evaluate("JSON.stringify({ch:BSA_UI.ui.ch,bm:BSA_UI.ui.bm,tab:BSA_UI.ui.tab})"))
        await b.close()
asyncio.run(main())
