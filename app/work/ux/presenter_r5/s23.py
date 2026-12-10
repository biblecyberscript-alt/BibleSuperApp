from h2 import *
def pill(pg):
    return pg.evaluate(r"()=>{const e=[...document.querySelectorAll('[data-act=step]')].find(x=>x.innerText.trim()=='Далее');return e&&e.parentElement.innerText.replace(/\n/g,' ')}")
# fast path to game: show mode with saved state? use localStorage flags by walking quickly
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=profile]',n,'Профиль',wait=800)
    pg.mouse.move(195,600); pg.mouse.wheel(0,900); pg.wait_for_timeout(500)
    tap(pg,'[data-act=showmode]',n,'Режим показа',wait=900)
    # open the 11th step directly via the list? try tapping pill list: look for p-step visible
    print('p-step visible:',pg.evaluate(r"()=>[...document.querySelectorAll('.p-step')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.top>0&&r.top<844}).length"))
    snap(pg,'n0')
    # long-press / tap pill label?
    tap(pg,'[data-act]',n,'метка пилюли',txt='Показ · начать',wait=700); snap(pg,'n1'); dump(pg)
    print(log)
