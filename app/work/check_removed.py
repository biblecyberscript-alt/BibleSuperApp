import sys,asyncio,urllib.parse
sys.path.insert(0,'work')
import shots_v3 as S
from playwright.async_api import async_playwright
rm=set(l.strip() for l in open('work/files_to_remove.txt',encoding='utf8') if l.strip())
async def main(names):
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-angle=d3d11','--ignore-gpu-blocklist'])
        top=set();frm=set();tot=0
        for n in names:
            ctx=await b.new_context(viewport={'width':390,'height':844})
            pg=await ctx.new_page()
            def on(r,n=n):
                path=urllib.parse.unquote(urllib.parse.urlparse(r.url).path.lstrip('/'))
                if path in rm:
                    fr=r.frame
                    (top if fr==pg.main_frame else frm).add((n,path))
            pg.on('request',on)
            await pg.goto(S.URL); await pg.wait_for_timeout(500)
            try:
                if S.STEPS[n]: await pg.evaluate('async()=>{'+S.STEPS[n]+'}')
            except Exception as e: print(n,'STEP',str(e)[:80])
            await pg.wait_for_timeout(1500)
            await ctx.close()
        await b.close()
        print('top-frame removed-path requests:',len(top),sorted(top))
        print('iframe removed-path requests:',len(frm),sorted(frm)[:10])
asyncio.run(main(sys.argv[1:]))
