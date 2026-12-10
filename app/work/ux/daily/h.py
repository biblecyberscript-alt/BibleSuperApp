import sys, json, asyncio
from playwright.sync_api import sync_playwright
URL='http://localhost:8769/'
def start(p, state=None):
    b=p.chromium.launch(channel='chrome',headless=True)
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2)
    pg=c.new_page(); pg.goto(URL); pg.wait_for_timeout(1500)
    return b,c,pg
def els(pg):
    return pg.evaluate(r"""()=>[...document.querySelectorAll('[data-act]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<844}).map(e=>e.dataset.act+'|'+(e.dataset.id||'')+'|'+(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/[\r\n]+/g,' / ').slice(0,50))""")
def setup(p):
    b,c,pg=start(p)
    pg.click('text=Пропустить'); pg.wait_for_timeout(800)
    pg.evaluate("""()=>{const k='bsa.proto.v1';const s=JSON.parse(localStorage.getItem(k)||'{}');s.readChapters=Array.from({length:12},(_,i)=>'JHN.'+(i+1));s.onboarding=true;localStorage.setItem(k,JSON.stringify(s));
    const u=JSON.parse(localStorage.getItem('bsa.ui.v2')||'{}');u.onboarded=true;u.coached=true;u.bm={ch:13,v:1};u.ch=13;u.tab='home';localStorage.setItem('bsa.ui.v2',JSON.stringify(u));}""")
    pg.reload(); pg.wait_for_timeout(1500)
    return b,c,pg
def snap(pg,n): pg.screenshot(path=n+'.png')
def show(pg):
    print('TEXT:',pg.inner_text('body')[:700].replace('\n',' | ')); print('ACT:',els(pg))
N=[0]
def tap(pg,sel,label=''):
    pg.locator(sel).first.click(); N[0]+=1; pg.wait_for_timeout(900); print(f'[tap {N[0]}] {label or sel}')
def tapxy(pg,x,y,label=''):
    pg.mouse.click(x,y); N[0]+=1; pg.wait_for_timeout(900); print(f'[tap {N[0]}] {label} @({x},{y})')
def swipe_up_a_bit(pg):
    pg.mouse.move(200,600); pg.mouse.wheel(0,-120); N[0]+=1; pg.wait_for_timeout(700); print(f'[gesture {N[0]}] небольшой свайп вниз (вернуть меню)')
def gohome(pg):
    if not pg.locator('[data-act=tab][data-id=home]').first.is_visible() or pg.evaluate("!!document.querySelector('nav.hide,.nav.hide')"):
        swipe_up_a_bit(pg)
    tap(pg,'[data-act=tab][data-id=home]','Главная')
