from lib import *
async def sc(pg): return await pg.evaluate("document.getElementById('rscroll')&&document.getElementById('rscroll').scrollTop")
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        print('hist start',await hl(pg),pg.url)
        await pg.locator('[data-act=search]').first.click(); await pg.wait_for_timeout(500)
        print('hist search',await hl(pg))
        await pg.locator('input').first.fill('возлюбил Бог'); await pg.wait_for_timeout(700)
        await pg.locator('[data-act=goverse]').first.click(); await pg.wait_for_timeout(1200)
        print('hist res',await hl(pg),await sc(pg))
        print(await pg.evaluate("[...document.querySelectorAll('*')].filter(e=>e.offsetParent&&/Вернуться/.test(e.innerText||'')&&e.children.length<3).map(e=>e.tagName+'.'+e.className+' '+(e.dataset.act||'')+' '+e.innerText).slice(-2)"))
        await pg.screenshot(path='t1d_a.png')
        ch=pg.get_by_text('Вернуться к').last
        await ch.click(); print('click3 chip'); await pg.wait_for_timeout(1200)
        print('after chip',await sc(pg),(await text(pg))[:30].replace('\n','|'))
        await pg.screenshot(path='t1d_b.png')
        print('hist',await hl(pg))
        await b.close()
asyncio.run(main())
