import asyncio, sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p)
        n=0
        for i in range(1,10):
            t=await pg.evaluate("(()=>{const o=document.querySelector('[data-act=onb][data-id=next]');let e=o;for(let k=0;k<4&&e.parentElement;k++)e=e.parentElement;return e.innerText})()")
            print('---',i,t.replace('\n',' | ')[:400])
            await pg.screenshot(path='o%d.png'%i)
            btn=pg.locator('[data-act=onb][data-id=next]')
            if await btn.count()==0: break
            lab=await btn.first.inner_text(); print('btn:',lab)
            await btn.first.tap(); n+=1; await pg.wait_for_timeout(700)
        print('taps',n)
        await pg.screenshot(path='o_end.png')
        print(await pg.evaluate("document.body.innerText.slice(0,600)"))
        await b.close()
asyncio.run(main())
