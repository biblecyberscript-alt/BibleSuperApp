from s36 import summ, uistate
from s32 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_used2.json'); watch(pg,log)
    print('loaded',body(pg)[:30].replace('\n','|'), summ(pg)['ui'])
    tap(pg,'[data-act=tab][data-id=profile]',n,'Профиль',wait=800)
    pg.mouse.move(195,600); pg.mouse.wheel(0,1500); pg.wait_for_timeout(500)
    tap(pg,'[data-act=showmode]',n,'Режим показа ВКЛ',wait=600); snap(pg,'rs0')
    ok=tap(pg,'[data-act=demo][data-id=reset]',n,'Начать заново (при показе)',wait=600)
    print('reset tappable while show on:',ok)
    pos=pg.evaluate(r"()=>{const e=document.querySelector('[data-act=demo][data-id=reset]');const r=e.getBoundingClientRect();const p=document.querySelector('.pstrip').getBoundingClientRect();return [r.top|0,r.bottom|0,p.top|0,p.bottom|0]}"); print('reset btn top/bottom vs pill top/bottom',pos)
    # turn show off, then reset
    tap(pg,'[data-act=showmode]',n,'Режим показа ВЫКЛ',wait=500)
    t=time.time(); ok=tap(pg,'[data-act=demo][data-id=reset]',n,'Начать заново',wait=1500); print('reset tapped',ok)
    snap(pg,'rs1'); print('AFTER',body(pg)[:120].replace('\n',' | ')); print(summ(pg))
    print('pill',pg.evaluate("()=>!!document.querySelector('.pstrip')"))
    # after reset: skip onboarding and look at reader
    print([a for a in els(pg) if a.startswith('onb')])
    print(log)
    print('formats line',[l for l in body(pg).split('\n') if 'ИЗ 19' in l or 'из 19' in l])
    print('theme attr',pg.evaluate("()=>[document.querySelector('.app').dataset.theme,getComputedStyle(document.body).backgroundColor,document.documentElement.style.fontSize]"))
    print('proto',pg.evaluate("()=>{const o=JSON.parse(localStorage.getItem('bsa.proto.v1'));return JSON.stringify({f:o.formats,s:o.settings,t:o.theme,r:(o.readChapters||[]).length})}")[:600])
    print('ui',pg.evaluate("()=>localStorage.getItem('bsa.ui.v2')"), 'rq', pg.evaluate("()=>localStorage.getItem('bsa.rq')"))
    tap(pg,'[data-act=onb][data-id=skip]',n,'Пропустить онб',wait=700); tap(pg,'[data-act=coach][data-id=skip]',n,'Пропустить тур',wait=600)
    snap(pg,'rs2'); print('theme',pg.evaluate("()=>[document.querySelector('.app').dataset.theme,getComputedStyle(document.querySelector('.app')).backgroundColor]"))
    tap(pg,'[data-act=tab][data-id=workshop]',n,'Мастерская',wait=700); print(body(pg)[:260].replace('\n',' | ')); snap(pg,'rs3')
    tap(pg,'[data-act=tab][data-id=bible]',n,'Библия',wait=900); snap(pg,'rs4'); print(body(pg)[:100].replace('\n',' | '))
