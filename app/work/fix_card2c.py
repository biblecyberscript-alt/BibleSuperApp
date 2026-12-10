p='core/app-v3.css'; s=open(p,encoding='utf-8',newline='').read()
a=".ptile .hd b{font:700 15px/1 var(--f);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
b=".ptile .hd b{font:700 15px/1.1 var(--f);overflow-wrap:anywhere}\n.ptile .hd{height:auto;min-height:28px}"
assert a in s; s=s.replace(a,b); open(p,'w',encoding='utf-8',newline='').write(s); print('ok')
