from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log); go4(pg)
    pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=500}"); pg.wait_for_timeout(300)
    tap(pg,'[data-act=chtab][data-id=events]',n,'Вкладка События',wait=800)
    tap(pg,'[data-act=goverse]',n,'Событие: Беседа',txt='Беседа',wait=1000); snap(pg,'f0'); print('scroll',scr(pg)); print(pg.inner_text('body')[:200].replace('\n','|'))
    print('active tab',pg.evaluate("()=>[...document.querySelectorAll('[data-act=chtab]')].filter(e=>e.classList.contains('on')||e.getAttribute('aria-selected')=='true').map(e=>e.dataset.id)"))
    ok=tap(pg,'[data-act=chtab][data-id=ill]',n,'Вкладка Иллюстрации',wait=900); snap(pg,'f1')
    if not ok:
        print('swipe tabs'); box=pg.evaluate("()=>{const e=document.querySelector('[data-act=chtab][data-id=plan]');const r=e.getBoundingClientRect();return [r.left,r.top+20]}"); print(box)
    dump(pg); print(log)
