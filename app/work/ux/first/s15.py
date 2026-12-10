from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg = await setup(p)
        await pg.wait_for_timeout(2500)
        await pg.mouse.move(195,760); await pg.mouse.wheel(0,600); await pg.wait_for_timeout(1000)
        print('nav top', await pg.evaluate("(()=>{const e=document.querySelector('[data-act=tab][data-id=home]');const r=e.getBoundingClientRect();return [r.top,getComputedStyle(e.closest('nav')||e.parentElement).opacity,getComputedStyle(e.parentElement).transform]})()"))
        await pg.mouse.wheel(0,-80); await pg.wait_for_timeout(800)
        await pg.screenshot(path='nav_up.png')
        print('nav after up', await pg.evaluate("(()=>{const e=document.querySelector('[data-act=tab][data-id=home]');const r=e.getBoundingClientRect();return [r.top, document.elementFromPoint(r.left+10,r.top+10).tagName]})()"))
        await pg.locator('[data-act=tab][data-id=home]').tap(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='t6_a.png')
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').tap(); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='t6_b.png'); await txt(pg,600); await ctl(pg)
        await b.close()
asyncio.run(main())
