import json
from playwright.sync_api import sync_playwright
URL='http://localhost:8769/'
def start(p,state=None):
    b=p.chromium.launch(channel='chrome',headless=True)
    kw=dict(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2)
    if state: kw['storage_state']=state
    c=b.new_context(**kw); pg=c.new_page(); pg.goto(URL); pg.wait_for_timeout(1500); return b,c,pg
def els(pg):
    return pg.evaluate(r"""()=>[...document.querySelectorAll('[data-act]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<844}).map(e=>e.dataset.act+'|'+(e.dataset.id||'')+'|'+(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/[\r\n]+/g,' / ').slice(0,45))""")
def show(pg,n=600):
    print('TEXT:',pg.inner_text('body')[:n].replace('\n',' | ')); print('ACT:',els(pg))
def snap(pg,n): pg.screenshot(path=n+'.png')
def ls(pg): return pg.evaluate("()=>({a:localStorage.getItem('bsa.proto.v1'),b:localStorage.getItem('bsa.ui.v2')})")
def ch6(pg):
    pg.click('[data-act=search]'); pg.fill('#sq','Ин 6'); pg.wait_for_timeout(400); pg.click('text=Перейти к главе'); pg.wait_for_timeout(1200)
