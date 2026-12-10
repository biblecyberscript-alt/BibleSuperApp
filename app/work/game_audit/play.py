# py -3.11 work/game_audit/play.py <seed> <cards:random|yes|no> <ledger:all|none|one> <outdir>
import sys, asyncio, pathlib, json
from playwright.async_api import async_playwright
seed = int(sys.argv[1]); cs = sys.argv[2]; ls = sys.argv[3]; OUT = pathlib.Path(__file__).resolve().parent / sys.argv[4]; OUT.mkdir(exist_ok=True)
JS = """(()=>{var p=BSA.zone('pages',{chapterId:'JHN.18'}).filter(x=>x.formatId==='bsa.game')[0];var g=p.sections[0],s=g.screen;
 var h=document.querySelector('.hint.b'),d=document.querySelector('.sp-desk'),c=document.querySelector('#spcard'),wb=document.querySelector('#spwb');
 var ov=[];function r(e){return e&&e.getBoundingClientRect()}
 var hr=r(h),dr=r(d),cr=r(c);
 if(hr&&dr&&hr.bottom>dr.top+1)ov.push('hint-over-desk '+Math.round(hr.bottom-dr.top)+'px');
 if(hr&&cr&&hr.top<cr.bottom-1)ov.push('hint-in-card');
 document.querySelectorAll('.sp-card *, .sp-win *, .sp-scroll *').forEach(function(e){if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='visible'&&e.clientWidth>0)ov.push('clipX '+e.className)});
 var win=document.querySelector('.sp-win .wb, #spwb');if(win&&win.scrollHeight>win.clientHeight+4)ov.push('scroll-in-window '+(win.scrollHeight-win.clientHeight));
 if(cr)document.querySelectorAll('#spcard *').forEach(function(e){var q=e.getBoundingClientRect();if(q.width&&(q.left<cr.left-2||q.right>cr.right+2||q.top<cr.top-2||q.bottom>cr.bottom+2))ov.push('out-of-card '+e.className)});
 var w2=document.querySelector('.sp-win');if(w2){var wr=w2.getBoundingClientRect();if(wr.top<(document.querySelector('.sp-rule')||{getBoundingClientRect:()=>({bottom:0})}).getBoundingClientRect().bottom-1)ov.push('win-over-hud')}
 return {s:s,hud:g.hud,desk:g.table.desk,wallet:g.hud.purse,ov:ov,dos:g.dossier.length,fin:g.finished}})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': int(__import__('os').environ.get('VW',390)), 'height': int(__import__('os').environ.get('VH',844))}, device_scale_factor=2)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('response', lambda rs: rs.status >= 400 and errs.append('404 ' + rs.url)); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(800)
        await pg.evaluate("localStorage.clear(); BSA.demo.enableAll(); BSA.demo.readAll(); BSA.storage.set('bsa.game','JHN.18',[{t:'seed',seed:%d}]); BSA_UI.ui.onboarded=true; var o=document.querySelector('.onb'); if(o)o.remove(); BSA_UI.ui.stack=[{id:'game',params:{}}]; BSA_UI.render();" % seed)
        await pg.wait_for_timeout(500)
        seen = {}; trace = []; r = seed * 31 + 5; ovl = []; roms = []
        for n in range(600):
            info = await pg.evaluate(JS); s = info['s']
            k = s['kind'] + ':' + str(s.get('tone')) + ':' + str(s.get('hand')) + ':' + info['desk']
            trace.append({'n': n, 'kind': s['kind'], 'id': s.get('id'), 'tone': s.get('tone'), 'who': (s.get('who') or {}).get('label'), 'portrait': (s.get('who') or {}).get('portrait'), 'text': s.get('text') or s.get('lines'), 'wallet': info['wallet'], 'ov': info['ov'], 'hud': info['hud']['postLabel'] + ' ' + str(info['hud']['turn']) + '/' + str(info['hud']['turns'])})
            if info['ov']: ovl.append((n, s['kind'], s.get('id'), info['ov']))
            if s.get('id') in __import__('os').environ.get('SHOT','').split(','): await pg.wait_for_timeout(300); await pg.screenshot(path=str(OUT / ('id_%s.png' % s['id'])))
            if k not in seen:
                seen[k] = 1; await pg.wait_for_timeout(350); await pg.screenshot(path=str(OUT / ('%03d_%s.png' % (n, k.replace(':', '_')))))
            r = (r * 16807) % 2147483647; side = 'left' if (r >> 7) % 2 else 'right'
            if cs == 'yes': side = 'right'
            if cs == 'no': side = 'left'
            inp = s['input']
            if inp == 'finale':
                await pg.wait_for_timeout(400); await pg.screenshot(path=str(OUT / 'zz_finale.png')); break
            if inp in ('swipe', 'tap'):
                box = await pg.locator('#spcard').bounding_box(); x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
                await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + (-160 if side == 'left' else 160), y + 10, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(450)
            elif inp == 'ledger':
                roms.append({'month': s['home'], 'budget': s['budget'], 'purse': s['purse'], 'rome': s.get('rome'), 'items': [(i['id'], i['amount']) for i in s['items']], 'salary': s['salary']})
                await pg.wait_for_timeout(300); await pg.screenshot(path=str(OUT / ('ledger%d.png' % s['home'])))
                if ls == 'all':
                    for i in s['items']:
                        if i['amount'] <= s['budget']: await pg.evaluate("document.querySelector('[data-act=spled][data-id=%s]').click()" % i['id'])
                    await pg.evaluate("document.querySelector('[data-act=spgo]').click()")
                elif ls == 'one':
                    await pg.evaluate("document.querySelector('[data-act=spled]').click()"); await pg.evaluate("document.querySelector('[data-act=spgo]').click()")
                else:
                    await pg.evaluate("BSA.command('bsa.game','act',{chapterId:'JHN.18',action:{t:'ledger',checked:[]}}); BSA_UI.render()")
                await pg.wait_for_timeout(300)
        fin = (await pg.evaluate(JS))
        (OUT / 'trace.json').write_text(json.dumps({'trace': trace, 'ledgers': roms, 'errs': errs, 'overlaps': ovl, 'final': fin['s'], 'steps': n}, ensure_ascii=False, indent=1), encoding='utf8')
        print(sys.argv[4], 'steps', n, 'kinds', len(seen), 'errors', errs[:5], 'overlaps', ovl[:6], 'final wallet', fin['wallet'], 'rome', [(x['month'], x['purse']) for x in roms]); await b.close()
asyncio.run(main())
