from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p); await onboard(pg)
        n=0
        while n<30:
            await vswipe(pg,200,600,150); n+=1
            h=await pg.evaluate("(()=>{const s=document.getElementById('rscroll');return [s.scrollTop,s.scrollHeight]})()")
            if h[0]+844>=h[1]-5: break
        print('swipes',n,h); await pg.screenshot(path='f_end.png')
        print(await txt(pg,100)); 
        print(await pg.evaluate("(()=>{const r=document.querySelectorAll('#rscroll .v');return r.length})()"))
        # what is visible at bottom
        t=await pg.evaluate("(()=>{const s=document.getElementById('rscroll');return s.innerText.slice(-700)})()"); print(t.replace('\n',' | '))
        await acts(pg)
        # bookmark state: go home
        await pg.locator('[data-act=tab][data-id=home]').tap(); await pg.wait_for_timeout(900)
        await pg.screenshot(path='f_home.png'); print('HOME:',await txt(pg,400))
        await b.close()
asyncio.run(main())
