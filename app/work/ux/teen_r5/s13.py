import asyncio,sys; sys.path.insert(0,'.')
from lib import *
from sw import swipe
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.tap('[data-act=continue]'); await pg.wait_for_timeout(900)
        n=0
        # fast flick scrolling
        for i in range(40):
            await swipe(pg,200,650,200,150,steps=6); n+=1
            top=await pg.evaluate("(()=>{const s=document.getElementById('rscroll');return s.scrollTop+'/'+s.scrollHeight})()")
            at=await pg.evaluate("(()=>{const s=document.getElementById('rscroll');return s.scrollTop+s.clientHeight>=s.scrollHeight-5})()")
            if i in(0,5,10): await snap(pg,f'60_scroll{i}')
            if at: break
        print('swipes',n,top)
        await snap(pg,'61_end'); await show(pg)
        print((await pg.evaluate("document.getElementById('rscroll').innerText.slice(-500)")).replace('\n',' / '))
        await c.storage_state(path=str(OUT/'state_ch1end.json'))
        await b.close()
asyncio.run(main())
