exec(open('full.py',encoding='utf-8').read().split("async def main")[0])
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
        await pg.get_by_text('К плану').last.click(); await pg.wait_for_timeout(900)
        await pg.get_by_text('Продолжить',exact=True).click(); await pg.wait_for_timeout(900)
        log('after Продолжить ->',(await text(pg))[:500].replace(chr(10),' | ')); await pg.screenshot(path='f_plan2.png')
        log('acts:',await pg.evaluate(VIS))
        await pg.get_by_text('Пропустить всё').first.click(); await pg.wait_for_timeout(900)
        log('after Пропустить всё ->',(await text(pg))[:900].replace(chr(10),' | ')); await pg.screenshot(path='f_plan3.png')
        log('acts:',await pg.evaluate(VIS))
        await b.close()
asyncio.run(main())
