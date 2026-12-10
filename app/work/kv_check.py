import asyncio
from playwright.async_api import async_playwright
U='http://localhost:8769/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome')
        c=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1)
        pg=await c.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
        await pg.goto(U); await pg.evaluate("localStorage.setItem('bsa.ui.v2',JSON.stringify({onboarded:true,coached:true,tab:'ws',wsTab:'cat'}))")
        await pg.goto(U); await pg.wait_for_timeout(800)
        await pg.get_by_role('button',name='Мастерская').first.tap(); await pg.wait_for_timeout(400)
        cat=pg.get_by_text('Каталог',exact=True)
        if await cat.count(): await cat.first.tap(); await pg.wait_for_timeout(400)
        row=pg.locator('text=Ключевые стихи').first; await row.scroll_into_view_if_needed()
        add=pg.locator('button:has-text("Добавить")').first; await add.tap(); await pg.wait_for_timeout(900)
        await pg.screenshot(path='work/kv_after_install.png')
        print('status', await pg.evaluate("JSON.stringify(BSA.status('bsa.keyverses'))"))
        await pg.evaluate("BSA_UI.goRead(3)"); await pg.wait_for_timeout(800)
        await pg.evaluate("var v=document.querySelector('[data-vid=\"JHN.3.16\"]'); v.scrollIntoView({block:'center'})"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='work/kv_316.png')
        print('kv rows', await pg.evaluate("document.querySelectorAll('.kv, [class*=kv]').length"))
        print('ERR',errs)
        await b.close()
asyncio.run(main())
