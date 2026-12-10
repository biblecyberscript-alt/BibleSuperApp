from h import *
exec(open('s6.py').read().split('with sync')[0].split('from h import *')[1])
with sync_playwright() as p:
    b,c,pg=start(p,'st.json')
    pg.click('[data-act=search]'); pg.fill('#sq','Ин 4:9'); pg.wait_for_timeout(500)
    pg.click('[data-act=goverse] >> nth=0'); pg.wait_for_timeout(1500); snap(pg,'i0')
    qs=pg.evaluate("()=>[...document.querySelectorAll('[data-act=g]')].map(e=>e.dataset.id)"); print('markers',qs)
    # all question markers in chapter
    pg.click('[data-act=g][data-id="q:4-9"]'); pg.wait_for_timeout(1000); snap(pg,'i1'); print(pg.inner_text('body')[-600:].replace('\n',' | '))
    print([a for a in els(pg) if not a.startswith(('toast','chtab','tab|','ent'))])
