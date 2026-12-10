exec(open('full.py',encoding='utf-8').read().split("async def main")[0])
async def tap_text(pg,t,exact=False):
    await pg.get_by_text(t,exact=exact).last.click(); await pg.wait_for_timeout(800)
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        cdp=await pg.context.new_cdp_session(pg)
        await pg.locator('[data-act=continue]').nth(1).click(); await pg.wait_for_timeout(1000)
        n=0
        while n<20:
            await sw(pg,600); n+=1
            if await modal(pg):
                t=await text(pg)
                if 'Шаг 1 из 2' in t: await pg.get_by_text('Дальше:').first.click(); await pg.wait_for_timeout(600); continue
                break
        await tap_text(pg,'К плану'); await tap_text(pg,'Продолжить',True); await tap_text(pg,'Пропустить всё')
        await pg.locator('[data-act=read]',has_text='Перечитать Ин 4').click(); await pg.wait_for_timeout(1000)
        await sw(pg,500)
        await pg.locator('[data-act=g][data-id=samaritan-water]').first.click(); await pg.wait_for_timeout(900)
        await pg.mouse.click(200,180); await pg.wait_for_timeout(600)
        log('T2 back at v9 y',await pg.evaluate(VT,'JHN.4.9'),'(was 595)')
        # T3
        await sw(pg,-100); await pg.locator('[data-act=tab][data-id=home]').click(); await pg.wait_for_timeout(800)
        log('T3 home verse-of-day visible:', 'Бог есть дух' in await text(pg))
        await pg.screenshot(path='f_t3home.png')
        await pg.locator('[data-act=goverse]').first.click(); await pg.wait_for_timeout(1200)
        log('  after Открыть в тексте: top',await top(pg),'v24 y',await pg.evaluate(VT,'JHN.4.24'),'modal?',await modal(pg))
        await pg.screenshot(path='f_t3a.png')
        y=await pg.evaluate(VT,'JHN.4.24')
        # long press verse
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':120,'y':y+15}]}); await pg.wait_for_timeout(1000)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(700)
        log('  long press ->',(await text(pg))[-300:].replace(chr(10),' | '))
        await pg.screenshot(path='f_t3b.png')
        log('  acts',await pg.evaluate(VIS))
        await b.close()
asyncio.run(main())
