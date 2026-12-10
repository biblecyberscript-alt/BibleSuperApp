# Партия «Слон в претории» в телефоне: снимок каждого нового вида сцены. py -3.11 work/shots_game.py [seed]
import sys, asyncio, pathlib, json
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'shots_game'; OUT.mkdir(exist_ok=True)
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 7
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('response', lambda rs: rs.status >= 400 and errs.append('404 ' + rs.url)); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(800)
        await pg.evaluate("localStorage.clear(); BSA.demo.enableAll(); BSA.demo.readAll(); BSA.storage.set('bsa.game','JHN.18',[]); BSA_UI.ui.onboarded=true; var o=document.querySelector('.onb'); if(o)o.remove(); BSA_UI.ui.stack=[{id:'game',params:{}}]; BSA_UI.render();")
        await pg.wait_for_timeout(500); await pg.screenshot(path=str(OUT / '000_menu.png'))
        await pg.click('[data-act=spmenu][data-id=new]'); await pg.wait_for_timeout(500)
        seen = {}; r = seed
        for n in range(500):
            info = await pg.evaluate("(()=>{var p=BSA.zone('pages',{chapterId:'JHN.18'}).filter(x=>x.formatId==='bsa.game')[0];var g=p.sections[0],s=g.screen;return {k:s.kind+(s.tone?':'+s.tone:'')+(s.hand?':'+s.hand:'')+(s.pre?':pre':'')+(s.cont?':cont':'')+(g.hud.orders&&g.hud.orders.deferred?':tag':''),input:s.input,panels:(s.panels||[]).length,desk:g.table.desk,items:(s.items||[]).map(i=>i.id),free:g.agents.filter(a=>a.free).map(a=>a.index),slots:s.slots||1}})()")
            k = info['k'] + ':' + info['desk']
            if k not in seen:
                seen[k] = 1; await pg.wait_for_timeout(350); await pg.screenshot(path=str(OUT / ('%03d_%s.png' % (n, k.replace(':', '_')))))
            r = (r * 16807) % 2147483647; side = 'left' if (r >> 7) % 2 else 'right'
            inp = info['input']
            if inp == 'finale': break
            if inp in ('swipe', 'tap'):
                box = await pg.locator('#spcard').bounding_box(); x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
                await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + (-160 if side == 'left' else 160), y + 10, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(450)
            elif inp == 'order':
                for i in info['free'][:info['slots']]: await pg.click('[data-act=spag][data-id="%d"]' % i)
                if (r // 7) % 4 == 0 and await pg.locator('[data-act=spdefer]').count(): await pg.click('[data-act=spdefer]')
                else: await pg.click('[data-act=spsend]')
                await pg.wait_for_timeout(300)
            elif inp == 'ledger':
                await pg.evaluate("var b=document.querySelector('[data-act=spled]'); if(b) b.click()"); await pg.wait_for_timeout(200); await pg.evaluate("document.querySelector('[data-act=spgo]').click()"); await pg.wait_for_timeout(300)

        await pg.screenshot(path=str(OUT / 'zz_finale.png'))
        print('steps', n, 'kinds', len(seen), 'errors', errs[:5]); await b.close()
asyncio.run(main())
