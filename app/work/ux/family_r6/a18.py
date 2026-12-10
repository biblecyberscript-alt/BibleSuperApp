import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        for pid,q in [('david','Давид'),('abraham','Авраам'),('jacob-patriarch','Иаков'),('moses','Моисей'),('jesus-christ','Иисус')]:
            await open_fam(pg,pid,q)
            r=await pg.evaluate("""()=>{const t=document.querySelector('.ftree').getBoundingClientRect();const f=document.querySelector('.fin').getBoundingClientRect();const out=[];document.querySelectorAll('.fnode').forEach(n=>{const r=n.getBoundingClientRect();if(r.bottom>f.bottom+1)out.push([n.querySelector('span:last-child').innerText.split(String.fromCharCode(10)).join(' '),Math.round(r.bottom-f.bottom)])});
              const em=document.querySelector('.fnode em');const h=document.querySelector('.fnode.hero');return {clip:out,em:em&&getComputedStyle(em).fontSize,sl:document.querySelector('.ftree').scrollLeft,heroX:h&&Math.round(h.getBoundingClientRect().left),ph:[...document.querySelectorAll('.fnode')].filter(n=>!n.querySelector('img,svg,canvas')&&true).length,avatars:[...document.querySelectorAll('.fnode')].map(n=>n.firstElementChild.tagName+'.'+n.firstElementChild.className).slice(0,3)}}""")
            print(pid,r)
        await b.close()
asyncio.run(main())
