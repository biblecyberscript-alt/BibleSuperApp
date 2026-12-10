from h2 import *
import re
def swipe(pg,dx,y=560,steps=10):
    pg.mouse.move(195,y); pg.mouse.down()
    for i in range(1,steps+1): pg.mouse.move(195+dx*i/steps,y+8*i/steps)
    pg.mouse.up()
def body(pg): return pg.inner_text('body')
def turn(pg): 
    m=re.search(r'МЕСЯЦ (\d+) · (\d+)/(\d+)',body(pg)); return m and m.groups()
def open_game(pg):
    tap(pg,'[data-act=tab][data-id=home]',n,'Главная',wait=900)
    pg.evaluate(r"()=>{document.querySelector('[data-act=fmtlib][data-id=\"bsa.game\"]').scrollIntoView({block:'center'})}"); pg.wait_for_timeout(400)
    tap(pg,'[data-act=fmtlib][data-id="bsa.game"]',n,'Игры',wait=1000)
    tap(pg,'[data-act=fmtopen][data-id="bsa.game"]',n,'Заместитель Пилата',wait=900)
    pg.mouse.click(195,705.5); pg.wait_for_timeout(1200); n[0]+=1
if __name__=='__main__':
  with sync_playwright() as p:
    b,c,pg=start(p,'st_unlocked.json'); watch(pg,log)
    open_game(pg)
    for k in range(16):
        t0=turn(pg); txt=body(pg)
        if 'Отправить' in txt and 'Кого послать' in txt:
            tap(pg,'[data-act=spag]',n,'выбрать человека',nth=0,wait=300)
            ok=tap(pg,'[data-act]',n,'Отправить',txt='Отправить',wait=900)
            if not ok: print('   Отправить не нажимается; acts',[a for a in els(pg)][:15])
        else:
            swipe(pg,220 if k%2==0 else -220); pg.wait_for_timeout(750); n[0]+=1
        snap(pg,f'v{k}')
        print(f'  k={k} turn {t0}->{turn(pg)} | '+body(pg)[:220].replace('\n',' | '))
        if '/26' not in body(pg): print('left main screen'); break
    print(log)
