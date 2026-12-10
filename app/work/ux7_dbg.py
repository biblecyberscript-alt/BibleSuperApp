import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=d3d11','--ignore-gpu-blocklist']); c = await b.new_context(viewport={'width':390,'height':844}); pg = await c.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(800)
        print(await pg.evaluate("""async()=>{BSA_UI.ui.onboarded=true; BSA.setEnabled('bsa.research',true); BSA.command('bsa.research','profile',{}); BSA_UI.ui.gStep={id:'step:4a',ch:4}; BSA_UI.goRead(4,'JHN.4.1'); await new Promise(r=>setTimeout(r,800)); var sc=document.getElementById('rscroll'); var o=[BSA.on('bsa.research'), !!document.getElementById('gchip'), !!document.getElementById('end')]; for(var i=0;i<30;i++){sc.scrollTop+=200; await new Promise(r=>setTimeout(r,250)); if(document.querySelector('.gpq')) break} o.push(document.querySelector('.gpq')&&document.querySelector('.gpq').innerText, sc.scrollTop); return o}"""), errs)
        await pg.screenshot(path='work/shots_v3/ux7_plaque.png')
        print(await pg.evaluate("""async()=>{var sc=document.getElementById('rscroll'); sc.scrollTop=sc.scrollHeight; await new Promise(r=>setTimeout(r,600)); var q=document.querySelector('.gpq'); return [q&&q.className, q&&q.innerText, BSA_UI.ui.bm.v]}"""))
        await pg.screenshot(path='work/shots_v3/ux7_end.png')
        await b.close()
asyncio.run(main())
