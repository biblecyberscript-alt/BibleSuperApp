import asyncio,sys; sys.path.insert(0,'.')
from lib import *
async def txt(pg,n=450): return (await pg.evaluate("document.body.innerText.slice(0,%d)"%n)).replace('\n',' / ')
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.tap('[data-act=tab][data-id=profile]'); await pg.wait_for_timeout(700)
        await pg.evaluate("document.querySelectorAll('.scroll').forEach(s=>s.scrollTop=9999)")
        await pg.tap('[data-act=showmode]'); await pg.wait_for_timeout(500)
        await pg.tap('[data-act=tab][data-id=home]'); await pg.wait_for_timeout(700)
        await pg.tap('[data-act=fmtlib][data-id="bsa.game"]'); await pg.wait_for_timeout(700)
        await show(pg); await snap(pg,'d0_game_list')
        await pg.tap('[data-act=fmtopen]'); await pg.wait_for_timeout(1500); await snap(pg,'d1_game'); print(await txt(pg,500)); await pg.tap('[data-act=demo][data-id=readAll] >> visible=true'); await pg.wait_for_timeout(1500); await snap(pg,'d2_after_readall'); print('AFTER:',await txt(pg,400)); await show(pg)
        for i in range(4):
            await pg.mouse.click(195,500) if False else None
        await b.close()
asyncio.run(main())
