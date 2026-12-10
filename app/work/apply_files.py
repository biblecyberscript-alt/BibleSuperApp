import re,hashlib,os,json,shutil
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'  # корень app/
os.chdir(R)
rep=open('work/audit_files.md',encoding='utf8').read()
ids=re.search(r'Список 70[^\n]*\n\s*(.+)',rep).group(1).split()
assert len(ids)==70==len(set(ids)),len(ids)
for i in ids: assert os.path.exists('assets/chars/%s.webp'%i),i
groups={}
for f in sorted(os.listdir('assets/map/flat')):
    groups.setdefault(hashlib.sha256(open('assets/map/flat/'+f,'rb').read()).hexdigest(),[]).append(f)
dup={}
for g in groups.values():
    canon='place-jerusalem.webp' if 'place-jerusalem.webp' in g else g[0]
    for f in g:
        if f!=canon: dup['assets/map/flat/'+f]='assets/map/flat/'+canon
assert len(dup)==32,len(dup)
js=open('core/app-v3.js',encoding='utf8').read()
shutil.copy('core/app-v3.js','work/app-v3_before_files.js')
def sub(a,b):
    global js
    assert js.count(a)==1,(js.count(a),a)
    js=js.replace(a,b)
SIL='<svg class="silh" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="9" r="4.2"/><path d="M3.5 24a8.5 8.5 0 0 1 17 0z"/></svg>'
decl=("  var NOPORT = new Set(%s);\n  var FLATDUP = %s;\n  function fl(s) { return FLATDUP[s] || s; }\n  function noPort(id) { return NOPORT.has(String(id).split(':')[1]); }\n  var SILH = '%s';\n"%(json.dumps(ids),json.dumps(dup,indent=0),SIL))
sub("  function personBlock(id) { var r = H.zone('reader.entity', { entityId: id }).filter(function (f) { return (f.types || []).indexOf('person') >= 0; })[0]; return r ? r.block : null; }",
 decl+"  function personBlock(id) { var r = H.zone('reader.entity', { entityId: id }).filter(function (f) { return (f.types || []).indexOf('person') >= 0; })[0]; return r ? (noPort(id) && r.block.image ? Object.assign({}, r.block, { image: null }) : r.block) : null; }")
sub("    if (p && p.ring) bg += ';--ring:' + p.ring;\n","    if (p && p.ring) bg += ';--ring:' + p.ring;\n    src = fl(src);\n")
sub("    return '<span class=\"av ' + (cls || '') + '\" style=\"background:' + bg + '\">' + esc(initials(e.name)) + '</span>';",
 "    if (p && noPort(id)) return '<span class=\"av sil ' + (cls || '') + '\" style=\"background:' + bg + '\">' + SILH + '</span>';\n    return '<span class=\"av ' + (cls || '') + '\" style=\"background:' + bg + '\">' + esc(initials(e.name)) + '</span>';")
sub("(b.image ? bustImg(b.image, e.name, o.bw * st, o.bh * st, o.pad) : '') +","(b.image ? bustImg(b.image, e.name, o.bw * st, o.bh * st, o.pad) : noPort(id) ? '<div class=\"bwrap\"><span class=\"bsil\" style=\"right:' + o.pad + 'px;height:' + Math.round(o.bh * st) + 'px;width:' + Math.round(o.bh * st) + 'px\">' + SILH + '</span></div>' : '') +")
sub("src = b && (b.image || b.flat);","src = b && (b.image || fl(b.flat));")
sub("  function flatHead(src, color, chip, title, sub, live, backdrop, note) {\n","  function flatHead(src, color, chip, title, sub, live, backdrop, note) {\n    src = fl(src);\n")
open('core/app-v3.js','w',encoding='utf8').write(js)
css=open('core/app-v3.css',encoding='utf8').read()
shutil.copy('core/app-v3.css','work/app-v3_before_files.css')
css+="\n.silh{width:100%;height:100%;display:block}.av.sil{color:rgba(242,246,248,.38)}.av.sil .silh{width:80%;height:80%;margin-top:14%}.phead .bsil{position:absolute;bottom:0;color:rgba(242,246,248,.22)}.phead .bsil .silh{width:100%;height:100%}\n"
open('core/app-v3.css','w',encoding='utf8').write(css)
lst=['assets/chars/%s.webp'%i for i in ids]+sorted(dup)
open('work/files_to_remove.txt','w',encoding='utf8').write('\n'.join(lst)+'\n')
canons=set(dup.values())
assert not canons&set(lst)
js=open('core/app-v3.js',encoding='utf8').read()
body=js.replace(decl,'')
print('mentions outside decl:',[p for p in lst if p in body])
print(len(lst))
