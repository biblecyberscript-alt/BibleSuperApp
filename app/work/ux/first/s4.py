from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg = await start(p)
        for i in range(4):
            await pg.click('[data-act=onb][data-id=next]'); await pg.wait_for_timeout(500)
        await pg.get_by_text('Начать читать').click(); await pg.wait_for_timeout(1200)
        for i in range(1,8):
            t = await pg.evaluate("(()=>{const e=document.querySelector('[data-act=coach][data-id=next]');return e?e.parentElement.parentElement.innerText:'NONE'})()")
            print('COACH',i,t.replace('\n',' / '))
            await pg.screenshot(path=f'coach{i}.png')
            n = pg.locator('[data-act=coach][data-id=next]')
            if await n.count()==0: break
            await n.click(); await pg.wait_for_timeout(700)
        await pg.screenshot(path='home_after_coach.png')
        await txt(pg,300)
        await b.close()
asyncio.run(main())
