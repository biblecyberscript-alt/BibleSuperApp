from lib import *
LOG=[]
def log(*a):
    s=' '.join(str(x) for x in a); print(s); LOG.append(s)
async def top(pg): return await pg.evaluate("document.getElementById('rscroll')?.scrollTop")
async def sw(pg,dy=500):
    await pg.mouse.move(200,500); await pg.mouse.wheel(0,dy); await pg.wait_for_timeout(400)
async def modal(pg): return 'Дальше:' in await text(pg)
VT="(id)=>{var v=document.querySelector('.v[data-vid=\"'+id+'\"]');return v?Math.round(v.getBoundingClientRect().top):null}"
VIS="[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent).map(e=>e.dataset.act+'/'+(e.dataset.id||'')+': '+e.innerText.trim().slice(0,30).split(String.fromCharCode(10)).join(' ')).filter(s=>!/^(ent|route|goverse)/.test(s)).slice(0,40).join(' | ')"
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        log('T1 tap continue; top',await top(pg)) if False else None
        await pg.locator('[data-act=continue]').nth(1).click(); await pg.wait_for_timeout(1000); log('T1 tap continue; top',await top(pg))
        n=0
        while n<20:
            await sw(pg,600); n+=1
            if await modal(pg):
                t=await text(pg)
                if 'Шаг 1 из 2' in t: log(f'  modal1 after {n} swipes'); await pg.get_by_text('Дальше:').first.click(); await pg.wait_for_timeout(600); continue
                log(f'  modal2 after {n} swipes, top',await top(pg)); break
        await pg.get_by_text('К плану').last.click(); await pg.wait_for_timeout(900)
        log('  tapped К плану ->',(await text(pg))[:600].replace(chr(10),' | '))
        await pg.screenshot(path='f_plan.png')
        log('  acts:',await pg.evaluate(VIS))
        await pg.locator('[data-act=tab][data-id=bible]').click(); await pg.wait_for_timeout(900)
        log('  tapped Библия tab -> top',await top(pg),(await text(pg))[:20].replace(chr(10),' '))
        log('  read',await pg.evaluate("JSON.parse(localStorage.getItem('bsa.proto.v1')).readChapters"))
        await b.close()
asyncio.run(main())
