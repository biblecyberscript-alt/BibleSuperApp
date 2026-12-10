from sess import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await upto_t3(pg)   # we are in reader, home was visited
        await sw(pg,-100)
        # T5a: reader sticky + План tab
        log('T5 sticky text:',await pg.evaluate("document.getElementById('sticky')?.innerText"))
        await pg.screenshot(path='f_t5a.png')
        await pg.locator('[data-act=chtab][data-id=plan]').click(); await pg.wait_for_timeout(900)
        log(' План chtab ->',(await text(pg))[:700].replace(chr(10),' | ')); await pg.screenshot(path='f_t5b.png')
        # T5b: home
        await pg.locator('[data-act=tab][data-id=home]').click(); await pg.wait_for_timeout(900)
        t=await text(pg); i=t.find('ПУТЕВОДИТЕЛЬ'); log(' home guide card:',t[i:i+160].replace(chr(10),' | '))
        await pg.screenshot(path='f_t5c.png')
        await pg.get_by_text('Продолжить',exact=True).last.click(); await pg.wait_for_timeout(1000)
        log(' home guide tap ->',(await text(pg))[:200].replace(chr(10),' | '))
        await b.close()
asyncio.run(main())
