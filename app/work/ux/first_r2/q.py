import asyncio, sys
sys.path.insert(0,'.')
from lib import *
from e import start2
async def main():
    async with async_playwright() as p:
        b,pg=await start2(p)
        for k in range(2):
            await pg.mouse.move(195,760); await pg.mouse.wheel(0,200); await pg.wait_for_timeout(400)
        await pg.wait_for_timeout(900)
        await pg.screenshot(path='q1.png')
        print(await pg.evaluate("[...document.querySelectorAll('#rscroll [data-act]')].filter(e=>!['ent'].includes(e.dataset.act)).map(e=>{const r=e.getBoundingClientRect();return e.dataset.act+'|'+e.dataset.id+'|'+(e.getAttribute('aria-label')||e.innerText).slice(0,40)+'|'+Math.round(r.width)+'x'+Math.round(r.height)+'@'+Math.round(r.left)+','+Math.round(r.top)}).join(' ;; ')"))
        await b.close()
asyncio.run(main())
