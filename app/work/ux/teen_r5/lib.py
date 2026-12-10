import pathlib, asyncio
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent
URL='http://localhost:8769/'
async def mk(p, state=None):
    b = await p.chromium.launch(channel="chrome", headless=True)
    c = await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, device_scale_factor=1, **({'storage_state':state} if state else {}))
    pg = await c.new_page()
    return b,c,pg
async def snap(pg,name): await pg.screenshot(path=str(OUT/(name+'.png')))
JS = "()=>[...document.querySelectorAll('button,a,[data-act],[role=button],input')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth}).map(e=>[e.dataset.act||'',e.dataset.id||'',(e.getAttribute('aria-label')||e.innerText||e.placeholder||'').trim().slice(0,40).split(String.fromCharCode(10)).join(' '),Math.round(e.getBoundingClientRect().x),Math.round(e.getBoundingClientRect().y)].join('|'))"
async def vis(pg): return await pg.evaluate(JS)
async def show(pg):
    for l in await vis(pg): print('  ',l)
