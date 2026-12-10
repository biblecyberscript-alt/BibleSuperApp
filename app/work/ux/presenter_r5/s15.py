from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log); go4(pg)
    tap(pg,'[data-act=tab][data-id=workshop]',n,'Мастерская',wait=900); snap(pg,'h0'); dump(pg)
    print(pg.evaluate("()=>[...document.querySelectorAll('[data-act]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.top<844&&r.bottom>0}).map(e=>e.dataset.act+'|'+e.dataset.id+'|'+(e.getAttribute('role')||'')+'|'+(e.getAttribute('aria-pressed')||e.getAttribute('aria-checked')||'')+'|'+(e.innerText||e.getAttribute('aria-label')||'').slice(0,30).replace(/\n/g,' '))"))
    print(log)
