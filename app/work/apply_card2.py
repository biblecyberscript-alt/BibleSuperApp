import re
p='core/app-v3.js'; s=open(p,encoding='utf-8',newline='').read()
new=open('work/card2.js',encoding='utf-8',newline='').read()
new=new.replace("""s += '<i class="' + (i === ui.ch && !H.isRead(i) ? 'cur' : H.isRead(i) ? 'on' : i === ui.ch ? 'cur' : '') + '\"""","""s += '<i class="' + (i === ui.ch ? 'cur' : H.isRead(i) ? 'on' : '') + '\"""")
a=s.index('  function openPerson(id, verse) {'); b=s.index('  function openPlace(id, verse) {')
s=s[:a]+s[b:]
a=s.index('  function pagePerson(id) {'); b=s.index('  function pageDossier() {')
s=s[:a]+new+s[b:]
s=s.replace("function tagsHtml(tags, id) { if (!tags.length) return ''; var vis = tags.slice(0, 3)","function tagsHtml(tags, id, max) { if (!tags.length) return ''; var vis = tags.slice(0, max || 3)",1)
s=s.replace("      case 'person': return pagePerson(prm.id);\n","      case 'person': return pagePerson(prm.id);\n      case 'plinks': return pageLinks(prm.id);\n      case 'pchron': return pageChron(prm.id);\n      case 'pfacts': return pageFactsP(prm.id);\n      case 'pfamily': return pageFamily(prm.id);\n",1)
s=s.replace("      case 'famrow':","      case 'lgopen': var lh = (ui.stack[ui.stack.length - 1].params || {}).id; ui.lgOpen = { hero: lh, cat: ui.lgOpen && ui.lgOpen.hero === lh && ui.lgOpen.cat === id ? null : id }; render(); break;\n      case 'fcopen': var fh = (ui.stack[ui.stack.length - 1].params || {}).id; ui.fcOpen = { hero: fh, cat: ui.fcOpen && ui.fcOpen.hero === fh && ui.fcOpen.cat === id ? null : id }; render(); break;\n      case 'famrow':",1)
s=s.replace("say: 'Имена подчёркнуты. Нажимаем — и видим, кто это, с кем связан и что делал в этой главе.'","say: 'Имена подчёркнуты. Нажимаем — и видим, кто это: семья, библейские связи, хроника по прочитанному, без забегания вперёд.'",1)
open(p,'w',encoding='utf-8',newline='').write(s)
print('ok', s.count('function openPerson'), s.count('function pagePerson'), s.count("case 'plinks'"), s.count("case 'lgopen'"), s.count('Имена подчёркнуты'))
