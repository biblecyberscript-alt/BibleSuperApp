import io
J='core/app-v3.js'; s=io.open(J,encoding='utf-8',newline='').read()
old="""(srcRefs(x.sources) ? ' · Источник: ' + esc(srcRefs(x.sources)) : '')"""
new="""(srcRefs((x.sources || []).filter(function (q) { return q.ref !== ref(x.ref); })) ? ' · Источник: ' + esc(srcRefs((x.sources || []).filter(function (q) { return q.ref !== ref(x.ref); }))) : '')"""
assert s.count(old)==1; io.open(J,'w',encoding='utf-8',newline='').write(s.replace(old,new))
