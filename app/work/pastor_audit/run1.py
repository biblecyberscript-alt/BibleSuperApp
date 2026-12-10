import sys; sys.path.insert(0,'.')
from lib import *
S='shots/'
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome") if False else p.chromium.launch()
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True)
    pg=ctx.new_page(); logs=[]
    pg.on('console',lambda m: logs.append((m.type,m.text[:200])) if m.type in('error','warning') else None)
    pg.on('pageerror',lambda e: logs.append(('pageerror',str(e)[:200])))
    pg.goto(URL); pg.wait_for_timeout(2500)
    pg.screenshot(path=S+'01_onb1.png')
    print(pg.evaluate("document.querySelector('.stage')&&getComputedStyle(document.querySelector('#presenter')).display"))
    print(pg.evaluate("[...document.querySelectorAll('.onb button')].map(b=>b.className+':'+b.textContent.trim().slice(0,20))"))
    print(logs)
    b.close()
