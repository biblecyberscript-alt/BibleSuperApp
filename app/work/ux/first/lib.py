import asyncio, sys, pathlib
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent
async def start(p):
    b = await p.chromium.launch(channel="chrome")
    c = await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, device_scale_factor=2)
    pg = await c.new_page(); await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(1500)
    return b, pg
async def info(pg, name):
    await pg.screenshot(path=str(OUT/(name+'.png')))
    t = await pg.evaluate(r"""()=>{const o=[];document.querySelectorAll('button,a,[data-act],input,[role=button]').forEach(e=>{const r=e.getBoundingClientRect(); if(r.width>0&&r.height>0&&r.bottom>0&&r.top<844){const cs=getComputedStyle(e);o.push((e.dataset.act||e.tagName)+'|'+(e.dataset.id||'')+'|'+(e.innerText||e.getAttribute('aria-label')||e.title||'').trim().slice(0,40).replace(/\n/g,' ')+'|'+Math.round(r.width)+'x'+Math.round(r.height)+'|fs'+cs.fontSize)}});return o.join('\n')}""")
    body = await pg.evaluate("document.body.innerText.slice(0,900)")
    print('=== ',name,'\n',body,'\n--- controls\n',t)
