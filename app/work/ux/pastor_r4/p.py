import sys
from lib2 import *
from g import goto_v9
dev=sys.argv[1]; H=VP[dev][1]; W=VP[dev][0]
async def topv(pg): return await pg.evaluate("(()=>{const s=document.getElementById('rscroll');if(!s)return null;const v=[...s.querySelectorAll('.v')].find(e=>e.getBoundingClientRect().top>110);return v&&v.dataset.vid})()")
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg); await goto_v9(pg)
        for i in range(2): await vswipe(pg,W//2,int(H*0.7),int(H*0.3))
        print('reading at',await topv(pg),await sc(pg)); await pg.wait_for_timeout(2500)
        pg2=await c.new_page(); await pg2.goto('http://localhost:8769/'); await pg2.wait_for_timeout(2500)
        print('COLD at',await topv(pg2),await sc(pg2))
        await pg2.screenshot(path=str(OUT/(dev+'_p_cold.png')))
        print(await pg2.evaluate("document.body.innerText.length"), await pg2.evaluate("[...document.querySelectorAll('.toast,.chip,.bmback,[data-act=bmback]')].map(e=>e.innerText).join('|')"))
        await tapvis(pg2,'[data-act=tab][data-id=home]'); print('HOME:',(await txt(pg2,200)))
        await pg2.screenshot(path=str(OUT/(dev+'_p_home.png')))
        await b.close()
asyncio.run(main())
