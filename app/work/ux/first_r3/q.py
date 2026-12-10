from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p); await onboard(pg)
        for i in range(4): await vswipe(pg,200,600,200)
        await pg.wait_for_timeout(1500)
        v=await pg.evaluate("(()=>{const v=[...document.querySelectorAll('#rscroll .v')].find(e=>e.getBoundingClientRect().top>150);return v&&v.dataset.vid})()"); print('reading at',v)
        await pg.locator('[data-act=chtab][data-id=people]').tap(); await pg.wait_for_timeout(600)
        await pg.locator('[data-act=ent][data-id="person:moses"]').tap(); await pg.wait_for_timeout(1000)
        await acts(pg)
        refs=pg.locator('[data-act=sref]'); n=await refs.count(); print('refs',n,[await refs.nth(i).inner_text() for i in range(n)])
        await refs.first.tap(); await pg.wait_for_timeout(1500)
        print('after src tap:',(await txt(pg,300)), await sc(pg)); await pg.screenshot(path='q1.png'); await acts(pg)
        await b.close()
asyncio.run(main())
