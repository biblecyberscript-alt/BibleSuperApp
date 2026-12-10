from lib import *
async def hl(pg): return await pg.evaluate("history.length+' '+JSON.stringify(history.state)")
async def head(pg): return (await text(pg))[:120].replace('\n','|')
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=chtab][data-id=events]').click(); await pg.wait_for_timeout(800)
        print(await pg.evaluate("[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent&&e.getBoundingClientRect().top>500&&e.getBoundingClientRect().top<760).map(e=>e.dataset.act+'/'+e.dataset.id+':'+e.innerText.trim().slice(0,20))"))
        pill=pg.get_by_text('Сихарь').first
        await pill.click(); print('tap pill Сихарь'); await pg.wait_for_timeout(1500)
        print(await head(pg),await hl(pg)); await pg.screenshot(path='t4_c.png'); print((await acts(pg))[:400])
        await pg.go_back(); await pg.wait_for_timeout(900)
        print('BACK',await head(pg),await hl(pg)); await pg.screenshot(path='t4_d.png')
        await b.close()
asyncio.run(main())
