import sys
from lib2 import *
sys.argv=[sys.argv[0]]+sys.argv[1:]
from g import goto_v9
dev=sys.argv[1]; H=VP[dev][1]; W=VP[dev][0]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg); await goto_v9(pg)
        # Sychar: tap city word in v5 -> place sheet
        await tapvis(pg,'[data-act=ent][data-id="place:sychar"]'); 
        await audit(pg,dev+'_h_place'); print(await txt(pg,100))
        print(await pg.evaluate(r"[...document.querySelectorAll('[data-act]')].filter(e=>e.getBoundingClientRect().top>H0).map(e=>e.dataset.act+'|'+e.dataset.id+'|'+e.innerText.slice(0,40).replace(/\n/g,' ')).join('\n')".replace('H0',str(int(H*0.3)))))
        # print sheet text only
        print('SHEET:',await pg.evaluate("(()=>{const s=document.querySelector('[data-act=sclose]');let e=s;for(let i=0;i<4&&e.parentElement;i++)e=e.parentElement;return e.innerText.slice(0,700)})()"))
        # close via X
        await tapvis(pg,'[data-act=sclose]',1 if False else 0,700)
        await audit(pg,dev+'_h_after_close',False)
        # viewer
        await b.close()
asyncio.run(main())
