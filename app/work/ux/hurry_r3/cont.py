from lib import *
async def top(pg): return await pg.evaluate("""(()=>{var s=document.getElementById('rscroll');var r=s.getBoundingClientRect();var v=[...s.querySelectorAll('[data-v]')].filter(e=>e.getBoundingClientRect().top>=r.top+60)[0];return (v&&v.dataset.v)+' st='+s.scrollTop+' bm='+localStorage.getItem('bsa.proto.v1').match(/"bookmark":\{[^}]*\}/)})()""")
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p); await pg.wait_for_timeout(800)
        print('home banner:',(await text(pg))[:60].replace('\n','|'))
        await pg.locator('[data-act=continue]').last.click(); 
        for w in (500,1500,3000):
            await pg.wait_for_timeout(w); print(w,await top(pg))
        await pg.screenshot(path='cont.png')
        await b.close()
asyncio.run(main())
