exec(open('full.py',encoding='utf-8').read().split("async def main")[0])
async def tap_text(pg,t,exact=False):
    await pg.get_by_text(t,exact=exact).last.click(); await pg.wait_for_timeout(800)
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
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
        log('T2 reread ch4 top',await top(pg))
        up=0
        while True:
            r=await pg.evaluate(VT,'JHN.4.9')
            if r is not None and 120<r<600: break
            await sw(pg,500); up+=1
            if up>12: break
        log('  swipes to reach v9',up,'v9 y',await pg.evaluate(VT,'JHN.4.9'))
        await pg.screenshot(path='f_t2a.png')
        ic=await pg.evaluate("[...document.querySelectorAll('.v[data-vid=\"JHN.4.9\"] ~ *, [data-act=g]')].filter(e=>e.offsetParent&&Math.abs(e.getBoundingClientRect().top-"+str(await pg.evaluate(VT,'JHN.4.9'))+")<80&&e.getBoundingClientRect().left>330).map(e=>e.dataset.id+'@'+Math.round(e.getBoundingClientRect().left)+','+Math.round(e.getBoundingClientRect().top)).join(' ')")
        log('  icons near v9:',ic)
        await pg.locator('[data-act=g][data-id=samaritan-water]').first.click(); await pg.wait_for_timeout(900)
        log('  tapped i ->',(await text(pg))[-520:].replace(chr(10),' | '))
        await pg.screenshot(path='f_t2b.png')
        await tap_text(pg,'Закрыть',True)
        log('  closed; v9 y',await pg.evaluate(VT,'JHN.4.9'),'sheet gone?',not ('ФАКТ' in await text(pg)))
        await b.close()
asyncio.run(main())
