# Скриншоты прототипа в размере телефона: py -3.11 work/shots.py [шаги...]
# Каждый шаг — имя + JS, который готовит экран. Ошибки консоли печатаются.
import sys, pathlib, asyncio
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'shots'; OUT.mkdir(exist_ok=True)
URL = 'http://localhost:8769/'
STEPS = {
 'onb': '',
 'home': "BSA_UI.ui.onboarded=true; BSA_UI.ui.tab='home'; BSA_UI.render()",
 'reader': "BSA_UI.ui.onboarded=true; BSA_UI.ui.tab='bible'; BSA_UI.ui.ch=4; BSA_UI.render()",
 'reader2': "BSA_UI.ui.onboarded=true; BSA_UI.ui.tab='bible'; BSA_UI.ui.ch=4; BSA_UI.render(); document.getElementById('rscroll').scrollTop=520",
 'places': "BSA_UI.ui.onboarded=true; BSA_UI.ui.tab='bible'; BSA_UI.ui.ch=4; BSA_UI.ui.chTab='places'; BSA_UI.render()",
 'route': "BSA_UI.ui.onboarded=true; BSA_UI.runStep(3)",
 'person': "BSA_UI.ui.onboarded=true; BSA_UI.runStep(4)",
 'question': "BSA_UI.ui.onboarded=true; BSA_UI.runStep(5); await new Promise(r=>setTimeout(r,900)); document.querySelector('.gmark[data-v=\"JHN.4.9\"]').click()",
 'answer': "BSA_UI.ui.onboarded=true; BSA_UI.runStep(5); await new Promise(r=>setTimeout(r,900)); document.querySelector('.gmark[data-v=\"JHN.4.9\"]').click(); await new Promise(r=>setTimeout(r,300)); document.querySelector('.qpop [data-act=answer]').click()",
 'ach': "BSA_UI.ui.onboarded=true; BSA_UI.runStep(5); await new Promise(r=>setTimeout(r,900)); document.querySelector('.gmark[data-v=\"JHN.4.9\"]').click(); await new Promise(r=>setTimeout(r,300)); document.querySelector('.qpop [data-act=answer]').click(); await new Promise(r=>setTimeout(r,700)); document.querySelector('.sclose').click(); await new Promise(r=>setTimeout(r,700))",
 'dash': "BSA_UI.ui.onboarded=true; BSA_UI.runStep(6); await new Promise(r=>setTimeout(r,1500))",
 'map': "BSA_UI.ui.onboarded=true; BSA_UI.runStep(7)",
 'game': "BSA_UI.ui.onboarded=true; BSA_UI.runStep(8)",
 'workshop': "BSA_UI.ui.onboarded=true; BSA_UI.ui.wsTab='formats'; BSA_UI.ui.tab='workshop'; BSA_UI.ui.stack=[]; BSA_UI.render()",
 'community': "BSA_UI.ui.onboarded=true; BSA_UI.runStep(9)",
 'format': "BSA_UI.ui.onboarded=true; BSA_UI.ui.stack=[{id:'format',params:{id:'bsa.research'}}]; BSA_UI.render()",
 'profile': "BSA_UI.ui.onboarded=true; BSA_UI.ui.tab='profile'; BSA_UI.ui.stack=[]; BSA_UI.render()",
 'pperson': "BSA_UI.ui.onboarded=true; BSA_UI.ui.stack=[{id:'dossier',params:{entityId:'person:samaritan-woman'}}]; BSA_UI.render()",
 'maproute': "BSA_UI.ui.onboarded=true; BSA_UI.ui.stack=[{id:'map',params:{routeId:'route:judea-galilee@JHN.4.3'}}]; BSA_UI.render()",
 'cover': "BSA.settings.set('bsa.illustrations','cover',true); BSA_UI.ui.onboarded=true; BSA_UI.ui.tab='bible'; BSA_UI.ui.ch=5; BSA_UI.ui.stack=[]; BSA_UI.render()",
 'dark': "BSA_UI.ui.onboarded=true; BSA_UI.ui.theme='dark'; BSA_UI.ui.tab='bible'; BSA_UI.ui.ch=4; BSA_UI.ui.stack=[]; BSA_UI.render()",
}
async def main(names):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for n in names:
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
            pg = await ctx.new_page(); errs = []
            pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(600)
            if STEPS[n]:
                await pg.evaluate('async()=>{' + STEPS[n] + '}')
            await pg.wait_for_timeout(900)
            await pg.screenshot(path=str(OUT / (n + '.png')))
            print(n, 'ERR' if errs else 'ok', errs[:3])
            await ctx.close()
        await b.close()
asyncio.run(main(sys.argv[1:] or list(STEPS)))
