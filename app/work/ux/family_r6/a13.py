import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        await pg.locator('[data-act=continue]').first.tap(); await pg.wait_for_timeout(1000)
        info=await pg.evaluate("""()=>[...document.querySelectorAll('#rscroll [data-act]')].filter(e=>e.dataset.act!='read').slice(0,25).map(e=>e.dataset.act+':'+e.dataset.id+':'+e.innerText.slice(0,20))""")
        print(info)
        # scroll to verse 6 and look
        await pg.evaluate("document.getElementById('rscroll').scrollTop=1100"); await pg.wait_for_timeout(400)
        await shot(pg,'w1_text6')
        # screenshot to see if names marked
        info=await pg.evaluate("""()=>[...document.querySelectorAll('#rscroll .e, #rscroll .ent, #rscroll mark, #rscroll [data-id]')].slice(0,15).map(e=>e.className+'|'+(e.dataset.act||'')+'|'+(e.dataset.id||'')+'|'+e.innerText.slice(0,20))""")
        print(info)
        await b.close(); print(errs)
asyncio.run(main())
