from h2 import *
exec(open('s8.py').read().split('with sync')[0].split('from h2 import *')[1])
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log); go4(pg)
    pg.evaluate("()=>{document.querySelector('.e.place[data-id=\"place:jacobs-well\"]').scrollIntoView({block:'center'})}"); pg.wait_for_timeout(400)
    tap(pg,'.e.place[data-id="place:jacobs-well"]',n,'Место: колодезь',wait=800); snap(pg,'x0'); dump(pg)
    for a in els(pg)[:14]: pass
    # find a map link
    print([a for a in els(pg) if 'map' in a.lower() or 'карт' in a.lower() or 'pill' in a])
    c.storage_state(path='st_x0.json'); print(log)
