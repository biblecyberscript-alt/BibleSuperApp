import sys; sys.path.insert(0,'.')
from lib import *
S='shots/'
def dump(pg,sel='#app button, #app [data-act], #app a',n=80):
    r=pg.evaluate("""(s)=>[...document.querySelectorAll(s)].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0}).map(e=>(e.dataset.act||e.tagName)+'|'+(e.dataset.id||'')+'|'+(e.getAttribute('aria-label')||e.textContent.trim().replace(/\s+/g,' ').slice(0,28))+'|'+e.className)""",sel)
    print('\n'.join(r[:n]))
def newpage(p,w=390,h=844,mobile=True):
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True,is_mobile=mobile)
    pg=ctx.new_page(); pg.logs=[]
    pg.on('console',lambda m: pg.logs.append((m.type,m.text[:200])) if m.type in('error','warning') else None)
    pg.on('pageerror',lambda e: pg.logs.append(('pageerror',str(e)[:200])))
    pg.on('requestfailed',lambda r: pg.logs.append(('reqfail',r.url[:120])))
    return b,pg
def prevch(pg):
    pg.evaluate("[...document.querySelectorAll('[data-act=read]')].filter(e=>/Предыд/.test(e.getAttribute('aria-label')||'')).find(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.top>0&&r.top<innerHeight}).click()")
def scroll_to(pg,sel,y=260,maxn=60):
    pg.mouse.move(200,500)
    for i in range(maxn):
        bb=pg.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}",sel)
        if bb is None: return None
        if 150<bb[1]<=y+60 and bb[1]>0: return bb
        pg.mouse.wheel(0,100 if bb[1]>y else -100); pg.wait_for_timeout(100)
    return bb
def start(p,w=390,h=844,mobile=True):
    b,pg=newpage(p,w,h,mobile)
    pg.goto(URL); pg.wait_for_timeout(2000)
    pg.click('.onb button[data-id=skip]'); pg.wait_for_timeout(800)
    return b,pg
