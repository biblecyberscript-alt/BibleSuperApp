import asyncio
from playwright.async_api import async_playwright
U='http://localhost:8769/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome')
        c=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        pg=await c.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(U); await pg.evaluate("localStorage.setItem('bsa.ui.v2',JSON.stringify({onboarded:true,coached:true,show:true,tab:'home'}))")
        await pg.goto(U); await pg.wait_for_timeout(800)
        print('ui keys', await pg.evaluate("Object.keys(localStorage)"))
        st=await pg.query_selector('.pstrip'); print('pstrip', st and await st.bounding_box())
        await pg.screenshot(path='work/ux6_show_home.png')
        for i in range(25):
            if await pg.query_selector('#sp'): break
            nx=await pg.query_selector('.pstrip button.nx') or await pg.query_selector('.pstrip button[data-act=step]:last-of-type')
            btns=await pg.query_selector_all('.pstrip button')
            t=[await x.inner_text() for x in btns]
            nb=[x for x in btns if 'Далее' in (await x.inner_text())]
            if not nb: print('no next',t); break
            await nb[0].click(); await pg.wait_for_timeout(500)
        print('in game', bool(await pg.query_selector('#sp')), 'step', await pg.evaluate("JSON.parse(localStorage.getItem('bsa.ui.v2')).step"))
        await pg.screenshot(path='work/ux6_show_gamemenu.png')
        ng=pg.get_by_text('Новая игра')
        if await ng.count(): await ng.first.click(); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='work/ux6_show_gameplay.png')
        errs and print('ERR',errs)
        await b.close()
asyncio.run(main())
