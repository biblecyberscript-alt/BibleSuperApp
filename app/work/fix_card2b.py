p='core/app-v3.js'; s=open(p,encoding='utf-8',newline='').read()
a="""'Семья', '', fam.length || '') + '<span class="stk">' + stackAv(fam, 3) + '</span></button>']);"""
b="""'Семья', '', fam.length || '') + (fam.length ? '<span class="stk">' + stackAv(fam, 3) + '</span>' : '<span class="evl">Родословное древо</span>') + '</button>']);"""
assert a in s; s=s.replace(a,b)
a="""hd(lnkIco('#8FD3A8'), one ? 'Связи' : 'Библейские связи', '', L.vis.length)"""
b="""hd(lnkIco('#8FD3A8'), one ? 'Связи' : 'Библейские связи', '', '')"""
assert a in s; s=s.replace(a,b)
open(p,'w',encoding='utf-8',newline='').write(s); print('ok')
