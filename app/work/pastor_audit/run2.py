import sys; sys.path.insert(0,'.')
from lib import *
S='shots/'
def dump(pg,sel='#app button, #app [data-act], #app a'):
    r=pg.evaluate("""(s)=>[...document.querySelectorAll(s)].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0}).map(e=>(e.dataset.act||e.tagName)+'|'+(e.dataset.id||'')+'|'+(e.getAttribute('aria-label')||e.textContent.trim().replace(/\s+/g,' ').slice(0,28))+'|'+e.className)""",sel)
    print('\n'.join(r[:70]))
def main():
  pass
if __name__=="__main__":
 with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True)
    pg=ctx.new_page()
    pg.goto(URL); pg.wait_for_timeout(2000)
    for i in range(4):
        pg.click('.onb button[data-id=next]'); pg.wait_for_timeout(500)
    dump(pg,'.onb button')
    pg.click('.onb button[data-id=done]'); pg.wait_for_timeout(1500)
    print('--after done'); dump(pg)
    b.close()
