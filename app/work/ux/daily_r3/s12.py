from h import *
def bm(pg): return __import__('json').loads(ls(pg)['b'])['bm']
with sync_playwright() as p:
    b,c,pg=start(p,'state7.json')
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(2500); print('after continue',bm(pg))
    pg.click('[data-act=layers]'); pg.wait_for_timeout(700); print('sheet open',bm(pg))
    pg.click('[data-act=aa]'); pg.wait_for_timeout(700); print('aa',bm(pg))
    pg.click('[data-act=fs][data-id="20"]'); pg.wait_for_timeout(1500); print('fs20',bm(pg))
    pg.mouse.click(361,400); pg.wait_for_timeout(1500); print('closed',bm(pg)); snap(pg,'i0')
    print(pg.evaluate("()=>scrollY"))
    # now cold reopen with light, check first paint
    c.storage_state(path='st_light.json')
