from lib import *
async def top(pg): return await pg.evaluate("document.getElementById('rscroll')?.scrollTop")
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.locator('[data-act=search]').first.click(); await pg.wait_for_timeout(500)
        await pg.keyboard.type('Бог есть дух',delay=30); await pg.wait_for_timeout(700)
        await pg.locator('[data-act=goverse]').first.click(); await pg.wait_for_timeout(1200)
        await pg.go_back(); await pg.wait_for_timeout(600)
        print('modal?', 'Дальше:' in await text(pg), await top(pg))
        r=await pg.evaluate("(()=>{var v=document.querySelector('.v[data-vid=\"JHN.4.24\"]');var r=v.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
        print(r)
        await pg.screenshot(path='t3_d.png')
        # long press
        x,y=200,r[1]+20
        cdp=await pg.context.new_cdp_session(pg)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
        await pg.wait_for_timeout(1000)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(700)
        await pg.screenshot(path='t3_e.png')
        print((await text(pg))[-400:])
        print(await pg.evaluate("[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent&&e.getBoundingClientRect().top>200).map(e=>e.dataset.act+'/'+(e.dataset.id||'')+': '+e.innerText.trim().slice(0,30)).filter(s=>!s.startsWith('ent')&&!s.startsWith('route')&&!s.startsWith('goverse')).join(' | ')"))
        await b.close()
asyncio.run(main())
