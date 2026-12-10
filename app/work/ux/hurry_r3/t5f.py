from lib import *
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
async def head(pg): return (await text(pg))[:500].replace('\n','|')
async def vacts(pg): return await pg.evaluate("[...document.querySelectorAll('[data-act],button')].filter(e=>e.offsetParent&&e.getBoundingClientRect().width>0).map(e=>(e.dataset.act||e.tagName)+'/'+(e.dataset.id||'')+':'+e.innerText.trim().slice(0,25).replace(/\n/g,' ')).join(' | ')")
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=tab][data-id=home]').click(); await pg.wait_for_timeout(700)
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').first.click(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=fmtopen]').first.click(); await pg.wait_for_timeout(1000)
        print(await head(pg))
        await pg.locator('[data-act=spmenu][data-id=new]').click(); print('Новая игра'); await pg.wait_for_timeout(1500)
        print(await head(pg),await hl(pg)); await pg.screenshot(path='g0.png'); print(await vacts(pg))
        await b.close()
asyncio.run(main())
