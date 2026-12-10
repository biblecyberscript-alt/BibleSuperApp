exec(open('full.py',encoding='utf-8').read().split("async def main")[0])
TB="(()=>{var e=document.querySelector('[data-act=tab][data-id=home]');var r=e.getBoundingClientRect();var h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return [Math.round(r.top),h===e||e.contains(h),getComputedStyle(e.closest('nav,.tabbar,.tabs')||e).opacity,(e.closest('nav,.tabbar,.tabs')||e).className]})()"
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.locator('[data-act=continue]').nth(1).click(); await pg.wait_for_timeout(1000)
        log('top0',await pg.evaluate(TB))
        await sw(pg,500); log('after swipe down',await pg.evaluate(TB))
        await pg.screenshot(path='f_tb1.png')
        await sw(pg,-100); log('after small swipe back up',await pg.evaluate(TB))
        await pg.mouse.click(200,400); await pg.wait_for_timeout(600); log('after tap on text',await pg.evaluate(TB))
        await pg.screenshot(path='f_tb2.png')
        await b.close()
asyncio.run(main())
