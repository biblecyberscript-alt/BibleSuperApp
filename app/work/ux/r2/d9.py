from lib import *
bm=lambda pg: pg.evaluate("JSON.parse(localStorage.getItem('bsa.ui.v2')).bm")
nm=lambda pg: pg.evaluate("[document.querySelectorAll('#rscroll [data-act=ent]').length,document.querySelectorAll('#rscroll [data-act=g]').length]")
with sync_playwright() as p:
    b,c,pg=setup_n(p,12,{'ch':13,'v':14})
    tap(pg,'[data-act=continue] >> visible=true','Продолжить'); pg.wait_for_timeout(1200)
    print('marks on (ent,g):',nm(pg))
    tap(pg,'[data-act=marks2] >> visible=true','глаз выкл'); print('off',nm(pg), pg.evaluate("document.getElementById('rscroll').scrollTop")); snap(pg,'d9_off')
    print('toast?',pg.evaluate("[...document.querySelectorAll('.toast,[role=status]')].map(e=>e.innerText)"))
    tap(pg,'[data-act=marks2] >> visible=true','глаз вкл'); print('on',nm(pg), pg.evaluate("document.getElementById('rscroll').scrollTop"))
    print('toast?',pg.evaluate("[...document.querySelectorAll('.toast,[role=status]')].map(e=>e.innerText)"))
    # Вифания
    tap(pg,'[data-act=search] >> nth=0','x') if False else None
    xy=pg.evaluate("(()=>{const e=[...document.querySelectorAll('[data-act=search]')].find(e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().top>=0&&e.getBoundingClientRect().top<200);if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    print('search btn',xy)
    if xy: tapxy(pg,xy[0],xy[1],'Поиск')
    pg.keyboard.type('Вифания'); pg.wait_for_timeout(700)
    print(pg.inner_text('body')[:500].replace('\n',' | ')); snap(pg,'d9_s')
    print([e for e in els(pg) if e.startswith(('ent','goverse','page'))])
    tap(pg,'[data-act=goverse][data-id="JHN.11.1"]','событие Воскрешение Лазаря'); pg.wait_for_timeout(700); print('bm after event',bm(pg), pg.inner_text('body')[:40].replace('\n',' | ')); 
    snap(pg,'d9_ev'); print(pg.inner_text('body')[-200:].replace('\n',' | '))
    # reading a bit in ch11
    for i in range(2): pg.mouse.move(200,500); pg.mouse.wheel(0,300); pg.wait_for_timeout(1200)
    print('bm after reading ch11',bm(pg))
    # library
    xy=pg.evaluate("(()=>{const e=[...document.querySelectorAll('[data-act=chpick]')].find(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.top>=0&&r.top<200});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,e.getAttribute('aria-label')]})()")
    print(xy); tapxy(pg,xy[0],xy[1],'библиотека (книга)'); print(pg.inner_text('body')[:700].replace('\n',' | ')); snap(pg,'d9_lib')
    print(els(pg)[:30])
    pg.locator('[data-act=read][data-id="15"] >> visible=true').scroll_into_view_if_needed() if False else None
    print(pg.evaluate("[...document.querySelectorAll('[data-act=read]')].filter(e=>/^15/.test(e.innerText)).map(e=>[e.dataset.id,Math.round(e.getBoundingClientRect().top),e.innerText.replace(/ /g,'/')])"))
    snap(pg,'d9_lib2')
    pg.mouse.move(200,500); pg.mouse.wheel(0,400); pg.wait_for_timeout(600)
    xy=pg.evaluate("(()=>{const e=[...document.querySelectorAll('[data-act=read]')].find(e=>/^15/.test(e.innerText));const r=e.getBoundingClientRect();return [r.left+60,r.top+r.height/2]})()"); print(xy)
    snap(pg,'d9_lib3'); tapxy(pg,xy[0],xy[1],'глава 15')
    print(pg.inner_text('body')[:60].replace('\n',' | '), bm(pg)); snap(pg,'d9_ch15')
    for i in range(2): pg.mouse.move(200,500); pg.mouse.wheel(0,300); pg.wait_for_timeout(1300)
    print('bm after reading ch15',bm(pg))
    print('scrollTop',pg.evaluate("document.getElementById('rscroll').scrollTop"))
    for i in range(6): pg.mouse.move(200,500); pg.mouse.wheel(0,400); pg.wait_for_timeout(800)
    pg.wait_for_timeout(2500)
    print('scrollTop',pg.evaluate("document.getElementById('rscroll').scrollTop"),'bm',bm(pg), pg.inner_text('body')[-200:].replace('\n',' | '))
    gohome(pg); print(pg.inner_text('body')[:250].replace('\n',' | '))
    print(pg.evaluate("JSON.parse(localStorage.getItem('bsa.proto.v1')).readChapters"))
