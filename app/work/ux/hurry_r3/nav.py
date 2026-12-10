from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=continue]').last.click(); await pg.wait_for_timeout(1500)
        async def navbox(): return await pg.evaluate("(()=>{var e=document.querySelector('[data-act=tab][data-id=home]');var r=e.getBoundingClientRect();return r.top+' '+(r.top<innerHeight)+' '+getComputedStyle(e.closest('nav')||e.parentElement).transform})()")
        print('start',await navbox())
        # real touch-like scroll: wheel
        await pg.mouse.move(195,400)
        for i in range(3): await pg.mouse.wheel(0,300); await pg.wait_for_timeout(200)
        print('after wheel',await navbox()); await pg.wait_for_timeout(2500); print('2.5s later',await navbox())
        await pg.mouse.wheel(0,-100); await pg.wait_for_timeout(1200); print('after up',await navbox())
        await pg.screenshot(path='nav.png')
        await b.close()
asyncio.run(main())
