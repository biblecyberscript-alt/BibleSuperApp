import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await start(p)
        await shot(pg,'a00_first')
        print((await txt(pg))[:600])
        print(await pg.evaluate("[...document.querySelectorAll('button,[data-act]')].filter(e=>e.offsetParent).map(e=>(e.dataset.act||'')+':'+(e.dataset.id||'')+':'+e.innerText.trim().slice(0,20)).join(' | ')"))
        print(errs); await b.close()
asyncio.run(main())
