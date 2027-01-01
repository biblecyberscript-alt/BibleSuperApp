# Скриншоты интерфейса v3 в размере телефона: py -3.11 work/shots_v3.py [шаги...]  (сервер bsa-app на 8769)
import sys, pathlib, asyncio
OUT = pathlib.Path(__file__).resolve().parent / 'shots_v3'
import os
URL = os.environ.get('BSA_URL', 'http://localhost:8769/')
W = "await new Promise(r=>setTimeout(r,{}));"
ON = "BSA_UI.ui.onboarded=true;"
def rd(ch=4, extra=''):
    return ON + f"BSA_UI.goRead({ch});" + W.format(300) + extra
def MR(chs): return ''.join("BSA.progress.markRead('JHN.%d');" % c for c in chs)
STEPS = {
 # встреча: два экрана (форматы → нажатие на текст), два нажатия — и в читалке
 'onb1': W.format(3000),
 'onb2': "document.querySelector('.ob-go').click();" + W.format(1700),
 'onb3': "document.querySelector('.ob-go').click();" + W.format(200) + "document.querySelector('.ob-w.pl').click();" + W.format(500),
 'onb4': "document.querySelector('[data-act=onbsel][data-id=\"bsa.dossier\"]').click();" + W.format(600),
 'onb5': "document.querySelector('.ob-go').click();" + W.format(200) + "document.querySelector('.ob-go').click();" + W.format(700) + "if (document.querySelector('.onb') || !document.getElementById('rscroll')) throw new Error('встреча не закрылась');",
 'home': ON + "BSA_UI.ui.tab='home'; BSA_UI.render();",
 'reader': rd(),
 'cov3': rd(3), 'cov17': rd(17), 'cov19': rd(19),
 'door2': rd(2, "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('door').offsetTop-120;" + W.format(500)),
 'door18': rd(18, "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('door').offsetTop-120;" + W.format(500)),
 'reader_text': rd(4, "document.getElementById('rscroll').scrollTop=700;" + W.format(300)),
 'tab_people': rd(4, "document.querySelector('[data-act=chtab][data-id=people]').click();" + W.format(200)),
 'tab_places': rd(4, "document.querySelector('[data-act=chtab][data-id=places]').click();" + W.format(200)),
 'person': rd(4, "BSA_UI.openPerson('person:samaritan-woman','JHN.4.9');" + W.format(600)),
 'person_jesus': rd(4, "BSA_UI.openPerson('person:jesus-christ','JHN.4.10');" + W.format(600)),
 'person_peter': rd(4, "BSA_UI.openPerson('person:peter');" + W.format(600)),
 'person_moses': rd(4, "BSA_UI.openPerson('person:moses');" + W.format(600)),
 'person_caiaphas': rd(4, "BSA_UI.openPerson('person:caiaphas');" + W.format(600)),
 'person_nicodemus': rd(4, "BSA_UI.openPerson('person:nicodemus');" + W.format(600)),
    'person_links': ON + "BSA.demo.readAll(); BSA_UI.openPerson('person:jesus-christ');" + W.format(500) + "document.querySelector('[data-id=plinks]').click();" + W.format(700) + "document.querySelector('.lg.lgsp').click();" + W.format(500),
 'person_mary-mother-jesus': rd(4, "BSA_UI.openPerson('person:mary-mother-jesus');" + W.format(600)),
 'person_john-baptist': rd(4, "BSA_UI.openPerson('person:john-baptist');" + W.format(600)),
 'place_facts': rd(4, "BSA_UI.openAsk('jacobs-well','JHN.4.6');" + W.format(300) + "document.querySelector('[data-act=askgo]').click();" + W.format(200) + "document.querySelector('[data-act=askdone]').click();" + W.format(400) + "document.querySelector('.e.place[data-id=\"place:sychar\"]').click();" + W.format(700)),
 'place': rd(4, "document.querySelector('.e.place').click();" + W.format(600)),
 'route': rd(4, "document.querySelector('.gm.route').click();" + W.format(600)),
 'question': rd(4, "BSA_UI.openAsk('samaritan-water','JHN.4.9');" + W.format(700)),
 'answer': rd(4, "BSA_UI.openAsk('samaritan-water','JHN.4.9');" + W.format(300) + "document.querySelector('[data-act=askgo]').click();" + W.format(700)),
 'src_place': ON + "BSA.demo.readAll(); BSA_UI.openPlace('place:jerusalem');" + W.format(500) + "[...document.querySelectorAll('.srcb')].find(e => /Лк|Luke/.test(e.textContent)).click();" + W.format(900) + "document.querySelector('.srcl .srct p').tagName; document.querySelector('[data-act=srcfull]').click(); document.querySelector('.srcl .on').tagName;",
 'src_jump': rd(4, "document.querySelectorAll('#rscroll .gm.g[data-g=f]')[0].click();" + W.format(700) + "[...document.querySelectorAll('.srcb')].find(e => /^(Ин|John)/.test(e.textContent)).click();" + W.format(500) + "document.querySelector('[data-act=srcread]').click();" + W.format(700) + "if (document.querySelector('.srcl')) throw new Error('шторка источника не закрылась');"),
 'sources': rd(4, "BSA_UI.openAsk('samaritan-water','JHN.4.9');" + W.format(300) + "document.querySelector('[data-act=askgo]').click();" + W.format(200) + "document.querySelector('.srcb.x, .srcb').click();" + W.format(700)),
 'source': rd(4, "BSA_UI.openAsk('samaritan-water','JHN.4.9');" + W.format(300) + "document.querySelector('[data-act=askgo]').click();" + W.format(200) + "document.querySelector('.srcb').click();" + W.format(500) + "document.querySelector('.srcl .srct p, .srcl [data-act=srcread]').tagName;" + W.format(700)),
 'ach': rd(4, "BSA_UI.openAsk('jacobs-well','JHN.4.6');" + W.format(300) + "document.querySelector('[data-act=askgo]').click();" + W.format(200) + "document.querySelector('[data-act=askdone]').click();" + W.format(900)),
 'end': rd(4, "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-200;" + W.format(500)),
 'door': rd(4, "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('door').offsetTop-120;" + W.format(500)),
 'last': rd(21, "var s=document.getElementById('rscroll'); s.scrollTop=s.scrollHeight;" + W.format(500)),
 'verse': rd(4, "BSA_UI.ui.marks=true; document.querySelector('.v[data-vid=\"JHN.4.10\"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));" + W.format(800)),
 'chapters': rd(4, "document.querySelector('.chh [data-act=chpick]').click();" + W.format(600)),
 'aa': rd(4, "document.querySelector('[data-act=layers]').click();" + W.format(400) + "document.querySelector('[data-act=aa]').click();" + W.format(600)),
 'viewer': rd(4, "document.querySelector('[data-act=viewer]').click();" + W.format(400)),
 'viewer2': rd(4, "document.querySelector('[data-act=viewer]').click();" + W.format(200) + "document.querySelector('[data-act=vnext]').click();" + W.format(500)),
 'ch5': rd(5),
 'workshop': ON + "BSA_UI.ui.tab='workshop'; BSA_UI.ui.wsTab='mine'; BSA_UI.render();",
 'vitrine': ON + "BSA_UI.ui.tab='workshop'; BSA_UI.ui.wsTab='shop'; BSA_UI.render(); document.querySelector('.pack3').click();" + W.format(400),
 'format': ON + "BSA_UI.ui.tab='workshop'; BSA_UI.ui.stack=[{id:'format',params:{id:'bsa.research'}}]; BSA_UI.render();",
 'profile': ON + "BSA_UI.ui.tab='profile'; BSA_UI.render();",
 'search': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=search]').click();" + W.format(200) + "var i=document.getElementById('sq'); i.value='самар'; i.dispatchEvent(new Event('input',{bubbles:true}));" + W.format(300),
 'map': ON + "BSA_UI.ui.tab='bible'; BSA_UI.ui.stack=[{id:'map',params:{id:'place:sychar'}}]; BSA_UI.render();" + W.format(2500),
 'tree_jesus-christ': ON + "BSA_UI.ui.stack=[{id:'person',params:{id:'person:jesus-christ'}}]; BSA_UI.render();",
 'tree_david': ON + "BSA_UI.ui.stack=[{id:'person',params:{id:'person:david'}}]; BSA_UI.render();",
 'tree_moses': ON + "BSA_UI.ui.stack=[{id:'person',params:{id:'person:moses'}}]; BSA_UI.render();",
 'tree_peter': ON + "BSA_UI.ui.stack=[{id:'person',params:{id:'person:peter'}}]; BSA_UI.render();",
 'tree_abraham': ON + "BSA_UI.ui.stack=[{id:'person',params:{id:'person:abraham'}}]; BSA_UI.render();",
 'place_cap': rd(6, "BSA_UI.openPlace('place:capernaum');" + W.format(2500)),
 'place_sea': rd(6, "BSA_UI.openPlace('place:galilee-sea');" + W.format(6000)),
 'person_jesus': rd(4, "BSA_UI.openPerson('person:jesus-christ','JHN.4.10');" + W.format(800)),
 'place_beth': rd(1, "BSA_UI.openPlace('place:bethabara');" + W.format(2500)),
 'c2_hub_david_all': ON + "BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'person',params:{id:'person:david'}}]; BSA_UI.render();" + W.format(900),
 'c2_hub_jesus_all': ON + "BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'person',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(900),
 'c2_links_david': ON + "BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'plinks',params:{id:'person:david'}}]; BSA_UI.render();" + W.format(600),
 'c2_links_jesus_open': ON + "BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'plinks',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(300) + "document.querySelector('[data-act=lgopen][data-id=twelve]').click();" + W.format(600),
 'c2_links_sam': ON + "BSA_UI.goRead(4);" + W.format(200) + "BSA_UI.ui.stack=[{id:'plinks',params:{id:'person:samaritan-woman'}}]; BSA_UI.render();" + W.format(600),
 'c2_chron_jesus': ON + "BSA_UI.goRead(4);" + W.format(200) + "BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.ui.stack=[{id:'pchron',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(600),
 'c2_fam_jesus': ON + "BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(900),
 'c2_facts_jesus': ON + "BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'pfacts',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(600),
 'c2_light_hub': ON + "BSA_UI.ui.theme='light'; BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'person',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(900),
 'g_home': "BSA_UI.ui.onboarded=true;BSA_UI.ui.tab='home'; BSA_UI.render();" + W.format(600),
 'g_onb1': "BSA_UI.ui.onboarded=true;BSA_UI.ui.stack=[{id:'research',params:{page:'scene',scene:'onboard'}}]; BSA_UI.render();" + W.format(400),
 'g_onb_pick': "BSA_UI.ui.onboarded=true;BSA_UI.ui.stack=[{id:'research',params:{page:'scene',scene:'onboard'}}]; BSA_UI.render();" + W.format(200) + 'document.querySelector(\'[data-act=g][data-g=onbpick]\').click();' + W.format(400),
 'g_plan': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.ui.stack=[{id:'research',params:{}}]; BSA_UI.render();" + W.format(900),
 'g_plan_clean': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.ui.gWelcome=1; BSA_UI.ui.gImageSeen={'image:water':1}; BSA_UI.ui.stack=[{id:'research',params:{}}]; BSA_UI.render();" + W.format(700),
 'g_step4': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(800),
 'g_q49': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(500) + 'document.getElementById(\'rscroll\').scrollTop=document.querySelector(\'.v[data-vid="JHN.4.7"]\').offsetTop;' + W.format(300) + 'document.querySelector(\'[data-act=g][data-g=q][data-id="q:4-9"]\').click();' + W.format(700),
 'g_q49_fig': "BSA_UI.ui.onboarded=true;BSA_UI.ui.gChipMode='fig';BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(500) + 'document.getElementById(\'rscroll\').scrollTop=document.querySelector(\'.v[data-vid="JHN.4.7"]\').offsetTop;' + W.format(300) + 'document.querySelector(\'[data-act=g][data-g=q][data-id="q:4-9"]\').click();' + W.format(700),
 'g_q18': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.18',{verseId:'JHN.18.1',stepId:'step:18a'});" + W.format(500) + 'document.getElementById(\'rscroll\').scrollTop=document.querySelector(\'.v[data-vid="JHN.18.11"]\').offsetTop;' + W.format(300) + 'document.querySelector(\'[data-act=g][data-g=q][data-id="q:18-11"]\').click();' + W.format(700),
 'g_q49_ans': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(500) + 'document.getElementById(\'rscroll\').scrollTop=document.querySelector(\'.v[data-vid="JHN.4.7"]\').offsetTop;' + W.format(300) + 'document.querySelector(\'[data-act=g][data-g=q][data-id="q:4-9"]\').click();' + W.format(400) + "document.querySelector('[data-g=ans][data-o=a]').click();" + W.format(600),
 'g_q413': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(500) + 'document.getElementById(\'rscroll\').scrollTop=document.querySelector(\'.v[data-vid="JHN.4.11"]\').offsetTop;' + W.format(300) + 'document.querySelector(\'[data-act=g][data-g=q][data-id="q:4-13"]\').click();' + W.format(700),
 'g_q413_think': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(500) + 'document.getElementById(\'rscroll\').scrollTop=document.querySelector(\'.v[data-vid="JHN.4.11"]\').offsetTop;' + W.format(300) + 'document.querySelector(\'[data-act=g][data-g=q][data-id="q:4-13"]\').click();' + W.format(400) + "document.querySelector('[data-g=ans][data-o=think]').click();" + W.format(600),
 'g_f420': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(500) + 'document.getElementById(\'rscroll\').scrollTop=document.querySelector(\'.v[data-vid="JHN.4.18"]\').offsetTop;' + W.format(300) + 'document.querySelector(\'[data-act=g][data-g=f][data-v="JHN.4.20"]\').click();' + W.format(700),
 'g_y3': 'BSA_UI.ui.onboarded=true;' + "BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(600) + "var s=document.getElementById('rscroll'); s.scrollTop=document.querySelector('.v[data-vid=\"JHN.4.26\"]').offsetTop+document.getElementById('scr').offsetTop-300; s.dispatchEvent(new Event('scroll'));" + W.format(900),
 'g_end4': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(500) + "BSA_UI.ui.gShown={'step:4a':1,'step:4b':1}; var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-200; s.dispatchEvent(new Event('scroll'));" + W.format(800),
 'g_end4_nodossier': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA.setEnabled('bsa.dossier',false);BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(500) + "BSA_UI.ui.gShown={'step:4a':1,'step:4b':1}; var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-200; s.dispatchEvent(new Event('scroll'));" + W.format(800),
 'g_ch7': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.goRead(7);" + W.format(700),
 'g_ch12': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.goRead(12);" + W.format(700),
 'g_end7': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.goRead(7);" + W.format(500) + "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-200;" + W.format(600),
 'g_end19': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.goRead(19);" + W.format(500) + "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-200;" + W.format(600),
 'g_chron': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.ui.stack=[{id:'research',params:{page:'chronicle'}}]; BSA_UI.render();" + W.format(700),
 'g_finale': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA_UI.ui.stack=[{id:'research',params:{page:'scene',scene:'finale'}}]; BSA_UI.render();" + W.format(500),
 'g_finale_saved': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.demo.readAll(); BSA_UI.gReset();BSA_UI.ui.stack=[{id:'research',params:{page:'scene',scene:'finale'}}]; BSA_UI.render();" + W.format(300) + "document.querySelector('[data-g=finscene]').click(); document.getElementById('gfinq').value='Почему сеть не порвалась?'; document.querySelector('[data-g=finsave]').click();" + W.format(500),
 'g_image': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3');BSA.progress.markRead('JHN.4'); BSA_UI.gReset();BSA_UI.ui.stack=[{id:'research',params:{}}]; BSA_UI.render();" + W.format(900),
 'g_stop': ON + "BSA.command('bsa.research','onboard',{answers:{like:'who'}});BSA_UI.gReset();" + "BSA_UI.goRead(9);" + W.format(500) + "document.querySelector('.gm.g[data-g=f]').click();" + W.format(900),
 'g_y3_image': 'BSA_UI.ui.onboarded=true;' + "BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(600) + "var s=document.getElementById('rscroll'); s.scrollTop=document.querySelector('.v[data-vid=\"JHN.4.26\"]').offsetTop+document.getElementById('scr').offsetTop-200; s.dispatchEvent(new Event('scroll'));" + W.format(900),
 'pl_prev_jer': 'BSA_UI.ui.onboarded=true;BSA.setEnabled("bsa.map",true);' + "BSA_UI.goRead(4);" + W.format(300) + "BSA_UI.openPlace('place:jerusalem');" + W.format(900),
 'pl_prev_sychar': 'BSA_UI.ui.onboarded=true;BSA.setEnabled("bsa.map",true);' + "BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3');BSA.progress.markRead('JHN.4');BSA_UI.gReset();" + "BSA_UI.goRead(4);" + W.format(300) + "BSA_UI.openPlace('place:sychar');" + W.format(900),
 'pl_hub_jer': 'BSA_UI.ui.onboarded=true;BSA.setEnabled("bsa.map",true);' + "BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3');BSA.progress.markRead('JHN.4');BSA_UI.gReset();" + "BSA_UI.ui.stack=[{id:'place',params:{id:'place:jerusalem'}}]; BSA_UI.render();" + W.format(900),
 'pl_hub_samaria': 'BSA_UI.ui.onboarded=true;BSA.setEnabled("bsa.map",true);' + "BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3');BSA.progress.markRead('JHN.4');BSA_UI.gReset();" + "BSA_UI.ui.stack=[{id:'place',params:{id:'place:samaria'}}]; BSA_UI.render();" + W.format(900),
 'pl_hub_cana': 'BSA_UI.ui.onboarded=true;BSA.setEnabled("bsa.map",true);' + "BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3');BSA.progress.markRead('JHN.4');BSA_UI.gReset();" + "BSA_UI.ui.stack=[{id:'place',params:{id:'place:cana'}}]; BSA_UI.render();" + W.format(900),
 'pl_chron_jer': 'BSA_UI.ui.onboarded=true;BSA.setEnabled("bsa.map",true);' + "BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3');BSA.progress.markRead('JHN.4');BSA_UI.gReset();" + "BSA_UI.ui.plBook=1; BSA_UI.ui.stack=[{id:'plchron',params:{id:'place:jerusalem'}}]; BSA_UI.render();" + W.format(900),
 'pl_facts_samaria': 'BSA_UI.ui.onboarded=true;BSA.setEnabled("bsa.map",true);' + "BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3');BSA.progress.markRead('JHN.4');BSA_UI.gReset();" + "BSA_UI.ui.stack=[{id:'plfacts',params:{id:'place:samaria'}}]; BSA_UI.render();" + W.format(900),
 'dossierp': ON + "BSA_UI.ui.stack=[{id:'person',params:{id:'person:samaritan-woman'}}]; BSA_UI.render();",
 'game': ON + "BSA_UI.runStep(10);" + W.format(400),
 'light_cover': ON + "BSA_UI.ui.theme='light'; BSA_UI.goRead(4);" + W.format(300),
 'light_person': ON + "BSA_UI.ui.theme='light'; BSA_UI.goRead(4);" + W.format(300) + "BSA_UI.openPerson('person:samaritan-woman','JHN.4.9');" + W.format(600),
 'light_ach': ON + "BSA_UI.ui.theme='light'; BSA_UI.goRead(4);" + W.format(300) + "BSA_UI.openAsk('jacobs-well','JHN.4.6');" + W.format(300) + "document.querySelector('[data-act=askgo]').click();" + W.format(200) + "document.querySelector('[data-act=askdone]').click();" + W.format(900),
 'light_place': ON + "BSA_UI.ui.theme='light'; BSA_UI.goRead(4);" + W.format(300) + "BSA_UI.openPlace('place:capernaum');" + W.format(1500),
 'light_judea': ON + "BSA_UI.ui.theme='light'; BSA_UI.goRead(4);" + W.format(300) + "BSA_UI.openPlace('place:judea');" + W.format(1500),
 'light_ch5': ON + "BSA_UI.ui.theme='light'; BSA_UI.goRead(5);" + W.format(300),
 'howto': ON + "BSA_UI.ui.tab='profile'; BSA_UI.render();" + W.format(200) + "document.querySelector('[data-act=howto]').click();" + W.format(500),
 'ch7_adult': rd(7, "document.querySelector('.v[data-vid=\"JHN.7.53\"]').scrollIntoView({block:'center'});" + W.format(300)),
 'tour_map': ON + "BSA_UI.runStep(9);" + W.format(500),
 'light': ON +"BSA_UI.ui.theme='light'; BSA_UI.goRead(4);" + W.format(300) + "document.getElementById('rscroll').scrollTop=700;" + W.format(300),
 'k2_home_light': ON + "BSA_UI.ui.theme='light'; BSA_UI.ui.tab='home'; BSA_UI.render();",
 'k2_home_edit': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); " + W.format(300) + "document.getElementById('hscroll').scrollTop=400;" + W.format(300),
 'k2_home_b2': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); var t=document.getElementById('htr'); t.scrollLeft=t.firstChild.offsetWidth+8;" + W.format(500),
 'k2_games': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=fmtlib][data-id=\"bsa.game\"]').click();" + W.format(500),
 'k2_layers': rd(4, "document.querySelector('[data-act=layers]').click();" + W.format(500)),
 'k2_events': rd(4, "document.querySelector('[data-act=chtab][data-id=events]').click();" + W.format(300)),
 'k2_reader_light': ON + "BSA_UI.ui.theme='light'; BSA_UI.goRead(4);" + W.format(400),
 'k2_ws': ON + "BSA_UI.ui.tab='workshop'; BSA_UI.ui.wsTab='shop'; BSA_UI.render();",
 'k2_ws_cat': ON + "BSA_UI.ui.tab='workshop'; BSA_UI.ui.wsTab='shop'; BSA_UI.render(); document.querySelector('[data-act=wscat][data-id=games]').click();" + W.format(200),
 'k2_ws_mine': ON + "BSA_UI.ui.tab='workshop'; BSA_UI.ui.wsTab='mine'; BSA_UI.render();",
 'k2_pack': ON + "BSA_UI.ui.stack=[{id:'pack',params:{id:'youth'}}]; BSA_UI.render();" + W.format(300),
 'k2_author': ON + "BSA_UI.ui.stack=[{id:'author',params:{}}]; BSA_UI.render();" + W.format(300),
 'k2_search': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=search]').click();" + W.format(200) + "var i=document.getElementById('sq'); i.value='карт'; i.dispatchEvent(new Event('input',{bubbles:true}));" + W.format(300),
 'k2_profile': ON + "BSA_UI.ui.tab='profile'; BSA_UI.render(); document.querySelector('.scroll').scrollTop=200;" + W.format(200),
 'fbB_text': rd(4, "document.getElementById('rscroll').scrollTop=560;" + W.format(300)),
 'fbB_text_light': ON + "BSA_UI.ui.theme='light'; BSA_UI.goRead(4);" + W.format(300) + "document.getElementById('rscroll').scrollTop=560;" + W.format(300),
 'fbB_clean': ON + "BSA_UI.ui.marks=false; BSA_UI.goRead(4);" + W.format(300) + "document.getElementById('rscroll').scrollTop=560;" + W.format(300),
 'fbB_events': rd(4, "document.querySelector('[data-act=chtab][data-id=events]').click();" + W.format(300) + "document.getElementById('rscroll').scrollTop=300;" + W.format(200)),
 'fbB_events_light': ON + "BSA_UI.ui.theme='light'; BSA_UI.goRead(4);" + W.format(300) + "document.querySelector('[data-act=chtab][data-id=events]').click();" + W.format(300) + "document.getElementById('rscroll').scrollTop=300;" + W.format(200),
 'fbB_people': rd(4, "document.querySelector('[data-act=chtab][data-id=people]').click();" + W.format(300) + "document.getElementById('rscroll').scrollTop=300;" + W.format(200)),
 'fbB_places': rd(4, "document.querySelector('[data-act=chtab][data-id=places]').click();" + W.format(300) + "document.getElementById('rscroll').scrollTop=300;" + W.format(200)),
 'fbB_plan': rd(4, "document.querySelector('[data-act=chtab][data-id=plan]').click();" + W.format(300) + "document.getElementById('rscroll').scrollTop=300;" + W.format(200)),
 'fbB_plan_light': ON + "BSA_UI.ui.theme='light'; BSA_UI.goRead(4);" + W.format(300) + "document.querySelector('[data-act=chtab][data-id=plan]').click();" + W.format(600),
 'fbB_styles': rd(4, "document.querySelector('[data-act=chtab][data-id=ill]').click();" + W.format(300) + "document.getElementById('rscroll').scrollTop=300;" + W.format(200)),
 'fbB_styles_light': ON + "BSA_UI.ui.theme='light'; BSA_UI.goRead(4);" + W.format(300) + "document.querySelector('[data-act=chtab][data-id=ill]').click();" + W.format(600),
 'fbB_door': rd(2, "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('door').offsetTop-120;" + W.format(500)),
 'fbB_door_light': ON + "BSA_UI.ui.theme='light'; BSA_UI.goRead(2);" + W.format(300) + "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('door').offsetTop-120;" + W.format(500),
 'fbA_home': ON + "BSA_UI.ui.tab='home'; BSA_UI.render();" + W.format(400),
 'fbA_home_light': ON + "BSA_UI.ui.theme='light'; BSA_UI.ui.tab='home'; BSA_UI.render();" + W.format(400),
 'fbA_home_b2': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); var t=document.getElementById('htr'); t.scrollLeft=t.firstChild.offsetWidth+8;" + W.format(600),
 'fbA_home_ch19': ON + "BSA_UI.ui.bm={ch:19,v:12}; BSA_UI.ui.tab='home'; BSA_UI.render();" + W.format(500),
 'fbA_home_ch1': ON + "BSA_UI.ui.bm={ch:1,v:5}; BSA_UI.ui.tab='home'; BSA_UI.render();" + W.format(500),
 'fbA_ws': ON + "BSA_UI.ui.tab='workshop'; BSA_UI.ui.wsTab='shop'; BSA_UI.render(); document.querySelector('.wauth').scrollIntoView();" + W.format(300),
 'fbA_ws_light': ON + "BSA_UI.ui.theme='light'; BSA_UI.ui.tab='workshop'; BSA_UI.ui.wsTab='shop'; BSA_UI.render(); document.querySelector('.wauth').scrollIntoView();" + W.format(300),
 'fbA_plus': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('.wplus').click();" + W.format(300),
 'fbA_lib_map': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=fmtlib][data-id=\"bsa.map\"]').click();" + W.format(400),
 'fbA_lib_people': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=fmtlib][data-id=\"bsa.dossier\"]').click();" + W.format(400),
 'fbA_lib_plans': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=fmtlib][data-id=\"bsa.research\"]').click();" + W.format(400),
 'fbA_lib_styles': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=fmtlib][data-id=\"bsa.illustrations\"]').click();" + W.format(500),
 'fbA_lib_games': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=fmtlib][data-id=\"bsa.game\"]').click();" + W.format(400),
 'fbA_lib_styles_light': ON + "BSA_UI.ui.theme='light'; BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=fmtlib][data-id=\"bsa.illustrations\"]').click();" + W.format(500),
 'fbA_plan': ON + "BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.ui.gWelcome=1; BSA_UI.ui.stack=[{id:'research',params:{}}]; BSA_UI.render();" + W.format(700),
 's6_show_prof': ON + "BSA_UI.ui.show=true; BSA_UI.ui.tab='profile'; BSA_UI.render();" + W.format(500) + "document.querySelector('.scroll').scrollTop=9999;" + W.format(300),
 's6_show_step': ON + "BSA_UI.ui.show=true; BSA_UI.runStep(2);" + W.format(700),
 's6_show_game': ON + "BSA_UI.ui.show=true; BSA_UI.runStep(10);" + W.format(900),
 's6_show_sheet': ON + "BSA_UI.ui.show=true; BSA_UI.runStep(1);" + W.format(500) + "BSA_UI.openPerson&&BSA_UI.openPerson('jesus');" + W.format(600),
 's6_reset': ON + "BSA_UI.ui.show=true; BSA_UI.ui.theme='light'; BSA_UI.ui.fs=20; BSA_UI.ui.tab='profile'; BSA_UI.render();" + W.format(300) + "var b=document.querySelector('[data-id=resetc]'); b.click();" + W.format(300) + "window.__t1=document.querySelector('[data-id=resetc]').textContent+'|'+BSA_UI.ui.theme; document.querySelector('[data-id=resetc]').click();" + W.format(400) + "document.title=window.__t1+'|'+BSA_UI.ui.theme+BSA_UI.ui.fs+BSA_UI.ui.show;",
 'fbA_plan_swipe': ON + "BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.ui.gWelcome=1; BSA_UI.ui.stack=[{id:'research',params:{}}]; BSA_UI.render();" + W.format(700) + "var g=document.getElementById('gcar'); g.scrollBy({left:g.firstChild.offsetWidth+12,behavior:'instant'});" + W.format(500),
 'm7_entry': ON + "BSA_UI.goRead(6);" + W.format(300) + "var s=document.getElementById('rscroll'); s.scrollTop=document.querySelector('[data-act=meet]').offsetTop-300;" + W.format(500),
 'm7_search': ON + "BSA_UI.goRead(6);" + W.format(300) + "BSA_UI.ui.stack=[{id:'search'}]; BSA_UI.render();" + W.format(200) + "var i=document.getElementById('sq'); i.value='встреча'; i.dispatchEvent(new Event('input',{bubbles:true}));" + W.format(400),
 'm7_sheet': ON + "BSA_UI.goRead(6);" + W.format(300) + "document.querySelector('[data-act=meet]').click();" + W.format(600) + "document.querySelector('#layer .body').scrollTop=500;" + W.format(200),
 'm7_chip': ON + "BSA_UI.goRead(6);" + W.format(300) + "document.querySelector('[data-act=meet]').click();" + W.format(600) + "document.querySelector('#layer .body').scrollTop=400;" + W.format(100) + "document.querySelector('#layer [data-act=mgo]').click();" + W.format(800),
 'm7_back': ON + "BSA_UI.goRead(6);" + W.format(300) + "document.querySelector('[data-act=meet]').click();" + W.format(600) + "document.querySelector('#layer .body').scrollTop=400;" + W.format(100) + "document.querySelector('#layer [data-act=mgo]').click();" + W.format(800) + "document.getElementById('mtchip').click();" + W.format(700),
 'm7_next': ON + "BSA_UI.goRead(6);" + W.format(300) + "document.querySelector('[data-act=meet]').click();" + W.format(600) + "document.querySelector('[data-act=mnav]:last-of-type').click();" + W.format(600),
 'm7_copy': ON + "BSA_UI.goRead(6);" + W.format(300) + "var T='';navigator.clipboard.writeText=async function(x){T=x};document.execCommand=function(){return true};document.querySelector('[data-act=meet]').click();" + W.format(600) + "document.querySelector('[data-act=mcopy]').click();" + W.format(300) + "document.body.setAttribute('data-copied',T);var p=document.createElement('pre');p.style.cssText='position:fixed;inset:0;z-index:999;background:#fff;color:#000;font:11px monospace;white-space:pre-wrap;overflow:auto;margin:0';p.textContent=T||'(copyText не через clipboard)';document.body.appendChild(p);" + W.format(200),
}
def _lib(fid, q='', chip='', light=False):
    s = ON + MR(range(1, 8)) + ("BSA_UI.ui.theme='light';" if light else '') + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=fmtlib][data-id=\"" + fid + "\"]').click();" + W.format(400)
    if chip: s += "document.querySelector('[data-act=libf][data-id=" + chip + "]').click();" + W.format(200)
    if q: s += "var i=document.getElementById('lsq'); i.value='" + q + "'; i.dispatchEvent(new Event('input',{bubbles:true}));" + W.format(300)
    return s
STEPS.update({'fbC2_people': _lib('bsa.dossier'), 'fbC2_people_q': _lib('bsa.dossier', q='пет'), 'fbC2_people_empty': _lib('bsa.dossier', q='ззз'), 'fbC2_people_chip': _lib('bsa.dossier', chip='ally'), 'fbC2_people_light': _lib('bsa.dossier', light=True),
 'fbC2_map': _lib('bsa.map'), 'fbC2_map_q': _lib('bsa.map', q='кана'), 'fbC2_map_chip': _lib('bsa.map', chip='water'), 'fbC2_map_empty': _lib('bsa.map', q='ззз'), 'fbC2_map_light': _lib('bsa.map', light=True),
 'fbC2_map_sheet': _lib('bsa.map') + "document.querySelector('.lbr:not(.lock)').click();" + W.format(600)})
LT = "BSA_UI.ui.theme='light';"
STEPS.update({'fbB2_cover': rd(4), 'fbB2_sticky': rd(4, "document.getElementById('rscroll').scrollTop=900;" + W.format(600)),
 'fbB2_sticky_off': rd(4, "BSA_UI.ui.marks=false;BSA_UI.render();document.getElementById('rscroll').scrollTop=900;" + W.format(600)),
 'fbB2_layers': rd(4, "document.querySelector('.cover [data-act=layers]').click();" + W.format(600)),
 'fbB2_lib': rd(4, "document.querySelector('.cover [data-act=chpick]').click();" + W.format(500)),
 'fbB2_lib_light': rd(4, LT + "BSA_UI.render();document.querySelector('.cover [data-act=chpick]').click();" + W.format(500)),
 'fbB2_lib_ot': rd(4, "document.querySelector('.cover [data-act=chpick]').click();" + W.format(300) + "document.querySelector('[data-act=blt][data-id=ot]').click();" + W.format(300)),
 'fbB2_prev': rd(4, "document.querySelector('.cover [data-act=chpick]').click();" + W.format(300) + "document.querySelector('[data-act=bpv][data-ch=\"4\"]').click();" + W.format(900)),
 'fbB2_prev_light': rd(4, LT + "BSA_UI.render();document.querySelector('.cover [data-act=chpick]').click();" + W.format(300) + "document.querySelector('[data-act=bpv][data-ch=\"3\"]').click();" + W.format(900)),
 'fbB2_refs': rd(4, "BSA_UI.openAsk('samaritan-water','JHN.4.9');" + W.format(300) + "document.querySelector('[data-act=askgo]').click();" + W.format(700)),
 'fbB2_refs_facts': ON + MR(range(1, 8)) + "BSA_UI.ui.stack=[{id:'pfacts',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(400)})

for _i in (1,2,3):
    STEPS['bn%d'%_i]=ON+"BSA_UI.ui.tab='home'; BSA_UI.render(); var t=document.getElementById('htr'); t.scrollLeft=(t.firstChild.offsetWidth+12)*%d;"%_i+W.format(700)
    STEPS['bn%d_light'%_i]=ON+"BSA_UI.ui.theme='light'; BSA_UI.ui.tab='home'; BSA_UI.render(); var t=document.getElementById('htr'); t.scrollLeft=(t.firstChild.offsetWidth+12)*%d;"%_i+W.format(700)

def _ux9(L):
    t = "BSA_UI.ui.theme='light';" if L else ""
    s = '_light' if L else ''
    return {
     'ux9_cover' + s: ON + t + "BSA_UI.goRead(4);" + W.format(900),
     'ux9_lib' + s: ON + t + "BSA_UI.ui.bm={ch:4,v:3};BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA_UI.ui.tab='bible';BSA_UI.ui.stack=[{id:'biblib',params:{}}];BSA_UI.render();" + W.format(500) + "var s=document.querySelector('.bl-b:not(.dim)'); if(s&&!document.querySelector('.bl-g')) s.click();" + W.format(400),
     'ux9_place' + s: ON + t + "BSA_UI.goRead(4);" + W.format(300) + "BSA_UI.openPlace('place:jerusalem');" + W.format(2200),
     'ux9_ws' + s: ON + t + "BSA_UI.ui.tab='workshop'; BSA_UI.ui.wsTab='mine'; BSA_UI.render();" + W.format(500),
     'ux9_fmt' + s: ON + t + "BSA_UI.ui.stack=[{id:'format',params:{id:'bsa.map'}}]; BSA_UI.render();" + W.format(500),
    }
STEPS.update(_ux9(False)); STEPS.update(_ux9(True))

def _ux12(L):
    t = "BSA_UI.ui.theme='light';" if L else ""
    s = '_light' if L else ''
    return {
     'ux12_aa' + s: ON + t + "BSA_UI.goRead(4);" + W.format(400) + "document.querySelector('[data-act=layers]')?.click();" + W.format(500) + "document.querySelector('[data-act=aa]')?.click();" + W.format(600),
     'ux12_plan' + s: ON + t + "BSA_UI.goRead(4);" + W.format(400) + "BSA_UI.ui.chTab='plan';BSA_UI.render();" + W.format(300) + "document.querySelector('[data-act=chtab][data-id=plan]')?.click();" + W.format(600),
     'ux12_prof' + s: ON + t + "BSA_UI.ui.tab='profile';BSA_UI.render();" + W.format(500),
    }
STEPS.update(_ux12(False)); STEPS.update(_ux12(True))

def _ux14(light):
    th = "BSA_UI.ui.theme='light';" if light else ""; s = '_light' if light else ''
    return {
     'ux14_home' + s: ON + th + "BSA_UI.ui.tab='home'; BSA_UI.render();" + W.format(500),
     'ux14_ws' + s: ON + th + "BSA_UI.ui.tab='workshop'; BSA_UI.ui.wsTab='mine'; BSA_UI.render();" + W.format(500),
     'ux14_about' + s: ON + th + "BSA_UI.ui.tab='profile'; BSA_UI.render(); document.querySelector('[data-act=about]').click();" + W.format(500),
     'ux14_size' + s: ON + th + "BSA_UI.ui.fs=26; BSA_UI.goRead(4);" + W.format(500) + "document.querySelector('[data-act=aa]') && document.querySelector('[data-act=aa]').click();" + W.format(500),
     'ux14_search' + s: ON + th + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=search]').click();" + W.format(200) + "var i=document.getElementById('sq'); i.value='Иоанна 4'; i.dispatchEvent(new Event('input',{bubbles:true}));" + W.format(400),
     'ux14_cold' + s: ON + th + "BSA_UI.ui.bm={ch:4,v:15}; BSA_UI.ui.tab='bible'; BSA_UI.render();" + W.format(300),
    }
STEPS.update(_ux14(False)); STEPS.update(_ux14(True))

def _sq(q): return ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=search]').click();" + W.format(200) + "var i=document.getElementById('sq'); i.value=%r; i.dispatchEvent(new Event('input',{bubbles:true}));" % q + W.format(400)
STEPS.update({
 'ux11_search1': _sq('Бог так возлюбил мир'), 'ux11_search2': _sq('ин 3 16'), 'ux11_search3': _sq('3,16'),
 'ux11_events': rd(4, "document.querySelector('[data-act=chtab][data-id=events]').click();" + W.format(400)),
 'ux11_evmap': rd(4, "document.querySelector('[data-act=chtab][data-id=events]').click();" + W.format(300) + "document.querySelector('.cev .plc').click();" + W.format(2500)),
 'ux11_place': ON + "BSA_UI.goRead(4);" + W.format(300) + "BSA_UI.openPlace('place:sychar');" + W.format(300),
 'ux11_cover': ON + "BSA_UI.goRead(4);" + W.format(900),
 'ux11_cover_light': ON + "BSA_UI.ui.theme='light';BSA_UI.goRead(4);" + W.format(900),
})

STEPS.update({
 'ux10_chip': ON + "BSA_UI.ui.bm={ch:1,v:16};BSA_UI.goRead(1,'JHN.1.16');" + W.format(500) + "document.querySelector('.capsule [data-act=read]:last-of-type').click();" + W.format(1200),
 'ux10_size': ON + "BSA_UI.goRead(4,'JHN.4.17');" + W.format(700) + "BSA_UI.ui.fs=20;BSA_UI.render();" + W.format(900),
 'ux10_size_light': ON + "BSA_UI.ui.theme='light';BSA_UI.goRead(4,'JHN.4.17');" + W.format(700) + "BSA_UI.ui.fs=20;BSA_UI.render();" + W.format(900),
})

STEPS.update({
 'ux13_cover': rd(4, "var e=document.querySelector('.cover.rc img.ill').getBoundingClientRect(); var el=document.elementFromPoint(e.x+e.width/2,e.y+e.height/2); el.click();" + W.format(500)),
 'ux13_tabs': rd(4, "var s=document.getElementById('rscroll'); s.scrollTop=1500;" + W.format(500) + "document.querySelector('[data-act=chtab][data-id=people]').click();" + W.format(300) + "document.querySelector('[data-act=chtab][data-id=text]').click();" + W.format(500)),
 'ux13_hint': rd(4, "BSA_UI.ui.vHint=false; document.querySelector('.scr .v p').click();" + W.format(400)),
 'ux13_sheet': rd(4, "document.querySelector('[data-act=chtab][data-id=people]').click();" + W.format(300) + "document.querySelector('[data-act=ent]').click();" + W.format(700)),
 'ux13_aa': rd(4, "document.querySelector('[data-act=layers]').click();" + W.format(400) + "document.querySelector('[data-act=aa]').click();" + W.format(600)),
 'ux13_lib': rd(4, "document.querySelector('.chh [data-act=chpick]').click();" + W.format(600)),
 'ux13_sticky': rd(4, "document.getElementById('rscroll').scrollTop=900;" + W.format(600)),
})

STEPS.update({
 'v6_verse_sheet': rd(4, "var v=document.querySelectorAll('.v')[12]; v.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:100,clientY:300,pointerType:'touch'}));" + W.format(800)),
 'v6_viewer': rd(4, "BSA_UI.openViewer();" + W.format(500)),
 'v6_search_water': ON + "BSA_UI.ui.stack=[{id:'search',params:{}}]; BSA_UI.render(); var i=document.getElementById('sq'); i.value='ходил по воде'; i.dispatchEvent(new Event('input',{bubbles:true}));" + W.format(500),
 'v6_search_empty': ON + "BSA_UI.ui.stack=[{id:'search',params:{}}]; BSA_UI.render(); var i=document.getElementById('sq'); i.value='ззззз'; i.dispatchEvent(new Event('input',{bubbles:true}));" + W.format(500), 'kn_jesus': ON + "BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(500),
 'kn_jesus_l': ON + "BSA_UI.ui.theme='light'; BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:jesus-christ'}}]; BSA_UI.render();" + W.format(500),
 'kn_john': ON + "BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:john-baptist'}}]; BSA_UI.render();" + W.format(500),
 'kn_moses': ON + "BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:moses'}}]; BSA_UI.render();" + W.format(500),
 'kn_david_l': ON + "BSA_UI.ui.theme='light'; BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:david'}}]; BSA_UI.render();" + W.format(500),
 'kn_jacob_26': ON + "BSA_UI.ui.fs=26; BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:jacob-patriarch'}}]; BSA_UI.render();" + W.format(500),
 'kn_moses_26_l': ON + "BSA_UI.ui.theme='light'; BSA_UI.ui.fs=26; BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:moses'}}]; BSA_UI.render();" + W.format(500),
})

def _f6(fs, light):
    t = ("BSA_UI.ui.theme='light';" if light else '') + "BSA_UI.ui.fs=%d;" % fs
    s = '_l' if light else ''
    return {
     'f6_%d_ill%s' % (fs, s): ON + t + "BSA_UI.goRead(4);" + W.format(300) + "document.querySelector('[data-act=chtab][data-id=ill]').click();" + W.format(500),
     'f6_%d_card%s' % (fs, s): ON + t + "BSA_UI.goRead(4);" + W.format(300) + "BSA_UI.openPlace('place:sychar');" + W.format(700),
     'f6_%d_chlist%s' % (fs, s): ON + t + "BSA_UI.ui.stack=[{id:'biblib',params:{}}]; BSA_UI.render();" + W.format(500),
     'f6_%d_search%s' % (fs, s): ON + t + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=search]').click();" + W.format(200) + "var i=document.getElementById('sq'); i.value='Никодим'; i.dispatchEvent(new Event('input',{bubbles:true}));" + W.format(500),
     'f6_%d_end%s' % (fs, s): ON + t + "BSA_UI.goRead(4);" + W.format(500) + "var s=document.getElementById('rscroll'); s.scrollTop=s.scrollHeight;" + W.format(700),
    }
for _fs in (20, 26):
    STEPS.update(_f6(_fs, False)); STEPS.update(_f6(_fs, True))

_MT = "document.querySelector('[data-act=layers]').click();" + W.format(400)
_MO = _MT + "document.querySelector('[data-act=meet]').click();" + W.format(500)
STEPS.update({
 'mt_entry': rd(4, _MT),
 'mt_sheet': rd(4, _MO),
 'mt_sheet_light': rd(4, "BSA_UI.ui.theme='light';BSA_UI.render();" + W.format(300) + _MO),
 'mt_sheet_end': rd(4, _MO + "var b=document.querySelector('.sheet .body'); b.scrollTop=b.scrollHeight;" + W.format(300)),
 'mt_copied': rd(4, _MO + "document.querySelector('[data-act=mcopy]').click();" + W.format(400)),
})

KVON = "BSA.setInstalled('bsa.keyverses',true);BSA.setEnabled('bsa.keyverses',true);"
KVSC = "var v=document.querySelector('.v[data-vid=\"JHN.3.16\"]');document.getElementById('rscroll').scrollTop=v.offsetTop-300;v.querySelector('.kvl').click();" + W.format(300)
STEPS.update({
 'kv_catalog': ON + "BSA_UI.ui.wsTab='shop'; BSA_UI.ui.tab='workshop'; BSA_UI.render();" + W.format(300),
 'kv_install': ON + "BSA_UI.ui.wsTab='shop'; BSA_UI.ui.tab='workshop'; BSA_UI.render();" + W.format(200) + "document.querySelector('[data-act=lswitch2][data-id=\"bsa.keyverses\"]').click();" + W.format(300),
 'kv_mine': ON + KVON + "BSA_UI.ui.wsTab='mine'; BSA_UI.ui.tab='workshop'; BSA_UI.render();" + W.format(300),
 'kv_ch3_dark': ON + KVON + "BSA_UI.goRead(3);" + W.format(300) + KVSC,
 'kv_ch3_light': ON + KVON + "BSA_UI.ui.theme='light';BSA_UI.goRead(3);" + W.format(300) + KVSC,
 'kv_off': ON + KVON + "BSA_UI.goRead(3);" + W.format(300) + "BSA.setEnabled('bsa.keyverses',false);" + W.format(400) + "document.getElementById('rscroll').scrollTop=document.querySelector('.v[data-vid=\"JHN.3.16\"]').offsetTop-300;" + W.format(200),
})

F7C = lambda s: "document.querySelector('" + s + "').click();" + W.format(350)
STEPS.update({
 'f7_page_before': ON + "BSA_UI.ui.tab='workshop';BSA_UI.ui.wsTab='shop';BSA_UI.render();" + F7C('.wit[data-id=\"bsa.keyverses\"]'),
 'f7_layers': ON + KVON + "BSA_UI.goRead(3);" + W.format(300) + F7C('[data-act=layers]'),
 'f7_delete_armed': ON + KVON + "BSA_UI.ui.stack=[{id:'format',params:{id:'bsa.keyverses'}}];BSA_UI.render();" + F7C('[data-act=fdel]'),
 'f7_deleted': ON + KVON + "BSA_UI.ui.stack=[{id:'format',params:{id:'bsa.keyverses'}}];BSA_UI.render();" + F7C('[data-act=fdel]') + F7C('[data-act=fdel]'),
 'f7_ch_after_delete': ON + KVON + "BSA.setInstalled('bsa.keyverses',false);BSA_UI.goRead(3);" + W.format(300) + F7C('[data-act=layers]'),
 'f7_26px': ON + KVON + "BSA_UI.ui.fs=26;BSA_UI.goRead(3);" + W.format(800) + KVSC,
})

for _k in ['isaac', 'rebecca', 'moses', 'zechariah-baptist', 'jesus-christ']:
    STEPS['t7_' + _k] = ON + "BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:%s'}}]; BSA_UI.render();" % _k + W.format(500)

async def main(names, desk=False):
    from playwright.async_api import async_playwright
    OUT.mkdir(exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome')
        bad = 0
        for n in names:
            vp = {'width': 1440, 'height': 900} if desk else {'width': 820, 'height': 1180} if os.environ.get('BSA_TAB') else {'width': 390, 'height': 844}
            ctx = await b.new_context(viewport=vp, device_scale_factor=1 if desk else 2)
            pg = await ctx.new_page(); errs = []
            pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(500)
            try:
                if STEPS[n]: await pg.evaluate('async()=>{' + STEPS[n] + '}')
            except Exception as e:
                errs.append('STEP: ' + str(e).splitlines()[0])
            await pg.wait_for_timeout(250)
            (OUT / (n + '.txt')).write_text(await pg.evaluate('document.body.innerText'), encoding='utf-8')
            await pg.screenshot(path=str(OUT / ((('desk_' if desk else '') + n) + '.png')))
            print(n, 'OK' if not errs else errs[:3]); bad += bool(errs)
            await ctx.close()
        await b.close()
        print('errors in', bad, 'of', len(names))
if __name__ == '__main__' and sys.argv[1:] == ['--json']:
    import json; print(json.dumps(STEPS, ensure_ascii=False))
elif __name__ == '__main__':
    a = sys.argv[1:]; desk = '--desk' in a; a = [x for x in a if x != '--desk']
    asyncio.run(main(a or list(STEPS), desk))
