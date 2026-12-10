exec(open('full.py',encoding='utf-8').read().split("async def main")[0])
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.locator('[data-act=continue]').nth(1).click(); await pg.wait_for_timeout(1000)
        await sw(pg,500)
        await pg.locator('[data-act=g][data-id=samaritan-water]').first.click(); await pg.wait_for_timeout(900)
        log('rect Закрыть',await pg.evaluate("(()=>{var r=document.querySelector('[data-g=close]').getBoundingClientRect();return [r.left,r.top,r.width,r.height,innerHeight]})()"))
        log('sheet rect',await pg.evaluate("(()=>{var e=document.querySelector('[data-g=close]').closest('.gsheet,.sheet,[class*=g]');var r=e.getBoundingClientRect();return [e.className,r.top,r.height]})()"))
        await pg.screenshot(path='f_t2b.png')
        v0=await pg.evaluate(VT,'JHN.4.9')
        # try tap on reader text above sheet
        await pg.mouse.click(200,180); await pg.wait_for_timeout(600); log('tap on text above sheet -> still open?','ФАКТ' in await text(pg))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500); log('esc -> open?','ФАКТ' in await text(pg))
        await pg.mouse.click(200,672); await pg.wait_for_timeout(600); log('tap verse 9 text -> open?','ФАКТ' in await text(pg),(await text(pg))[-200:].replace(chr(10),' | '))
        await pg.screenshot(path='f_t2c.png')
        await b.close()
asyncio.run(main())
