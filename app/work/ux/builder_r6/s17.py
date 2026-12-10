from lib import *
with sync_playwright() as p:
    b,c,pg=to_kv(p)
    print('start KVS', len(kvs(pg)))
    pg.locator('#sticky [data-act=marks2]').tap(); pg.wait_for_timeout(700); snap(pg,'17_marks_off')
    print('marks off: KVS', len(kvs(pg)), 'kv visible', pg.evaluate("()=>[...document.querySelectorAll('.v.kv')].map(e=>getComputedStyle(e).borderLeftWidth+'/'+e.getBoundingClientRect().height)"), tt(pg)[:150])
    print('label', pg.locator('#sticky [data-act=marks2]').get_attribute('aria-label'))
    show(pg,10)
    pg.locator('#sticky [data-act=marks2]').tap(); pg.wait_for_timeout(700); print('marks on again: KVS', len(kvs(pg)))
    # Layers: find
    print(pg.evaluate("()=>[...document.querySelectorAll('[data-act]')].map(e=>e.dataset.act+':'+e.dataset.id).filter((v,i,a)=>a.indexOf(v)==i).join(' ')"))
