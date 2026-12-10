from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'st.json')
    pg.click('[data-act=search]'); pg.wait_for_timeout(400)
    pg.fill('#sq','колодец'); pg.wait_for_timeout(500)
    pg.click('[data-act=goverse] >> nth=0'); pg.wait_for_timeout(1500)
    snap(pg,'c0'); show(pg,500)
    print('scroll',pg.evaluate("()=>document.getElementById('rscroll').scrollTop"))
    # chapter tabs
    for t in ['people','places','events','guide','chron']:
        try:
            pg.click(f'[data-act=chtab][data-id={t}]',timeout=1500); pg.wait_for_timeout(500); print('TAB',t); show(pg,500); snap(pg,'t_'+t)
            print('scroll',pg.evaluate("()=>document.getElementById('rscroll').scrollTop"))
        except Exception as e: print('no tab',t)
    print(pg.evaluate("()=>[...document.querySelectorAll('[data-act=chtab]')].map(e=>e.dataset.id+':'+e.innerText)"))
