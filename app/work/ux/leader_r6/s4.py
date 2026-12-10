from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'st0.json')
    ch6(pg); pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=0}"); pg.wait_for_timeout(500); snap(pg,'d0')
    print(pg.evaluate(r"""()=>[...document.querySelectorAll('button,[data-act]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.top>=0&&r.top<300&&r.bottom<844}).map(e=>e.dataset.act+'|'+e.dataset.id+'|'+(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,30)+'@'+Math.round(e.getBoundingClientRect().top))"""))
