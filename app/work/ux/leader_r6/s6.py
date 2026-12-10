from h import *
def open_meet(pg):
    pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=0}"); pg.wait_for_timeout(300)
    pg.click('[data-act=layers]'); pg.wait_for_timeout(600); pg.click('[data-act=meet]'); pg.wait_for_timeout(900)
if __name__=='__main__':
  with sync_playwright() as p:
    b,c,pg=start(p,'st0.json')
    ch6(pg); open_meet(pg); snap(pg,'f0')
    print(pg.inner_text('body')[-3500:].replace('\n',' | '))
    print(els(pg))
    print(pg.evaluate("()=>{const e=document.querySelector('[data-act=meet]');return 1}"))
    # sheet scroll
    pg.screenshot(path='f0full.png')
