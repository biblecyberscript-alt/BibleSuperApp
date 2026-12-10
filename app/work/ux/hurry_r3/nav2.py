from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=continue]').last.click(); await pg.wait_for_timeout(1500)
        async def nb(): return await pg.evaluate("(()=>{var e=document.querySelector('[data-act=tab][data-id=home]');return e.getBoundingClientRect().top+' '+getComputedStyle(e.closest('nav')||e.parentElement).transform+' hdr:'+document.querySelector('[data-act=search]').getBoundingClientRect().top})()")
        e=pg.locator('[data-act=ent]:visible').first; await e.click(); await pg.wait_for_timeout(800); print('card open',await nb())
        await pg.go_back(); await pg.wait_for_timeout(3000); print('after back +3s',await nb())
        await pg.screenshot(path='nav2.png')
        await b.close()
asyncio.run(main())
