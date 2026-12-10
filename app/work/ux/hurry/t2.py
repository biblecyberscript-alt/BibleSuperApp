from lib import *
async def sw(pg,n=1):
    for _ in range(n):
        await pg.mouse.move(200,500); await pg.mouse.wheel(0,500); await pg.wait_for_timeout(400)
async def sheet(pg):
    return await pg.evaluate("[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent&&e.getBoundingClientRect().top>240&&e.getBoundingClientRect().top<700&&!/^(ent|route|goverse)$/.test(e.dataset.act)).map(e=>e.dataset.act+'/'+(e.dataset.id||'')+': '+e.innerText.trim().slice(0,40)).join(' | ')")
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.locator('[data-act=continue]').nth(1).click(); await pg.wait_for_timeout(1000)
        await sw(pg,1)
        await pg.mouse.click(368,617); await pg.wait_for_timeout(900)
        print('sheet?', await sheet(pg))
        await pg.mouse.click(368,660); await pg.wait_for_timeout(900)
        print('after i:', (await text(pg))[-700:]); await pg.screenshot(path='t2_c.png')
        print(await sheet(pg))
        await b.close()
asyncio.run(main())
