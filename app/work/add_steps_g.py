p='work/shots_v3.py'; s=open(p,encoding='utf-8',newline='').read()
anchor=" 'dossierp':"
ON = "BSA_UI.ui.onboarded=true;"
GO = "BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}}); BSA_UI.gReset();"
R3 = "BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3'); BSA_UI.gReset();"
ST = "BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});" 
def clickg(g, idv): return "document.querySelector('[data-act=g][data-g=%s][data-id=\"%s\"]').click();" % (g, idv)
add = {
 'g_home': ON + "BSA_UI.ui.tab='home'; BSA_UI.render();" + "W600",
 'g_onb1': ON + "BSA_UI.ui.stack=[{id:'research',params:{page:'scene',scene:'onboard'}}]; BSA_UI.render();" + "W400",
 'g_onb_pick': ON + "BSA_UI.ui.stack=[{id:'research',params:{page:'scene',scene:'onboard'}}]; BSA_UI.render();" + "W200" + clickg('onbpick','some') + "W400",
 'g_plan': ON + GO + R3 + "BSA_UI.ui.stack=[{id:'research',params:{}}]; BSA_UI.render();" + "W900",
 'g_plan_clean': ON + GO + R3 + "BSA_UI.ui.gWelcome=1; BSA_UI.ui.gTruthSeen={'truth:love':1}; BSA_UI.ui.stack=[{id:'research',params:{}}]; BSA_UI.render();" + "W700",
 'g_step4': ON + GO + R3 + ST + "W800",
 'g_q49': ON + GO + R3 + ST + "W500" + "document.getElementById('rscroll').scrollTop=document.querySelector('.v[data-vid=\"JHN.4.7\"]').offsetTop;" + "W300" + clickg('q','q:4-9') + "W700",
 'g_q49_ans': ON + GO + R3 + ST + "W500" + "document.getElementById('rscroll').scrollTop=document.querySelector('.v[data-vid=\"JHN.4.7\"]').offsetTop;" + "W300" + clickg('q','q:4-9') + "W400" + "document.querySelector('[data-g=ans][data-o=a]').click();" + "W600",
 'g_f420': ON + GO + R3 + ST + "W500" + "document.getElementById('rscroll').scrollTop=document.querySelector('.v[data-vid=\"JHN.4.18\"]').offsetTop;" + "W300" + "document.querySelector('[data-act=g][data-g=f][data-v=\"JHN.4.20\"]').click();" + "W700",
 'g_y3': ON + GO + R3 + ST + "W500" + "var s=document.getElementById('rscroll'); s.scrollTop=document.querySelector('.v[data-vid=\"JHN.4.24\"]').offsetTop; s.dispatchEvent(new Event('scroll'));" + "W300" + "s.scrollTop+=200; s.dispatchEvent(new Event('scroll'));" + "W900",
 'g_end4': ON + GO + R3 + ST + "W500" + "BSA_UI.ui.gShown={'step:4a':1}; var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-200; s.dispatchEvent(new Event('scroll'));" + "W800",
 'g_end4_nodossier': ON + GO + R3 + "BSA.setEnabled('bsa.dossier',false);" + ST + "W500" + "BSA_UI.ui.gShown={'step:4a':1}; var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-200; s.dispatchEvent(new Event('scroll'));" + "W800",
 'g_ch7': ON + GO + R3 + "BSA_UI.goRead(7);" + "W700",
 'g_end7': ON + GO + R3 + "BSA_UI.goRead(7);" + "W500" + "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('end').offsetTop-200;" + "W600",
 'g_chron': ON + GO + R3 + "BSA_UI.ui.stack=[{id:'research',params:{page:'chronicle'}}]; BSA_UI.render();" + "W700",
 'g_finale': ON + GO + "BSA_UI.ui.stack=[{id:'research',params:{page:'scene',scene:'finale'}}]; BSA_UI.render();" + "W500",
 'g_after': ON + GO + "BSA.command('bsa.research','choose',{choice:'trust'}); BSA_UI.ui.stack=[{id:'research',params:{page:'scene',scene:'after'}}]; BSA_UI.render();" + "W500",
 'g_churches': ON + GO + "BSA_UI.ui.gCity='Москва'; BSA_UI.ui.stack=[{id:'research',params:{page:'churches'}}]; BSA_UI.render();" + "W500",
}
assert 'g_home' not in s
txt = ''.join(" '%s': %s,\n" % (k, repr(v).replace('W900','"+W.format(900)+"')) for k, v in [])
lines = []
import re
for k, v in add.items():
    parts = re.split(r'W(\d+)', v)
    expr = []
    for i, part in enumerate(parts):
        if i % 2 == 0:
            if part: expr.append(repr(part))
        else: expr.append('W.format(%s)' % part)
    lines.append(" '%s': %s,\n" % (k, ' + '.join(expr)))
s = s.replace(anchor, ''.join(lines) + anchor, 1)
open(p,'w',encoding='utf-8',newline='').write(s); print('ok', len(lines))
