import json
L=open('/tmp/gen/page.bak6.html').read().split('\n')
css=open('/tmp/gen/m2.css').read().rstrip('\n').split('\n')
s='\n'.join(L[:63]+css+L[205:])
i=s.index('<section class="mission" id="mission">'); j=s.index('</section>',i)+len('</section>')
s=s[:i]+open('/tmp/gen/m2.html').read().rstrip('\n')+s[j:]
i=s.index("    // ---- 02 · миссия: телефон-хаб"); j=s.index("    addEventListener('resize', fit); fit(); setTimeout(fit, 300);")
js=open('/tmp/gen/m2.js').read().replace('%SOON%',json.dumps(json.load(open('/tmp/gen/soon2.json')),ensure_ascii=False))
s=s[:i]+js+s[j:]
# 03 · проблема → решение и неоновая линия
PR=open('/tmp/gen/pr.html').read().rstrip('\n')
i=s.index('<section class="partner" id="partner">'); s=s[:i]+PR+'\n\n'+open('/tmp/gen/hw.html').read().rstrip('\n')+'\n\n'+open('/tmp/gen/hc.html').read().rstrip('\n')+'\n\n'+s[i:]
i=s.index('<section class="hero" id="top">'); s=s[:i]+'<svg class="guide" id="guide" aria-hidden="true"></svg>\n'+s[i:]
i=s.index('</style>'); s=s[:i]+open('/tmp/gen/pr.css').read()+open('/tmp/gen/hw.css').read()+open('/tmp/gen/hc.css').read()+s[i:]
i=s.rindex("    addEventListener('resize', fit); fit(); setTimeout(fit, 300);"); s=s[:i]+open('/tmp/gen/pr.js').read()+open('/tmp/gen/hw.js').read()+open('/tmp/gen/hc.js').read()+s[i:]
s=s.replace('<a href="#mission">Миссия</a><a href="#formats">Форматы</a>','<a href="#mission">Миссия</a><a href="#problem">Решения</a><a href="#how">Как работает</a><a href="#formats">Форматы</a>')
open('/tmp/gen/page.html','w').write(s)
