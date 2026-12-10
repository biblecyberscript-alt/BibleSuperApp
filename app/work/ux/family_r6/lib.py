import asyncio, pathlib, json
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent
URL='http://localhost:8769/'
async def start(p, w=390, h=844, mobile=True):
    b = await p.chromium.launch(channel="chrome", headless=True)
    c = await b.new_context(viewport={'width':w,'height':h}, is_mobile=mobile, has_touch=mobile, device_scale_factor=2 if w<500 else 1)
    pg = await c.new_page()
    errs=[]
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(1200)
    return b,c,pg,errs
async def shot(pg,name): await pg.screenshot(path=str(OUT/(name+'.png')))
async def txt(pg): return await pg.evaluate("document.body.innerText")
async def skipon(pg):
    await pg.locator('[data-act=onb][data-id=skip]').first.tap(); await pg.wait_for_timeout(600)
async def btns(pg, sel='button,[data-act],a'):
    return await pg.evaluate(r"""s=>[...document.querySelectorAll(s)].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight}).map(e=>(e.dataset.act||e.tagName)+':'+(e.dataset.id||e.dataset.p||'')+':'+e.innerText.trim().replace(/\s+/g,' ').slice(0,28))""", sel)
async def boot(p, w=390, h=844, mobile=True):
    b,c,pg,errs=await start(p,w,h,mobile)
    await skipon(pg)
    try:
        await pg.locator('[data-act=coach][data-id=skip]').first.tap(timeout=3000); await pg.wait_for_timeout(500)
    except Exception as e: print('nocoach')
    return b,c,pg,errs
async def to_people(pg):
    await pg.locator('[data-act=continue]').first.tap(); await pg.wait_for_timeout(1000)
    await pg.locator('[data-act=chtab][data-id=people]').tap(); await pg.wait_for_timeout(700)
async def scrolltxt(pg, y):
    await pg.evaluate("""y=>{const els=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+50&&getComputedStyle(e).overflowY.match(/auto|scroll/));const e=els[els.length-1];e.scrollTop=y;return els.length}""", y)
    await pg.wait_for_timeout(300)
async def famdump(pg):
    return await pg.evaluate(r"""()=>{const nodes=[...document.querySelectorAll('.fnode')].map(n=>({id:n.dataset.p||'HERO',name:[...n.querySelectorAll('span')].pop().innerText,kin:(n.querySelector('em')||{}).innerText||'',x:Math.round(parseFloat(n.style.left)),y:Math.round(parseFloat(n.style.top))}));
    const more=[...document.querySelectorAll('.fmore')].map(n=>n.innerText);
    const dashed=[...document.querySelectorAll('.ftree svg path')].filter(p=>p.getAttribute('stroke-dasharray')).length;
    const total=document.querySelectorAll('.ftree svg path').length;
    const w=document.querySelector('.fin');const tr=document.querySelector('.ftree');
    return {nodes,more,dashed,total,inW:w&&w.offsetWidth,trW:tr&&tr.clientWidth,trScroll:tr&&tr.scrollWidth}}""")
async def open_fam(pg, pid, q):
    await pg.reload(); await pg.wait_for_timeout(900)
    await pg.locator('[data-act=search]').first.tap(); await pg.wait_for_timeout(500)
    await pg.keyboard.type(q); await pg.wait_for_timeout(800)
    await pg.locator('[data-act=ent][data-id="person:%s"]'%pid).first.tap(); await pg.wait_for_timeout(800)
    await pg.locator('[data-act=page][data-id=pfamily]').first.tap(); await pg.wait_for_timeout(800)
async def rest(pg):
    full=await txt(pg)
    return [x for x in (full.split('ЕЩЁ РОДСТВО')[1].split(chr(10)) if 'ЕЩЁ РОДСТВО' in full else []) if x.strip()]
