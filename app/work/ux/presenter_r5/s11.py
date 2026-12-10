from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log); go4(pg)
    pg.evaluate("()=>{document.querySelector('.e.place[data-id=\"place:jacobs-well\"]').scrollIntoView({block:'center'})}"); pg.wait_for_timeout(400)
    sc0=pg.evaluate("()=>document.getElementById('rscroll').scrollTop")
    tap(pg,'.e.place[data-id="place:jacobs-well"]',n,'Место: колодезь',wait=800)
    tap(pg,'[data-act=page][data-id=map]',n,'На карте',wait=1500)
    tap(pg,'[data-act=back]',n,'Назад с карты',wait=900); snap(pg,'z0'); dump(pg)
    print('scroll before',sc0,'after',pg.evaluate("()=>document.getElementById('rscroll')&&document.getElementById('rscroll').scrollTop"))
    tap(pg,'[data-act=back]',n,'Назад2',wait=700); snap(pg,'z1'); dump(pg)
    print('scroll after',pg.evaluate("()=>document.getElementById('rscroll')&&document.getElementById('rscroll').scrollTop"))
    print(log)
