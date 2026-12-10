import asyncio, pathlib
from playwright.async_api import async_playwright
URL='http://localhost:8769/'; OUT=pathlib.Path(__file__).parent
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome')
        ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2)
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
        await pg.goto(URL); await pg.wait_for_timeout(800)
        # новичок: чистое состояние
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(800)
        await pg.evaluate("BSA_UI.ui.onboarded=true;BSA_UI.ui.tab='home';BSA_UI.render()"); await pg.wait_for_timeout(400)
        print('newbie banner:', await pg.evaluate("document.querySelector('.go3 .m').textContent"), '| bm', await pg.evaluate("JSON.stringify(BSA_UI.ui.bm)"))
        await pg.screenshot(path=str(OUT/'newbie_home.png'))
        await pg.click('.gob'); await pg.wait_for_timeout(700)
        print('newbie ch:', await pg.evaluate("BSA_UI.ui.ch"))
        # читал 13:14
        await pg.evaluate("for(var i=1;i<=12;i++)BSA.progress.markRead('JHN.'+i);BSA_UI.goRead(13,'JHN.13.14');BSA_UI.ui.eng=13"); await pg.wait_for_timeout(600)
        await pg.evaluate("document.getElementById('rscroll').scrollBy(0,3)"); await pg.wait_for_timeout(600)
        print('after read bm', await pg.evaluate("JSON.stringify(BSA_UI.ui.bm)"))
        # Пётр -> событие гл.6
        await pg.evaluate("BSA_UI.openPerson('person:peter')"); await pg.wait_for_timeout(600)
        await pg.evaluate("BSA_UI.goRead(6,'JHN.6.59')"); await pg.wait_for_timeout(1500)
        print('ref ch', await pg.evaluate("BSA_UI.ui.ch"), 'bm', await pg.evaluate("JSON.stringify(BSA_UI.ui.bm)"))
        await pg.evaluate("document.getElementById('rscroll').scrollBy(0,200)"); await pg.wait_for_timeout(700)
        print('ref+scroll bm', await pg.evaluate("JSON.stringify(BSA_UI.ui.bm)"))
        await pg.evaluate("BSA_UI.ui.tab='home';BSA_UI.ui.stack=[];BSA_UI.render()"); await pg.wait_for_timeout(500)
        print('home banner:', await pg.evaluate("document.querySelector('.go3 .m').textContent"))
        await pg.screenshot(path=str(OUT/'home_after_ref.png'))
        await pg.click('.gob'); await pg.wait_for_timeout(900)
        print('continue ->', await pg.evaluate("BSA_UI.ui.ch"), await pg.evaluate("(function(){var sc=document.getElementById('rscroll'),t=sc.getBoundingClientRect().top;var v=[].slice.call(sc.querySelectorAll('.v')).filter(function(e){return e.getBoundingClientRect().top>=t+100})[0];return v.dataset.vid+' top='+Math.round(v.getBoundingClientRect().top-t)})()"))
        await pg.wait_for_timeout(600); print('bm after continue', await pg.evaluate("JSON.stringify(BSA_UI.ui.bm)"))
        await pg.screenshot(path=str(OUT/'continue.png'))
        # перезапуск
        await pg.reload(); await pg.wait_for_timeout(1200)
        print('restart tab/ch', await pg.evaluate("BSA_UI.ui.tab+' '+BSA_UI.ui.ch"), await pg.evaluate("JSON.stringify(BSA_UI.ui.bm)"))
        await pg.wait_for_timeout(600); print('bm after restart', await pg.evaluate("JSON.stringify(BSA_UI.ui.bm)"))
        await pg.screenshot(path=str(OUT/'restart.png'))
        # 20 c rule
        await pg.evaluate("BSA_UI.goRead(6,'JHN.6.59')"); await pg.wait_for_timeout(21500)
        await pg.evaluate("document.getElementById('rscroll').scrollBy(0,150)"); await pg.wait_for_timeout(700)
        print('after 20s bm', await pg.evaluate("JSON.stringify(BSA_UI.ui.bm)"))
        print('errors', errs)
        await b.close()
asyncio.run(main())
