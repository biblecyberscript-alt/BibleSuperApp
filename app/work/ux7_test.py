import asyncio, pathlib
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'shots_v3'
W = "await new Promise(r=>setTimeout(r,{}));"
INFO = "({bm:BSA_UI.ui.bm, eng:BSA_UI.ui.eng, ch:BSA_UI.ui.ch, chip:(document.getElementById('bmchip')||{}).innerText||null, pq:(document.querySelector('.gpq')||{}).innerText||null, pqoff:!!document.querySelector('.gpq.off')})"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=d3d11','--ignore-gpu-blocklist'])
        async def new():
            c = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1)
            pg = await c.new_page(); errs=[]
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type=='error' and errs.append(m.text))
            await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(500); return pg, errs
        async def ev(pg, js): return await pg.evaluate('async()=>{'+js+'}')
        # A: новичок гл.1, прокрутка до ст.12 -> bm 1:12
        pg, errs = await new()
        await ev(pg, "BSA_UI.ui.onboarded=true; BSA_UI.goRead(1);"+W.format(400)+"var sc=document.getElementById('rscroll'); var v=sc.querySelector('.v[data-vid=\"JHN.1.12\"]'); sc.scrollTop=v.offsetTop+document.getElementById('scr').offsetTop-130;"+W.format(700))
        print('A', await pg.evaluate(INFO), errs)
        # B: закладка 13:18, справочный переход в 6:1 -> чип; тап -> возврат
        pg, errs = await new()
        await ev(pg, "BSA_UI.ui.onboarded=true; BSA.progress.markRead('JHN.1'); BSA_UI.ui.bm={ch:13,v:18}; BSA_UI.goRead(13,'JHN.13.18'); "+W.format(500)+"BSA_UI.goRead(6,'JHN.6.5',1);"+W.format(600))
        print('B1', await pg.evaluate(INFO)); await pg.screenshot(path=str(OUT/'ux7_chip.png'))
        await pg.click('#bmchip'); await pg.wait_for_timeout(800)
        print('B2', await pg.evaluate(INFO), await pg.evaluate("document.getElementById('rscroll').querySelector('.v[data-vid=\"JHN.13.18\"]').getBoundingClientRect().top"))
        # C: справочная глава, прокрутка на 3+ стиха -> вовлечение
        pg, errs = await new()
        await ev(pg, "BSA_UI.ui.onboarded=true; BSA_UI.ui.bm={ch:13,v:18}; BSA_UI.goRead(6,'JHN.6.5',1);"+W.format(1800)+"var sc=document.getElementById('rscroll'); sc.scrollTop+=420;"+W.format(900))
        print('C', await pg.evaluate(INFO), errs)
        # D: обычный вход из библиотеки (read) -> сразу
        pg, errs = await new()
        await ev(pg, "BSA_UI.ui.onboarded=true; BSA_UI.ui.bm={ch:13,v:18}; BSA_UI.render();"+W.format(300)+"BSA_UI.goRead(15);"+W.format(500))
        print('D', await pg.evaluate(INFO), errs)
        # E: плашка с чипом
        pg, errs = await new()
        await ev(pg, "BSA_UI.ui.onboarded=true; BSA_UI.goRead(4);"+W.format(400)+"var sc=document.getElementById('rscroll'); for(var i=0;i<14;i++){sc.scrollTop+=250; await new Promise(r=>setTimeout(r,200));}")
        print('E', await pg.evaluate(INFO), errs); await pg.screenshot(path=str(OUT/'ux7_plaque.png'))
        await ev(pg, "var sc=document.getElementById('rscroll'); sc.scrollTop=sc.scrollHeight;"+W.format(500))
        print('E2', await pg.evaluate(INFO)); await pg.screenshot(path=str(OUT/'ux7_end.png'))
        await b.close()
asyncio.run(main())
