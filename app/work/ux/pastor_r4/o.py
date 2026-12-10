import sys
from lib2 import *
from g import goto_v9
dev=sys.argv[1]; H=VP[dev][1]; W=VP[dev][0]
async def topv(pg): return await pg.evaluate("(()=>{const s=document.getElementById('rscroll');if(!s)return null;const v=[...s.querySelectorAll('.v')].find(e=>e.getBoundingClientRect().top>110);return v&&v.dataset.vid})()")
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg); await goto_v9(pg)
        for i in range(2): await vswipe(pg,W//2,int(H*0.7),int(H*0.3))
        print('reading at',await topv(pg),'scroll',await sc(pg)); await pg.wait_for_timeout(2500)
        # open the person sheet then close (справка), as pastor would
        await tapvis(pg,'[data-act=ent][data-id="person:samaritan-woman"]'); await tapvis(pg,'[data-act=sclose]')
        print('after справка at',await topv(pg))
        # next day: new page in same context (cold start)
        pg2=await c.new_page(); await pg2.goto('http://localhost:8769/'); await pg2.wait_for_timeout(2000)
        await audit(pg2,dev+'_o_restart'); print('COLD:',await txt(pg2,500))
        print('verse fs?',await pg2.evaluate("getComputedStyle(document.body).fontSize"))
        if await pg2.locator('[data-act=continue]').count():
            print('continue label:',await pg2.evaluate("[...document.querySelectorAll('[data-act=continue]')].map(e=>e.innerText.replace(/\n/g,' '))"))
            await tapvis(pg2,'[data-act=continue]',0,1800)
            print('after continue at',await topv(pg2),'scroll',await sc(pg2),'vfs',await pg2.evaluate("(()=>{const e=document.querySelector('#rscroll .v');return e&&getComputedStyle(e).fontSize})()"))
            await pg2.screenshot(path=str(OUT/(dev+'_o_cont.png')))
        await b.close()
if __name__=="__main__": asyncio.run(main())
