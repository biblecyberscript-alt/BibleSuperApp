from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=profile]',n,'Профиль',wait=800)
    pg.mouse.move(195,600); pg.mouse.wheel(0,900); pg.wait_for_timeout(500)
    tap(pg,'[data-act=showmode]',n,'Режим показа',wait=900)
    print(pg.evaluate(r"()=>[...document.querySelectorAll('.p-step')].map(e=>e.innerText.replace(/\n/g,' — '))"))
    for i in range(14):
        ok=tap(pg,'[data-act=step]',n,f'Далее {i}',txt='Далее',wait=100)
        if not ok: break
        pg.wait_for_timeout(1000); snap(pg,f'sm{i}')
        lab=pg.evaluate(r"()=>{const e=[...document.querySelectorAll('[data-act=step]')].find(x=>x.innerText.includes('Далее'));return e&&e.parentElement.innerText.replace(/\n/g,' ')}")
        print('  label:',lab)
    print(log)
