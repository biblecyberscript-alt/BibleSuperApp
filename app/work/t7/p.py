p='formats/dossier/index.js'
s=open(p,encoding='utf-8').read()
a="['isaac', 'rebecca', 'Жена', 'spouse', 'Быт 24:67'],"
assert a in s
s=s.replace(a,a+" ['isaac', 'esau', 'Сын', 'child', 'Быт 25:25–28'],")
b="['bethuel', 'laban', 'Сын', 'child', 'Быт 28:5']]"
assert b in s
s=s.replace(b,"['bethuel', 'laban', 'Сын', 'child', 'Быт 28:5'], ['laban', 'leah', 'Дочь', 'child', 'Быт 29:16, 23'], ['laban', 'rachel', 'Дочь', 'child', 'Быт 29:16–18']]")
open(p,'w',encoding='utf-8').write(s)
