from s32 import *
def frames(pg,name,k=6,gap=120):
    for i in range(k): pg.screenshot(path=f'{name}_{i}.png'); pg.wait_for_timeout(gap)
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    go4(pg); pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=0}"); pg.wait_for_timeout(500)
    # pill next style
    t=time.time(); tap(pg,'[data-act=nextstyle]',n,'Стрелка › на пилюле',txt='Следующий',wait=10); frames(pg,'x1'); 
    print('style after',pg.inner_text('body')[:40].replace('\n','|'))
    # swipe cover
    pg.mouse.move(300,400); pg.mouse.down()
    for i in range(1,11): pg.mouse.move(300-24*i,400)
    pg.mouse.up(); n[0]+=1; print('[swipe cover]'); frames(pg,'x2'); print(pg.inner_text('body')[:40].replace('\n','|'))
    # tap on cover: fullscreen viewer
    tap(pg,'[data-act=viewer]',n,'Развернуть (viewer)',wait=800); snap(pg,'x3'); dump(pg)
    print(log)
