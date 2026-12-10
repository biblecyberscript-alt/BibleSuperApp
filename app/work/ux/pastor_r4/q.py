import sys
from lib2 import *
from g import goto_v9
dev=sys.argv[1]; H=VP[dev][1]; W=VP[dev][0]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg); await goto_v9(pg)
        await tapvis(pg,'[data-act=ent][data-id="person:samaritan-woman"]',0,1000)
        await audit(pg,dev+'_q_sheet'); 
        print(await pg.evaluate("[...document.querySelectorAll('[data-act=sclose]')].map(e=>JSON.stringify(e.getBoundingClientRect()))"))
        await tapvis(pg,'[data-act=ent][data-id="place:sychar"]',0,1000)
        await audit(pg,dev+'_q_place')
        await tapvis(pg,'[data-act=tab][data-id=home]'); await audit(pg,dev+'_q_home')
        await b.close()
asyncio.run(main())
