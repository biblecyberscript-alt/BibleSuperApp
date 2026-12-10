from h2 import *
def swipe(pg,dx,y=560,steps=10):
    pg.mouse.move(195,y); pg.mouse.down()
    for i in range(1,steps+1): pg.mouse.move(195+dx*i/steps,y+8*i/steps)
    pg.mouse.up()
def state(pg): return pg.inner_text('body')[:260].replace('\n',' | ')
with sync_playwright() as p:
    b,c,pg=start(p,'st_unlocked.json'); watch(pg,log)
    tap(pg,'[data-act=tab][data-id=home]',n,'Главная',wait=900)
    pg.evaluate(r"()=>{document.querySelector('[data-act=fmtlib][data-id=\"bsa.game\"]').scrollIntoView({block:'center'})}"); pg.wait_for_timeout(400)
    tap(pg,'[data-act=fmtlib][data-id="bsa.game"]',n,'Игры',wait=1000)
    tap(pg,'[data-act=fmtopen][data-id="bsa.game"]',n,'Заместитель Пилата',wait=900)
    pg.mouse.click(195,705.5); pg.wait_for_timeout(1200); n[0]+=1
    c.storage_state(path='st_game.json')
    # first card: intro; tap or swipe?
    for k in range(14):
        before=state(pg); t=time.time()
        # intro cards: try swipe right (accept) alternating
        swipe(pg, 220 if k%2==0 else -220); pg.wait_for_timeout(700); n[0]+=1
        after=state(pg); snap(pg,f'u{k}')
        print(f'[{n[0]}] swipe {"→" if k%2==0 else "←"} changed={before!=after} | {after[:170]}')
    print(log)
