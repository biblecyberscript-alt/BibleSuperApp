import asyncio,sys; sys.path.insert(0,'.')
from lib import *
async def txt(pg,n=450): return (await pg.evaluate("document.body.innerText.slice(0,%d)"%n)).replace('\n',' / ')
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.tap('[data-act=fmtlib][data-id="bsa.illustrations"]'); await pg.wait_for_timeout(800)
        await snap(pg,'b0_ill_format'); print('ILL:',await txt(pg)); await show(pg)
        await pg.tap('[data-act=back]'); await pg.wait_for_timeout(500)
        await pg.tap('.ap.soon >> nth=6'); await pg.wait_for_timeout(500); await snap(pg,'b1_soon'); print('SOON:',await txt(pg,200))
        await pg.tap('[data-act=tab][data-id=profile]'); await pg.wait_for_timeout(700)
        await pg.evaluate("document.querySelector('#hscroll,.scroll')&&document.querySelectorAll('.scroll').forEach(s=>s.scrollTop=9999)")
        await pg.wait_for_timeout(300); await snap(pg,'b2_profile_bottom'); await show(pg)
        await b.close()
asyncio.run(main())
