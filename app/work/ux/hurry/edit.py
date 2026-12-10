s=open('full.py',encoding='utf-8').read()
a=s.index("        await pg.go_back()")
b=s.index("        # T2")
new='''        await pg.get_by_text('К плану').last.click(); await pg.wait_for_timeout(900)
        log('  tapped К плану ->',(await text(pg))[:600].replace('\n',' | '))
        await pg.screenshot(path='f_plan.png')
        log('  visible acts:',await pg.evaluate("[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent).map(e=>e.dataset.act+'/'+(e.dataset.id||'')+': '+e.innerText.trim().slice(0,30).replace(/\\n/g,' ')).slice(0,40).join(' | ')"))
        await pg.locator('[data-act=tab][data-id=bible]').click(); await pg.wait_for_timeout(900)
        log('  tapped Библия tab -> top',await top(pg),(await text(pg))[:20].replace('\n',' '))
        log('  read',await pg.evaluate("JSON.parse(localStorage.getItem('bsa.proto.v1')).readChapters"))
'''
s=s[:a]+new+s[b:]
open('full.py','w',encoding='utf-8').write(s)
