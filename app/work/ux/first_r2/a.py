import asyncio, sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p)
        for i in range(1,9):
            t=await pg.evaluate("""()=>{const o=document.querySelector('.onb,[class*=onb]');return o?o.innerText:'(none)'}""")
            print('---',i,t[:500].replace('\n',' | '))
            await pg.screenshot(path='o%d.png'%i)
            btn=pg.locator('[data-act=onb][data-id=next]')
            if await btn.count()==0: break
            await btn.first.tap(); await pg.wait_for_timeout(600)
        await b.close()
asyncio.run(main())
