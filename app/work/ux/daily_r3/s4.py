from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'state7.json')
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1500)
    print(pg.evaluate("()=>[...document.querySelectorAll('[aria-label^=\"Вопрос\"],[data-act=step],[data-act=demo]')].map(e=>e.outerHTML.slice(0,200))"))
    print(pg.evaluate("()=>[...document.querySelectorAll('[aria-label^=\"Вопрос\"]')].map(e=>e.getAttribute('aria-label')+' '+Math.round(e.getBoundingClientRect().top+scrollY))"))
