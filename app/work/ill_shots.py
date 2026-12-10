# Кадры формата «Иллюстрации»: py -3.11 work/ill_shots.py [главы…] (сервер bsa-app на 8769)
import sys, asyncio, shots_v3 as S
chs = [int(x) for x in sys.argv[1:]] or [1, 3, 6, 9, 17, 19]
for n in chs: S.STEPS['ill_ch%d' % n] = S.rd(n)
S.STEPS['ill_ch6_cube'] = S.ON + "BSA.settings.set('bsa.illustrations','styleId','cube');BSA_UI.goRead(6);" + S.W.format(300)
S.STEPS['ill_door4'] = S.rd(4, "var s=document.getElementById('rscroll'); s.scrollTop=document.getElementById('door').offsetTop-120;" + S.W.format(500))
asyncio.run(S.main(['reader', 'viewer', 'viewer2', 'home'] + ['ill_ch%d' % n for n in chs] + ['ill_ch6_cube', 'ill_door4']))
