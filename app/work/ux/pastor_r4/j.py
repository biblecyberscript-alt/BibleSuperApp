import sys
from lib2 import *
dev=sys.argv[1]; H=VP[dev][1]; W=VP[dev][0]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg)
        await tapvis(pg,'[data-act=chpick]'); await tapvis(pg,'[data-act=read]',3,1500)
        print(await pg.evaluate("(()=>{const e=document.querySelector('[data-act=viewer]');const r=e.getBoundingClientRect();return [e.outerHTML.slice(0,200),JSON.stringify(r)]})()"))
        # path A: the pastor taps "Иллюстрации" chip. phone: chip may need scroll
        n=0
        ok=await tapvis(pg,'[data-act=chtab][data-id=ill]'); n+=1
        print('chip visible?',ok)
        await audit(pg,dev+'_j_ill'); print(await txt(pg,400))
        print(await pg.evaluate(r"[...document.querySelectorAll('[data-act]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.top>H0&&r.top<innerHeight}).map(e=>e.dataset.act+'|'+e.dataset.id+'|'+(e.getAttribute('aria-label')||e.innerText).slice(0,30).replace(/\n/g,' ')).join('\n')".replace('H0',str(int(H*0.3)))))
        await b.close()
asyncio.run(main())
