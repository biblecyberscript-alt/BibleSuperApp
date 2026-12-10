from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'state7.json')
    pg.click('[data-act=open]'); pg.wait_for_timeout(1500)
    n=0
    while n<12:
        y=pg.evaluate("()=>{const e=document.querySelector('[aria-label=\"Вопрос к стиху 9\"]');const r=e.getBoundingClientRect();return r.top}")
        if 150<y<600: break
        pg.mouse.move(200,500); pg.mouse.wheel(0,300); pg.wait_for_timeout(500); n+=1
    print('swipes',n,y); snap(pg,'d0')
    pg.click('[aria-label="Вопрос к стиху 9"]'); pg.wait_for_timeout(1200); snap(pg,'d1'); show(pg,600)
    print(pg.evaluate("()=>[...document.querySelectorAll('input,textarea,button')].filter(e=>e.getBoundingClientRect().height>0).map(e=>e.tagName+'|'+(e.dataset.act||'')+'|'+(e.dataset.id||'')+'|'+(e.innerText||e.placeholder||'').slice(0,40))"))
