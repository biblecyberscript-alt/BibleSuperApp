import asyncio,sys; sys.path.insert(0,'.')
from lib import *
from sw import swipe
async def txt(pg,n=450): return (await pg.evaluate("document.body.innerText.slice(0,%d)"%n)).replace('\n',' / ')
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.evaluate("BSA_UI.ui.showMode=true") if False else None
        await pg.tap('[data-act=tab][data-id=profile]'); await pg.wait_for_timeout(700)
        await pg.evaluate("document.querySelectorAll('.scroll').forEach(s=>s.scrollTop=9999)")
        await pg.tap('[data-act=showmode]'); await pg.wait_for_timeout(500)
        await pg.tap('[data-act=tab][data-id=home]'); await pg.wait_for_timeout(700)
        await pg.tap('[data-act=fmtlib][data-id="bsa.game"]'); await pg.wait_for_timeout(700)
        await pg.tap('[data-act=fmtopen]'); await pg.wait_for_timeout(800)
        await pg.tap('[data-act=demo][data-id=readAll] >> visible=true'); await pg.wait_for_timeout(1500)
        await snap(pg,'e0_menu')
        await snap(pg,'e0b_after_steps')
        print(await pg.evaluate("JSON.stringify([document.querySelector('[data-act=spmenu][data-id=new]').getBoundingClientRect(),document.querySelector('.pstrip').getBoundingClientRect()])")); await pg.touchscreen.tap(195,705); await pg.wait_for_timeout(1500); await snap(pg,'e1_new'); print('NEW:',await txt(pg,500)); await show(pg)
        for i in range(3):
            await swipe(pg,300,450,60,450,steps=12); await pg.wait_for_timeout(600); await snap(pg,f'e{i+2}_swipe'); print(i,await txt(pg,300))
        await b.close()
asyncio.run(main())
