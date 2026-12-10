exec(open('full.py',encoding='utf-8').read().split("async def main")[0])
async def tap_text(pg,t,exact=False):
    await pg.get_by_text(t,exact=exact).last.click(); await pg.wait_for_timeout(800)
async def upto_t3(pg):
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
    await sw(pg,-100); await pg.locator('[data-act=tab][data-id=home]').click(); await pg.wait_for_timeout(800)
    await pg.locator('[data-act=goverse]').first.click(); await pg.wait_for_timeout(1200)
