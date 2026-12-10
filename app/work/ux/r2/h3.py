from lib import *
with sync_playwright() as p:
    b,c,pg=setup_n(p,3,{'ch':4,'v':1})
    tap(pg,'[data-act=continue]','Продолжить')
    # scroll to 4:9
    sc=lambda: pg.evaluate("document.getElementById('rscroll').scrollTop")
    for i in range(30):
        pg.mouse.move(200,500); pg.mouse.wheel(0,300); pg.wait_for_timeout(300)
        r=pg.evaluate("(()=>{const v=document.querySelector('.v[data-vid=\"JHN.4.9\"]');return v?v.getBoundingClientRect().top:null})()")
        if r is not None and r<500: break
    y0=pg.evaluate("document.querySelector('.v[data-vid=\"JHN.4.9\"]').getBoundingClientRect().top"); print('4:9 top',y0)
    snap(pg,'h3_a')
    # 1: tap search in header (new)
    tap(pg,'[data-act=search]','Поиск из читалки')
    show(pg)
    pg.keyboard.type('самаря'); pg.wait_for_timeout(700)
    print('RES:',pg.inner_text('body')[:600].replace('\n',' | ')); snap(pg,'h3_s')
    print(els(pg))
    y=lambda: pg.evaluate("(()=>{const v=document.querySelector('.v[data-vid=\"JHN.4.9\"]');return v?Math.round(v.getBoundingClientRect().top):null})()")
    tap(pg,'[data-act=ent][data-id="place:samaria"]','Самария из поиска'); show(pg); snap(pg,'h3_c')
    tap(pg,'[data-act=sclose][aria-label=Закрыть]','Закрыть X'); 
    print('after close y',y(), 'search still open', 'Отмена' in pg.inner_text('body'))
    tap(pg,'[data-act=back]','Отмена'); print('after cancel y',y(), sc())
    # now ?/i at 4:9
    snap(pg,'h3_d')
    print([e for e in els(pg) if e.startswith(('ask','info','fact','q'))][:20]); 
    print([e for e in els(pg)][:40])
