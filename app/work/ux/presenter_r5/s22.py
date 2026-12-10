from h2 import *
def pill(pg):
    return pg.evaluate(r"()=>{const e=[...document.querySelectorAll('[data-act=step]')].find(x=>x.innerText.trim()=='Далее');return e&&e.parentElement.innerText.replace(/\n/g,' ')}")
def advance(pg,i):
    # try pill, else close top overlay, retry
    for attempt in range(10):
        if tap(pg,'[data-act=step]',n,f'Далее (шаг показа {i})',txt='Далее',wait=100): return True
        acts=[a for a in els(pg) if a.startswith(('close','sclose','back','onb','coach'))]
        print('   blocked; visible controls:',acts)
        for sel,lab in (('[data-act=onb][data-id=done]','онб Начать'),('[data-act=onb][data-id=next]','онб Дальше'),('[data-act=coach][data-id=skip]','coach skip'),('[data-act=sclose]','закрыть лист'),('[data-act=close]','закрыть'),('[data-act=back]','назад')):
            if tap(pg,sel,n,lab,wait=500): break
        else: return False
    return False
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=profile]',n,'Профиль',wait=800)
    pg.mouse.move(195,600); pg.mouse.wheel(0,900); pg.wait_for_timeout(500)
    tap(pg,'[data-act=showmode]',n,'Режим показа',wait=900)
    for i in range(30):
        pb=pill(pg)
        if not advance(pg,i): print('STUCK at',i,pb); break
        pg.wait_for_timeout(1000); snap(pg,f'sn{i}')
        print('  PILL',pill(pg),'| TEXT',pg.inner_text('body')[:70].replace('\n',' | '))
        if pill(pg) and '11/11' in pill(pg): break
    print(log)
