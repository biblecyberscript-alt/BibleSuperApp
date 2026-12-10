import sys
from lib2 import *
dev=sys.argv[1]; H=VP[dev][1]; W=VP[dev][0]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg)
        await tapvis(pg,'[data-act=chpick]'); await tapvis(pg,'[data-act=read]',3,1500)
        top=lambda x,y: pg.evaluate("([x,y])=>{const t=document.elementFromPoint(x,y);return t.tagName+'.'+t.className+'|'+(t.dataset.act||'')}",[x,y])
        print('el at cover centre:',await top(W//2,int(H*0.35)))
        await pg.locator('img.ill').first.tap(force=True); await pg.wait_for_timeout(900)
        await pg.screenshot(path=str(OUT/(dev+'_k2_a.png')))
        print('after locator tap:',await pg.evaluate("document.body.innerText.slice(0,120)"))
        # swipe chip row left then tap Иллюстрации
        await b.close()
asyncio.run(main())
