from s32 import *
def ls(pg): return pg.evaluate("()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k).length}return o}")
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    go4(pg)
    tap(pg,'[data-act=tab][data-id=profile]',n,'Профиль',wait=800)
    tap(pg,'[data-act=aa]',n,'Текст и тема',wait=800); snap(pg,'y0'); dump(pg)
    print(pg.evaluate(r"()=>[...document.querySelectorAll('[data-act]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.top<844&&r.bottom>0}).map(e=>e.dataset.act+'|'+e.dataset.id+'|'+(e.innerText||e.getAttribute('aria-label')||'').slice(0,25))"))
    print(log)
