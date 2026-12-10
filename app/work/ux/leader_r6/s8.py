from h import *
from s6 import open_meet
with sync_playwright() as p:
    b,c,pg=start(p,'st0.json')
    ch6(pg); open_meet(pg)
    t=pg.inner_text('body'); i=t.index('материал к встрече'); print(t[i-10:])
    pg.evaluate("()=>{document.querySelector('[data-act=mcopy]').scrollIntoView()}")
    # scroll the sheet's scroller
    pg.evaluate("()=>{const s=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+20&&getComputedStyle(e).overflowY=='auto'||getComputedStyle(e).overflowY=='scroll');window.__s=s.map(e=>e.className+':'+e.scrollHeight+'/'+e.clientHeight);}")
    print(pg.evaluate("()=>window.__s"))
