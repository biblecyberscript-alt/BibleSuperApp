from sess import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await upto_t3(pg)
        await pg.locator('[data-act=g]',has_text='Открыть').first.click(); await pg.wait_for_timeout(3000)
        await pg.locator('[data-act=back]').first.click(); await pg.wait_for_timeout(1200)
        log('T4 after back: top',await top(pg),'v24 y',await pg.evaluate(VT,'JHN.4.24'),(await text(pg))[:25].replace(chr(10),' '))
        await pg.screenshot(path='f_t4b.png')
        # alt path: tap Сихарь in verse 5 text
        up=0
        while True:
            r=await pg.evaluate(VT,'JHN.4.5')
            if r is not None and 120<r<600: break
            await sw(pg,-500); up+=1
            if up>10: break
        log('alt: swipes up to v5',up)
        await pg.locator('.v[data-vid="JHN.4.5"] [data-id="place:sychar"]').first.click(); await pg.wait_for_timeout(1000)
        log('  tap Сихарь in text ->',(await text(pg))[-700:].replace(chr(10),' | '))
        await pg.screenshot(path='f_t4c.png')
        await b.close()
asyncio.run(main())
