import sys
from lib2 import *
dev=sys.argv[1] if len(sys.argv)>1 else "ph"
H=VP[dev][1]; W=VP[dev][0]
async def goto_v9(pg):
    await tapvis(pg,'[data-act=chpick]'); await tapvis(pg,'[data-act=read]',3,1500)
    for i in range(8):
        vis=await pg.evaluate("(()=>{const v=[...document.querySelectorAll('#rscroll .v')].find(e=>e.dataset.vid=='JHN.4.9');if(!v)return null;const r=v.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom)]})()")
        if vis and vis[0]<H*0.6 and vis[1]>150: break
        await vswipe(pg,W//2,int(H*0.7),int(H*0.25))
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg); await goto_v9(pg)
        # hit area: entity "Женщина Самарянская" in v9; try tapping 7px below its box
        r=await pg.evaluate("(()=>{const e=[...document.querySelectorAll('[data-act=ent][data-id=\"person:samaritan-woman\"]')].find(e=>e.closest('.v').dataset.vid=='JHN.4.9');const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
        print('ent box',r)
        for dy in (+11,+16,-6,-10):
            hit=await pg.evaluate("([x,y])=>{const t=document.elementFromPoint(x,y);return t&&(t.dataset.act||t.tagName)+'|'+(t.dataset.id||'')}",[r[0]+30,r[1]+r[3]/2+dy+ r[3]/2*(1 if dy>0 else -1)*0])
            print('dy',dy,'elementFromPoint',hit)
        await pg.touchscreen.tap(r[0]+30,r[1]+r[3]/2); await pg.wait_for_timeout(1000)
        o=await audit(pg,dev+'_g_person'); print(await txt(pg,1200))
        await pg.mouse.wheel(0,0)
        # list all controls (even off-screen in sheet)
        print(await pg.evaluate(r"[...document.querySelectorAll('.sheet [data-act],[class*=sheet] [data-act], .sh [data-act]')].map(e=>e.dataset.act+'|'+e.dataset.id+'|'+e.innerText.slice(0,25).replace(/\n/g,' ')).join('\n')"))
        await b.close()
if __name__=="__main__": asyncio.run(main())
