from s32 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_unlocked.json'); watch(pg,log)
    open_game(pg)
    for k in range(3): swipe(pg,220 if k%2==0 else -220); pg.wait_for_timeout(700); n[0]+=1
    print('in game',turn(pg))
    tap(pg,'[data-act=spmenu][data-id=pause]',n,'× в игре',wait=900); snap(pg,'w0'); dump(pg)
    tap(pg,'[data-act=spmenu][data-id=exit]',n,'Выйти из игры',wait=900); snap(pg,'w1'); dump(pg)
    tap(pg,'[data-act=back]',n,'Назад',wait=900); snap(pg,'w2'); dump(pg)
    tap(pg,'[data-act=tab][data-id=bible]',n,'Библия',wait=1000); snap(pg,'w3'); print(body(pg)[:150].replace('\n',' | '))
    print(log)
