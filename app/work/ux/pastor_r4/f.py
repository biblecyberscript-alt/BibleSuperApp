import sys
from lib2 import *
dev=sys.argv[1]
H=VP[dev][1]; W=VP[dev][0]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg)
        await tapvis(pg,'[data-act=chpick]'); await tapvis(pg,'[data-act=read]',3,1500)
        taps=0
        # read: swipe up until verse 7 is in view
        sw=0
        for i in range(8):
            vis=await pg.evaluate("(()=>{const v=[...document.querySelectorAll('#rscroll .v')].find(e=>e.dataset.vid=='JHN.4.9');if(!v)return null;const r=v.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom)]})()")
            print('v9 pos',vis, 'scroll',await sc(pg))
            if vis and vis[0]<H*0.6 and vis[1]>150: break
            await vswipe(pg,W//2,int(H*0.7),int(H*0.25)); sw+=1
        print('swipes',sw)
        await audit(pg,dev+'_f_v9')
        ents=await pg.evaluate("[...document.querySelectorAll('#rscroll .v[data-vid=\"JHN.4.9\"] [data-act=ent], #rscroll .v[data-vid=\"JHN.4.7\"] [data-act=ent],#rscroll .v[data-vid=\"JHN.4.5\"] [data-act=ent]')].map(e=>e.dataset.id+'|'+e.innerText+'|'+JSON.stringify(e.getBoundingClientRect().toJSON()))")
        print('\n'.join(ents))
        # hit area test: tap 8px below an entity word
        await b.close()
asyncio.run(main())
