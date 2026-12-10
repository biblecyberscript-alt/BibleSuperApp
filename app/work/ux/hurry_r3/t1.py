from lib import *
async def vis(pg):
    return await pg.evaluate("""(()=>{var s=document.getElementById('rscroll');if(!s)return null;var r=s.getBoundingClientRect();var out=[...s.querySelectorAll('[data-v],[id^=v]')].filter(e=>{var q=e.getBoundingClientRect();return q.top>=r.top&&q.top<r.bottom}).slice(0,2).map(e=>(e.dataset.v||e.id));return out.join(',')+' st='+s.scrollTop})()""")
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        print('home:',(await text(pg))[:150].replace('\n','|'))
        # reading position: continue then scroll to ~4:10
        print('cont:',(await text(pg))[:100].replace('\n','|'), await vis(pg))
        for i in range(4):
            await pg.evaluate("var s=document.getElementById('rscroll'); s.scrollTop+=450"); await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(1500)
        print('before:',await vis(pg)); await pg.screenshot(path='t1_0.png')
        print((await text(pg))[:300].replace('\n','|'))
        clicks=0
        await pg.locator('[data-act=search]').first.click(); clicks+=1; await pg.wait_for_timeout(600)
        await pg.screenshot(path='t1_1.png')
        await pg.keyboard.type('Бог так возлюбил мир'); await pg.wait_for_timeout(800)
        print(await acts(pg)); print((await text(pg))[:600].replace('\n','|'))
        await pg.screenshot(path='t1_2.png')
        await save(c); await b.close()
asyncio.run(main())
