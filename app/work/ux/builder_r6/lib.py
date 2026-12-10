import sys; sys.stdout.reconfigure(encoding="utf-8")
import sys, pathlib, json
from playwright.sync_api import sync_playwright
OUT = pathlib.Path(__file__).resolve().parent
def start(p, state=None):
    b = p.chromium.launch(channel="chrome", headless=True)
    c = b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, storage_state=state)
    pg = c.new_page(); pg.on('console', lambda m: print('CONSOLE', m.type, m.text) if m.type in('error',) else None)
    pg.on('pageerror', lambda e: print('PAGEERR', e))
    return b,c,pg
def vis(pg, n=60):
    return pg.evaluate("""()=>{const o=[];document.querySelectorAll('button,a,[data-act],[role=button],[role=tab],input,label').forEach(e=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;const cs=getComputedStyle(e);if(cs.visibility=='hidden'||cs.display=='none')return;o.push((e.dataset.act||e.tagName)+'|'+(e.dataset.id||'')+'|'+(e.getAttribute('aria-label')||'')+'|'+(e.innerText||e.value||'').trim().replace(/\s+/g,' ').slice(0,50)+'|'+Math.round(r.x)+','+Math.round(r.y)+','+Math.round(r.width)+'x'+Math.round(r.height))});return o}""")[:n]
def show(pg, n=60):
    for v in vis(pg,n): print(' ',v)
def snap(pg,name): pg.screenshot(path=str(OUT/(name+'.png')))
def text(pg, n=1500): return pg.evaluate("()=>document.body.innerText")[:n]
def tap(pg, sel=None, txt=None, nth=0):
    if txt: loc = pg.get_by_text(txt, exact=False).nth(nth)
    else: loc = pg.locator(sel).nth(nth)
    loc.tap(); pg.wait_for_timeout(500)
def onb(pg):
    pg.goto('http://localhost:8769/'); pg.wait_for_timeout(1200)
    for i in range(6):
        n=pg.locator('[data-act=onb][data-id=next],[data-act=onb][data-id=done]')
        if not n.count(): break
        n.first.tap(); pg.wait_for_timeout(400)
    pg.wait_for_timeout(600)
def coach(pg):
    for i in range(5):
        co=pg.locator('.coach')
        if not co.count(): break
        co.first.locator('[data-act=skip],[data-act=coach][data-id=skip]').first.tap(); pg.wait_for_timeout(300)
def fresh(p):
    b,c,pg=start(p); onb(pg); coach(pg); return b,c,pg
def ws(pg,id): pg.locator(f'[data-act=ws][data-id={id}]').first.tap(); pg.wait_for_timeout(600)
def tt(pg): return pg.evaluate("()=>[...document.querySelectorAll('[class*=toast],[class*=sheet],[role=dialog]')].map(e=>e.className+':'+e.innerText.slice(0,200)).join(' || ')")
def kvs(pg): return pg.evaluate("()=>[...document.querySelectorAll('.v.kv')].map(e=>e.innerText.slice(0,25).split(String.fromCharCode(10)).join(' '))")
def to_kv(p, **kw):
    b,c,pg=fresh(p)
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(500)
    ws(pg,'shop')
    pg.locator('[data-act=lswitch2][data-id="bsa.keyverses"]').tap(); pg.wait_for_timeout(600)
    pg.locator('[data-act=fmtopen][data-id="bsa.keyverses"]').tap(); pg.wait_for_timeout(600)
    pg.locator('[data-act=kvgo]').tap(); pg.wait_for_timeout(1300)
    return b,c,pg
