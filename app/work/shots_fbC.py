import sys, pathlib, asyncio
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'shots_v3'; OUT.mkdir(exist_ok=True)
URL = 'http://localhost:8769/'
W = "await new Promise(r=>setTimeout(r,{}));"
ON = "BSA_UI.ui.onboarded=true;"
def rd(ch, extra=''): return ON + f"BSA_UI.goRead({ch});" + W.format(300) + extra
MAP = 'BSA.setEnabled("bsa.map",true);'
STEPS = {
 'fbC_place': rd(4, MAP + "BSA_UI.openPlace('place:sychar');" + W.format(900)),
 'fbC_place_light': ON + "BSA_UI.ui.theme='light';" + MAP + "BSA_UI.goRead(4);" + W.format(300) + "BSA_UI.openPlace('place:sychar');" + W.format(900),
 'fbC_person': rd(4, "BSA_UI.openPerson('person:samaritan-woman','JHN.4.9');" + W.format(900)),
 'fbC_person_light': ON + "BSA_UI.ui.theme='light'; BSA_UI.goRead(4);" + W.format(300) + "BSA_UI.openPerson('person:samaritan-woman','JHN.4.9');" + W.format(900),
}
async def main(names):
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=d3d11', '--ignore-gpu-blocklist'])
        for n in names:
            ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2)
            pg = await ctx.new_page(); errs = []
            pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(500)
            try: await pg.evaluate('async()=>{' + STEPS[n] + '}')
            except Exception as e: errs.append('STEP: ' + str(e).splitlines()[0])
            await pg.wait_for_timeout(250)
            await pg.screenshot(path=str(OUT / (n + '.png')))
            print(n, 'OK' if not errs else errs[:3]); await ctx.close()
        await b.close()
asyncio.run(main(sys.argv[1:] or list(STEPS)))
