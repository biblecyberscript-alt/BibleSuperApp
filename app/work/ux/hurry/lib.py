import sys, os, json, asyncio
sys.stdout.reconfigure(encoding='utf-8')
from playwright.async_api import async_playwright
URL='http://localhost:8769/'
ST=os.path.join(os.path.dirname(os.path.abspath(__file__)),'state.json')
async def open_(p, fresh=False):
    b=await p.chromium.launch(channel="chrome")
    kw=dict(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    if not fresh and os.path.exists(ST): kw['storage_state']=ST
    c=await b.new_context(**kw)
    pg=await c.new_page(); await pg.goto(URL); await pg.wait_for_timeout(1200)
    return b,c,pg
async def save(c): await c.storage_state(path=ST)
async def acts(pg):
    return await pg.evaluate(r"""[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent!==null).map(e=>e.dataset.act+'/'+(e.dataset.id||'')+': '+e.innerText.trim().slice(0,25).replace(/\n/g,' ')).join(' | ')""")
async def text(pg): return await pg.evaluate("document.body.innerText")
