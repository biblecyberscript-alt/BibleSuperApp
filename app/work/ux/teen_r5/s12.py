import asyncio,sys; sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.tap('[data-act=fmtlib][data-id="bsa.game"]'); await pg.wait_for_timeout(800)
        await pg.tap('[data-act=fmtopen]'); await pg.wait_for_timeout(900)
        await snap(pg,'51_game_locked_tap'); await show(pg)
        print((await pg.evaluate("document.body.innerText")).replace('\n',' / ')[:600])
        # also try the Библия tab / workshop for game
        await b.close()
asyncio.run(main())
