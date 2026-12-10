from h import *
from s6 import open_meet
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True)
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2,storage_state='st0.json',permissions=['clipboard-read','clipboard-write'])
    pg=c.new_page(); pg.goto(URL); pg.wait_for_timeout(1500)
    ch6(pg); open_meet(pg)
    pg.click('[data-act=mcopy]'); pg.wait_for_timeout(800); snap(pg,'h0')
    txt=pg.evaluate("()=>navigator.clipboard.readText()"); print('CLIP>>>'); print(txt); print('<<<',len(txt))
    open('clip.txt','w',encoding='utf-8').write(txt)
    print('toast:',pg.inner_text('body')[-200:].replace('\n',' | '))
    # share
    pg.evaluate("()=>{window.__sh=null;navigator.share=undefined}")
    pg.click('[data-act=mshare]'); pg.wait_for_timeout(800); snap(pg,'h1'); print('SHARE:',pg.inner_text('body')[-250:].replace('\n',' | '))
    print(pg.evaluate("()=>navigator.clipboard.readText()")==txt)
    # with navigator.share available
    pg.evaluate("()=>{window.__sh=null;navigator.share=(d)=>{window.__sh=d;return Promise.resolve()}}")
    pg.click('[data-act=mshare]'); pg.wait_for_timeout(800); print('SHAREDATA',pg.evaluate("()=>window.__sh"))
