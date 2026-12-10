import sys
from lib2 import *
dev=sys.argv[1]; H=VP[dev][1]; W=VP[dev][0]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg)
        await tapvis(pg,'[data-act=chpick]'); await tapvis(pg,'[data-act=read]',3,1500)
        res=await pg.evaluate("""([W,H])=>{const o={};for(let y=10;y<H;y+=40)for(let x=10;x<W;x+=60){const t=document.elementFromPoint(x,y);if(t&&t.tagName=='IMG'&&t.dataset.act=='viewer'){o[x+','+y]=1}}return Object.keys(o)}""",[W,H])
        print('points hitting IMG viewer:',res)
        # try mouse click through at those if any; else try pressing "Enter"? try long press on cover
        cdp=await pg.context.new_cdp_session(pg)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':W//2,'y':int(H*0.35)}]}); await pg.wait_for_timeout(1200)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(800)
        print('after long press viewer?',await pg.evaluate("!!document.querySelector('.viewer')"), await pg.evaluate("document.body.innerText.slice(0,80)"))
        await pg.screenshot(path=str(OUT/(dev+'_m_long.png')))
        await b.close()
asyncio.run(main())
