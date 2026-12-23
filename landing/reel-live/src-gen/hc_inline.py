import base64,re,json
D='/home/user/biblesuperapp/landing/reel-live/dist/'
s=open(D+'index.html').read()
u=lambda n:'data:image/webp;base64,'+base64.b64encode(open(D+'img/hc/'+n+'.webp','rb').read()).decode()
s,c=re.subn(r'url\(img/hc/([A-Za-z0-9]+)\.webp\)',lambda m:'url('+u(m.group(1))+')',s); print('css',c)
H={k:u(k) for k in ['cardS1','cardS2','cardR1','cardR2','tbRS','tbSS','tbRA','tbSA']}
rep=[("'url(img/hc/card' + n + '1.webp)'","'url(' + HCARD['card' + n + '1'] + ')'"),("'url(img/hc/card' + n + '2.webp)'","'url(' + HCARD['card' + n + '2'] + ')'"),("'url(img/hc/' + img + '.webp)'","'url(' + HCARD[img] + ')'")]
for a,b in rep: assert s.count(a)==1,a; s=s.replace(a,b)
m='/* ---- 04Б · карусель'; assert s.count(m)==1
s=s.replace(m,'var HCARD = '+json.dumps(H)+';\n    '+m)
assert 'img/hc/' not in re.sub(r'scr\.webp \(сетка','',s).replace('// кадры в img/hc/',''), [x for x in re.findall(r'img/hc/\S{0,30}',s)]
open('/home/user/p9/index.html','w').write(s); print(len(s)//1024,'KB')
