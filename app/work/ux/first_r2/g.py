import asyncio, sys
sys.path.insert(0,'.')
from lib import *
from e import start2
async def main():
    async with async_playwright() as p:
        b,pg=await start2(p)
        for k in range(3):
            await pg.mouse.move(195,760); await pg.mouse.wheel(0,200); await pg.wait_for_timeout(400)
        await pg.screenshot(path='g1.png')
        await pg.wait_for_timeout(1500)
        await pg.screenshot(path='g1b.png'); print(await sc(pg))
        print(await pg.evaluate("[...document.querySelectorAll('#rscroll .e, #rscroll [data-act]')].slice(0,15).map(e=>{const r=e.getBoundingClientRect();return e.className+'|'+e.dataset.act+'|'+e.innerText.slice(0,20)+'|'+Math.round(r.width)+'x'+Math.round(r.height)+'@'+Math.round(r.top)}).join('\n')"))
        await b.close()
asyncio.run(main())
