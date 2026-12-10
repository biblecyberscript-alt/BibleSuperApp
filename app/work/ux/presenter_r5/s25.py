from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_unlocked.json'); watch(pg,log)
    print(pg.inner_text('body')[:100].replace('\n',' | '))
    tap(pg,'[data-act=tab][data-id=home]',n,'Главная',wait=900); snap(pg,'p0'); dump(pg)
    print(pg.evaluate(r"()=>[...document.querySelectorAll('[data-act=fmtlib]')].map(e=>{const r=e.getBoundingClientRect();return e.dataset.id+' '+(r.left|0)+','+(r.top|0)})"))
    print(log)
