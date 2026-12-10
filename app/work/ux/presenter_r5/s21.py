from h2 import *
def pill(pg):
    return pg.evaluate(r"()=>{const e=[...document.querySelectorAll('[data-act=step]')].find(x=>x.innerText.trim()=='Далее');return e&&[e.parentElement.innerText.replace(/\n/g,' '),(()=>{const r=e.getBoundingClientRect();return [r.left|0,r.top|0,r.width|0,r.height|0]})()]}")
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=profile]',n,'Профиль',wait=800)
    pg.mouse.move(195,600); pg.mouse.wheel(0,900); pg.wait_for_timeout(500)
    tap(pg,'[data-act=showmode]',n,'Режим показа',wait=900)
    for i in range(12):
        print('PILL',pill(pg))
        ok=tap(pg,'[data-act=step]',n,f'Далее {i}',txt='Далее',wait=100)
        if not ok:
            # blocking overlay? try onboarding / coach
            for sel,lab in (('[data-act=onb][data-id=next]','онб Дальше'),('[data-act=onb][data-id=done]','онб Начать'),('[data-act=coach][data-id=skip]','coach skip')):
                if tap(pg,sel,n,lab,wait=300): break
            else: print('stuck'); break
        pg.wait_for_timeout(900); snap(pg,f'sm{i}')
        print('  TEXT',pg.inner_text('body')[:110].replace('\n',' | '))
    print(log)
