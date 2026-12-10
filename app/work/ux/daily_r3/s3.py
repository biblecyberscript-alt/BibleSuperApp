from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'state7.json')
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1500)
    allacts=pg.evaluate("()=>[...new Set([...document.querySelectorAll('[data-act]')].map(e=>e.dataset.act))]")
    print(allacts)
    print(pg.evaluate("()=>[...document.querySelectorAll('[data-act=q],[data-act=ask],[data-act=quest],[data-act=info]')].map(e=>e.outerHTML.slice(0,150))"))
    print(pg.evaluate("()=>[...document.querySelectorAll('[aria-label]')].map(e=>e.getAttribute('aria-label')).filter(x=>/\?|вопрос|Вопрос/.test(x)).slice(0,10)"))
    # tap the plank
    pg.mouse.move(200,500); pg.mouse.wheel(0,200); pg.wait_for_timeout(600)
    snap(pg,'b0')
    print(els(pg))
