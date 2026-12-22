# Скриншоты интерфейса v3 в размере телефона: py -3.11 work/shots_v3.py [шаги...]  (сервер bsa-app на 8769)
import sys, pathlib, asyncio
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'shots_pub'; OUT.mkdir(exist_ok=True)
URL = 'http://localhost:8791/'
W = "await new Promise(r=>setTimeout(r,{}));"
ON = "BSA_UI.ui.onboarded=true;"
def rd(ch=4, extra=''):
    return ON + f"BSA_UI.goRead({ch});" + W.format(300) + extra
def MR(chs): return ''.join("BSA.progress.markRead('JHN.%d');" % c for c in chs)
JPL = "BSA_UI.ui.stack=[{id:'journey',params:{all:1}}]; BSA_UI.render();" + W.format(400)
JP = "BSA_UI.ui.stack=[{id:'journey',params:{}}]; BSA_UI.render();" + W.format(400)
STEPS = {
 'onb1': '',
 'onb2': "document.querySelector('[data-act=onb][data-id=next]').click();" + W.format(300),
 'onb3': "document.querySelector('[data-act=onb][data-id=next]').click();" + W.format(100) + "document.querySelector('[data-act=onb][data-id=next]').click();" + W.format(600),
 'onb4': "document.querySelector('[data-act=onb][data-id=next]').click();" + W.format(100) + "document.querySelector('[data-act=onb][data-id=next]').click();" + W.format(100) + "document.querySelector('[data-act=onb][data-id=next]').click();" + W.format(600),
 'onb5': "document.querySelector('[data-act=onb][data-id=next]').click();" + W.format(100) + "document.querySelector('[data-act=onb][data-id=next]').click();" + W.format(100) + "document.querySelector('[data-act=onb][data-id=next]').click();" + W.format(100) + "document.querySelector('[data-act=onb][data-id=next]').click();" + W.format(600),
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
 'person_mary-mother-jesus': rd(4, "BSA_UI.openPerson('person:mary-mother-jesus');" + W.format(600)),
 'person_john-baptist': rd(4, "BSA_UI.openPerson('person:john-baptist');" + W.format(600)),
 'place_facts': rd(4, "BSA_UI.openAsk('jacobs-well','JHN.4.6');" + W.format(300) + "document.querySelector('[data-act=askgo]').click();" + W.format(200) + "document.querySelector('[data-act=askdone]').click();" + W.format(400) + "document.querySelector('.e.place[data-id=\"place:sychar\"]').click();" + W.format(700)),
 'place_facts_go': rd(4, "document.querySelector('.e.place[data-id=\"place:samaria\"]').click();" + W.format(700) + "document.querySelector('.fact.lock').click();" + W.format(900)),
 'place': rd(4, "document.querySelector('.e.place').click();" + W.format(600)),
 'route': rd(4, "document.querySelector('.gm.route').click();" + W.format(600)),
 'question': rd(4, "BSA_UI.openAsk('samaritan-water','JHN.4.9');" + W.format(700)),
 'answer': rd(4, "BSA_UI.openAsk('samaritan-water','JHN.4.9');" + W.format(300) + "document.querySelector('[data-act=askgo]').click();" + W.format(700)),
 'sources': rd(4, "BSA_UI.openAsk('samaritan-water','JHN.4.9');" + W.format(300) + "document.querySelector('[data-act=askgo]').click();" + W.format(200) + "document.querySelector('[data-act=srctoggle]').click();" + W.format(700)),
 'source': rd(4, "BSA_UI.openAsk('samaritan-water','JHN.4.9');" + W.format(300) + "document.querySelector('[data-act=askgo]').click();" + W.format(200) + "document.querySelector('[data-act=srctoggle]').click();" + W.format(100) + "document.querySelector('[data-act=src]').click();" + W.format(700)),
 'ach': rd(4, "BSA_UI.openAsk('jacobs-well','JHN.4.6');" + W.format(300) + "document.querySelector('[data-act=askgo]').click();" + W.format(200) + "document.querySelector('[data-act=askdone]').click();" + W.format(900)),
 'end': rd(4, "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-200;" + W.format(500)),
 'door': rd(4, "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('door').offsetTop-120;" + W.format(500)),
 'last': rd(21, "var s=document.getElementById('rscroll'); s.scrollTop=s.scrollHeight;" + W.format(500)),
 'verse': rd(4, "BSA_UI.ui.marks=true; document.querySelector('.v[data-vid=\"JHN.4.10\"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));" + W.format(800)),
 'chapters': rd(4, "document.querySelector('.chh [data-act=chpick]').click();" + W.format(600)),
 'aa': rd(4, "document.querySelector('.cover [data-act=aa]').click();" + W.format(600)),
 'viewer': rd(4, "document.querySelector('.rib [data-act=viewer]').click();" + W.format(400)),
 'viewer2': rd(4, "document.querySelector('.rib [data-act=viewer]').click();" + W.format(200) + "document.querySelector('[data-act=vnext]').click();" + W.format(500)),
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
 'tree_david_open': ON + "BSA_UI.ui.stack=[{id:'person',params:{id:'person:david'}}]; BSA_UI.render(); document.querySelector('[data-act=famrow]').click();",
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
 'g_onb_pick': "BSA_UI.ui.onboarded=true;BSA_UI.ui.stack=[{id:'research',params:{page:'scene',scene:'onboard'}}]; BSA_UI.render();" + W.format(200) + 'document.querySelector(\'[data-act=g][data-g=onbpick][data-id="some"]\').click();' + W.format(400),
 'g_plan': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.ui.stack=[{id:'research',params:{}}]; BSA_UI.render();" + W.format(900),
 'g_plan_clean': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.ui.gWelcome=1; BSA_UI.ui.gImageSeen={'image:water':1}; BSA_UI.ui.stack=[{id:'research',params:{}}]; BSA_UI.render();" + W.format(700),
 'g_step4': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(800),
 'g_q49': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(500) + 'document.getElementById(\'rscroll\').scrollTop=document.querySelector(\'.v[data-vid="JHN.4.7"]\').offsetTop;' + W.format(300) + 'document.querySelector(\'[data-act=g][data-g=q][data-id="q:4-9"]\').click();' + W.format(700),
 'g_q18': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.18',{verseId:'JHN.18.1',stepId:'step:18a'});" + W.format(500) + 'document.getElementById(\'rscroll\').scrollTop=document.querySelector(\'.v[data-vid="JHN.18.11"]\').offsetTop;' + W.format(300) + 'document.querySelector(\'[data-act=g][data-g=q][data-id="q:18-11"]\').click();' + W.format(700),
 'g_q49_ans': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(500) + 'document.getElementById(\'rscroll\').scrollTop=document.querySelector(\'.v[data-vid="JHN.4.7"]\').offsetTop;' + W.format(300) + 'document.querySelector(\'[data-act=g][data-g=q][data-id="q:4-9"]\').click();' + W.format(400) + "document.querySelector('[data-g=ans][data-o=a]').click();" + W.format(600),
 'g_f420': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(500) + 'document.getElementById(\'rscroll\').scrollTop=document.querySelector(\'.v[data-vid="JHN.4.18"]\').offsetTop;' + W.format(300) + 'document.querySelector(\'[data-act=g][data-g=f][data-v="JHN.4.20"]\').click();' + W.format(700),
 'g_y3': 'BSA_UI.ui.onboarded=true;' + "BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(600) + "var s=document.getElementById('rscroll'); s.scrollTop=document.querySelector('.v[data-vid=\"JHN.4.26\"]').offsetTop+document.getElementById('scr').offsetTop-300; s.dispatchEvent(new Event('scroll'));" + W.format(900),
 'g_y3_image': 'BSA_UI.ui.onboarded=true;' + "BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(600) + "var s=document.getElementById('rscroll'); var vs=document.querySelectorAll('#scr .v'); s.scrollTop=s.scrollHeight; s.dispatchEvent(new Event('scroll'));" + W.format(900),
 'g_end4': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(500) + "BSA_UI.ui.gShown={'step:4a':1,'step:4b':1}; var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-200; s.dispatchEvent(new Event('scroll'));" + W.format(800),
 'g_end4_nodossier': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA.setEnabled('bsa.dossier',false);BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" + W.format(500) + "BSA_UI.ui.gShown={'step:4a':1,'step:4b':1}; var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-200; s.dispatchEvent(new Event('scroll'));" + W.format(800),
 'g_ch7': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.goRead(7);" + W.format(700),
 'g_ch12': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.goRead(12);" + W.format(700),
 'g_end7': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.goRead(7);" + W.format(500) + "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-200;" + W.format(600),
 'g_end19': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.goRead(19);" + W.format(500) + "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-200;" + W.format(600),
 'g_chron': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();BSA_UI.ui.stack=[{id:'research',params:{page:'chronicle'}}]; BSA_UI.render();" + W.format(700),
 'g_finale': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.demo.readAll(); BSA_UI.gReset();BSA_UI.ui.stack=[{id:'research',params:{page:'scene',scene:'finale'}}]; BSA_UI.render();" + W.format(500),
 'g_finale_saved': "BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();BSA.demo.readAll(); BSA_UI.gReset();BSA_UI.ui.stack=[{id:'research',params:{page:'scene',scene:'finale'}}]; BSA_UI.render();" + W.format(300) + "document.querySelector('[data-g=finscene]').click(); document.getElementById('gfinq').value='Почему сеть не порвалась?'; document.querySelector('[data-g=finsave]').click(); document.querySelector('.gfin').scrollTop=9999;" + W.format(500),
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
 'j_empty': ON + JP + W.format(1500),
 'j_pano': ON + MR([1, 2, 3, 4]) + JP + W.format(1500),
 'j_pano10': ON + MR([1, 2, 3, 4, 10]) + JP + W.format(1500),
 'j_wall': ON + "BSA.demo.readAll(); BSA_UI.ui.stack=[{id:'journey',params:{wall:1}}]; BSA_UI.render();" + W.format(400),
 'j_list': ON + MR([1, 2, 3, 4]) + JPL,
 'j_list10': ON + MR([1, 2, 3, 4, 10]) + JPL,
 'j_open': ON + MR([1, 2, 3, 4]) + JPL + "document.querySelector('.jlist li.here [data-act=jrow]').click();" + W.format(200),
 'j_node': ON + MR([1, 2, 3, 4]) + JP + "BSA_UI.openJNode('event:jhn-4-well');" + W.format(700),
 'j_gap': ON + MR([1, 2, 3, 4, 10]) + JP + "BSA_UI.openJGap(5);" + W.format(600),
 'j_ghost': ON + MR([1, 2, 3, 4, 10]) + JP + "BSA_UI.openJGhost('syn:temple');" + W.format(600),
 'j_end4': ON + MR([1, 2, 3, 4]) + "BSA_UI.goRead(4);" + W.format(300) + "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-120;" + W.format(500),
 'j_endmark': ON + MR([1, 2, 3]) + "BSA_UI.goRead(4);" + W.format(300) + "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-120;" + W.format(500) + "if(!document.querySelector('.jstage')) throw Error('нет карточки этапа после отметки');",
 'j_final': ON + "BSA.demo.readAll();" + JP,
 'j_node2': ON + MR([1, 2, 3, 4]) + JP + "var j=BSA.zone('pages',{page:'journey'}).find(p=>p.id==='journey').journey; BSA_UI.openJNode(j.nodes.find(n=>n.chapter===4&&n.kind==='john').id);" + W.format(2500),
 'j_kino': ON + MR([1, 2, 3]) + "BSA_UI.goRead(4);" + W.format(300) + "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-120;" + W.format(6500) + "if(!document.querySelector('.jkino iframe.jpano.on')) throw Error('нет блока Кино'); if(BSA_UI.ui.stack.length) throw Error('Кино открылось само');",
 'j_kinoback': ON + MR([1, 2, 3]) + "BSA_UI.goRead(4);" + W.format(300) + "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-120;" + W.format(1500) + "BSA_UI.ui.stack.pop(); BSA_UI.render();" + W.format(400) + "if(!document.querySelector('.jstage')) throw Error('нет карточки этапа после возврата'); var s2=document.getElementById('rscroll'); s2.scrollTop=document.getElementById('end').offsetTop-120;" + W.format(300),
 'j_profile': ON + MR([1, 2, 3, 4]) + "BSA_UI.ui.tab='profile'; BSA_UI.render();",
 'j_off': ON + "BSA.setEnabled('bsa.research', false); BSA_UI.ui.tab='profile'; BSA_UI.render(); if(document.querySelector('[data-id=journey]')) throw Error('путь виден без Исследования');",
 'light': ON +"BSA_UI.ui.theme='light'; BSA_UI.goRead(4);" + W.format(300) + "document.getElementById('rscroll').scrollTop=700;" + W.format(300),
 'k2_home_light': ON + "BSA_UI.ui.theme='light'; BSA_UI.ui.tab='home'; BSA_UI.render();",
 'k2_home_edit': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=hedit]').click();" + W.format(300) + "document.getElementById('hscroll').scrollTop=400;" + W.format(300),
 'k2_home_b2': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); var t=document.getElementById('htr'); t.scrollLeft=t.firstChild.offsetWidth+8;" + W.format(500),
 'k2_games': ON + "BSA_UI.ui.tab='home'; BSA_UI.render(); document.querySelector('[data-act=folder]').click();" + W.format(500),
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
}
async def main(names, desk=False):
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=d3d11', '--ignore-gpu-blocklist'])
        bad = 0
        for n in names:
            vp = {'width': 1440, 'height': 900} if desk else {'width': 390, 'height': 844}
            ctx = await b.new_context(viewport=vp, device_scale_factor=1 if desk else 2)
            pg = await ctx.new_page(); errs = []
            pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
            pg.on('response', lambda r: r.status >= 400 and not r.url.endswith('favicon.ico') and errs.append('404 '+r.url)); pg.on('pageerror', lambda e: errs.append(str(e)))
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
if __name__ == '__main__':
    a = sys.argv[1:]; desk = '--desk' in a; a = [x for x in a if x != '--desk']
    asyncio.run(main(a or list(STEPS), desk))
