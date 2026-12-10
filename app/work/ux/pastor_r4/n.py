import sys
from lib2 import *
dev=sys.argv[1]; H=VP[dev][1]; W=VP[dev][0]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg)
        await tapvis(pg,'[data-act=tab][data-id=home]')
        await audit(pg,dev+'_n_home')
        print(await txt(pg,700))
        res=await pg.evaluate("""([W,H])=>{const o=[];for(let y=10;y<H;y+=40)for(let x=10;x<W;x+=60){const t=document.elementFromPoint(x,y);if(t&&t.dataset.act=='viewer')o.push(x+','+y)}return o}""",[W,H]); print('home viewer pts',res)
        # Where would shown 'ill' appear: Мастерская > Иллюстрации format?
        await b.close()
asyncio.run(main())
