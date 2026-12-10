p='work/shots_v3.py'; s=open(p,encoding='utf-8',newline='').read()
anchor=" 'dossierp':"
add=''' 'c2_hub_david_all': ON + "BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'person',params:{id:'person:david'}}]; BSA_UI.render();" + W.format(900),
 'c2_hub_jesus_all': ON + "BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'person',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(900),
 'c2_links_david': ON + "BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'plinks',params:{id:'person:david'}}]; BSA_UI.render();" + W.format(600),
 'c2_links_jesus_open': ON + "BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'plinks',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(300) + "document.querySelector('[data-act=lgopen][data-id=twelve]').click();" + W.format(600),
 'c2_links_sam': ON + "BSA_UI.goRead(4);" + W.format(200) + "BSA_UI.ui.stack=[{id:'plinks',params:{id:'person:samaritan-woman'}}]; BSA_UI.render();" + W.format(600),
 'c2_chron_jesus': ON + "BSA_UI.goRead(4);" + W.format(200) + "BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.ui.stack=[{id:'pchron',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(600),
 'c2_fam_jesus': ON + "BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(900),
 'c2_facts_jesus': ON + "BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'pfacts',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(600),
 'c2_light_hub': ON + "BSA_UI.ui.theme='light'; BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'person',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(900),
'''
assert anchor in s and 'c2_hub_david_all' not in s
s=s.replace(anchor, add+anchor,1); open(p,'w',encoding='utf-8',newline='').write(s); print('ok')
