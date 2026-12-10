import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p,820,1180)
        for pid,q in [('jesus-christ','Иисус'),('moses','Моисей'),('abraham','Авраам'),('david','Давид'),('jacob-patriarch','Иаков')]:
            await open_fam(pg,pid,q)
            f=await pg.evaluate("""()=>{const n=document.querySelector('.fnode:not(.hero) span'),e=document.querySelector('.fnode em'),t=document.querySelector('.ftree'),w=document.querySelector('.fin'),l=document.querySelector('.fleg');return {span:getComputedStyle(n).fontSize,em:e?getComputedStyle(e).fontSize:null,leg:getComputedStyle(l).fontSize,trW:t.clientWidth,inW:w.offsetWidth,sl:t.scrollLeft,ov:getComputedStyle(t).overflowX,cont:document.querySelector('.ftree').parentElement.clientWidth,doc:document.documentElement.clientWidth}}""")
            print(pid,f); await shot(pg,'tab_'+pid)
        await b.close(); print(errs)
asyncio.run(main())
